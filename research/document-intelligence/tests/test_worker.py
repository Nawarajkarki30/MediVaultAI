"""
MediVault AI — Phase 2D.3A: Python Worker Unit & Security Tests
Verifies schema compliance, bounds enforcement, stdin/stdout subprocess protocol,
and strict medical safety rules (no auto-acceptance, verificationStatus == 'unverified').
"""

import sys
import os
import json
import base64
import subprocess
import pytest
from pathlib import Path

# Add research root to sys.path
TEST_DIR = Path(__file__).resolve().parent
RESEARCH_ROOT = TEST_DIR.parent
if str(RESEARCH_ROOT) not in sys.path:
    sys.path.insert(0, str(RESEARCH_ROOT))

from worker.schema import (
    WorkerInputPayload,
    WorkerOutputPayload,
    WorkerOptions,
)
from worker.safeguards import (
    validate_payload_bytes,
    validate_page_count,
    sanitize_text,
    SafeguardViolationError,
    MAX_PAYLOAD_BYTES,
)
from worker.extraction import DocumentExtractor

SYNTHETIC_DIR = RESEARCH_ROOT / "datasets" / "synthetic"
DIGITAL_PDF_PATH = SYNTHETIC_DIR / "mv-pdf_native-001.pdf"
PYTHON_EXE = RESEARCH_ROOT / ".venv" / "Scripts" / "python.exe"

def test_safeguards_payload_size_limit():
    """Ensure payloads over 10MB are rejected immediately."""
    # Under limit
    validate_payload_bytes(b"a" * 1024)
    # Over limit
    with pytest.raises(SafeguardViolationError) as exc_info:
        validate_payload_bytes(b"x" * (MAX_PAYLOAD_BYTES + 1))
    assert "exceeds maximum allowed" in str(exc_info.value)

def test_safeguards_sanitize_text():
    """Ensure null bytes, control characters, and excess lengths are sanitized."""
    raw = "Patient\x00 Name:\tJohn Doe\x08\r\n"
    sanitized = sanitize_text(raw, max_len=50)
    assert "\x00" not in sanitized
    assert "\x08" not in sanitized
    assert "John Doe" in sanitized

    # Length capping
    long_str = "A" * 3000
    assert len(sanitize_text(long_str, max_len=100)) == 100

def test_schema_serialization():
    """Verify WorkerInputPayload model validation and options defaults."""
    payload = WorkerInputPayload(
        documentId="doc-test-123",
        mimeType="application/pdf",
        fileBase64="JVBERi0xLjQK"
    )
    assert payload.options.maxPages == 10
    assert payload.options.ocrDpi == 150
    assert payload.protocolVersion == "v1"

def test_worker_extraction_digital_pdf():
    """Verify PyMuPDF vector routing, lab result extraction, and medical safety defaults."""
    assert DIGITAL_PDF_PATH.exists(), f"Missing synthetic test file: {DIGITAL_PDF_PATH}"
    pdf_bytes = DIGITAL_PDF_PATH.read_bytes()
    b64_str = base64.b64encode(pdf_bytes).decode("ascii")

    input_payload = WorkerInputPayload(
        documentId="doc-test-digital",
        mimeType="application/pdf",
        fileBase64=b64_str,
    )

    extractor = DocumentExtractor(input_payload)
    output = extractor.run(pdf_bytes)

    assert output.status == "SUCCESS"
    assert output.engine == "LOCAL_HYBRID_V1"
    assert output.executionMetrics is not None
    assert output.executionMetrics.routingDecision == ["NATIVE_VECTOR"]
    assert output.data is not None

    data = output.data
    assert data.patientInfo.fullName.value != "Unknown Patient"
    assert len(data.labResults) > 0

    # MANDATORY CLINICAL SAFETY CHECKS
    # 1. Verification status MUST be unverified on all fields
    assert data.patientInfo.fullName.verificationStatus == "unverified"
    assert data.patientInfo.dateOfBirth.verificationStatus == "unverified"
    assert data.patientInfo.patientId.verificationStatus == "unverified"
    assert data.reportInfo.reportDate.verificationStatus == "unverified"
    assert data.reportInfo.facility.verificationStatus == "unverified"

    for lab in data.labResults:
        assert lab.verificationStatus == "unverified"
        assert lab.confidence in ["high", "medium", "low"]
        assert lab.source.page >= 1

    for med in data.medications:
        assert med.verificationStatus == "unverified"

    # 2. Checklist items must start uncompleted
    for chk in data.checklist:
        assert chk.completed is False

def test_worker_unsupported_format():
    """Verify that unsupported media types fail gracefully."""
    input_payload = WorkerInputPayload(
        documentId="doc-invalid",
        mimeType="application/octet-stream",
        fileBase64="SGVsbG8gV29ybGQ="
    )
    extractor = DocumentExtractor(input_payload)
    output = extractor.run(b"Hello World")
    assert output.status == "UNSUPPORTED_FORMAT"
    assert "Unsupported mimeType" in str(output.errorMessage)

def test_worker_subprocess_cli():
    """Verify standard input / standard output CLI execution."""
    assert DIGITAL_PDF_PATH.exists()
    pdf_bytes = DIGITAL_PDF_PATH.read_bytes()
    b64_str = base64.b64encode(pdf_bytes).decode("ascii")

    req_json = json.dumps({
        "protocolVersion": "v1",
        "documentId": "doc-cli-test",
        "mimeType": "application/pdf",
        "fileBase64": b64_str,
        "options": {
            "maxPages": 5,
            "ocrDpi": 150
        }
    })

    main_script = RESEARCH_ROOT / "worker" / "main.py"
    proc = subprocess.run(
        [str(PYTHON_EXE), str(main_script)],
        input=req_json,
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=False
    )

    assert proc.returncode == 0, f"Worker exited with code {proc.returncode}. Stderr: {proc.stderr}"
    stdout_parsed = json.loads(proc.stdout)
    assert stdout_parsed["status"] == "SUCCESS"
    assert stdout_parsed["documentId"] == "doc-cli-test"
    assert stdout_parsed["engine"] == "LOCAL_HYBRID_V1"
    assert stdout_parsed["data"]["patientInfo"]["fullName"]["verificationStatus"] == "unverified"
