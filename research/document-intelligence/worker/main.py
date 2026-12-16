"""
MediVault AI — Phase 2D.3A: Document Intelligence Python Worker CLI Entrypoint
Reads binary-safe JSON input envelope from stdin, executes local extraction,
and writes structured JSON to stdout. Diagnostic logs output strictly to stderr.
"""

import sys
import os
import json
import base64
import traceback

# Force UTF-8 encoding on standard streams to support multi-language/Nepali characters on Windows
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stdin, "reconfigure"):
    sys.stdin.reconfigure(encoding="utf-8", errors="replace")

# Ensure worker package is in sys.path
WORKER_DIR = os.path.dirname(os.path.abspath(__file__))
RESEARCH_DIR = os.path.dirname(WORKER_DIR)
if RESEARCH_DIR not in sys.path:
    sys.path.insert(0, RESEARCH_DIR)

from worker.schema import WorkerInputPayload, WorkerOutputPayload
from worker.extraction import DocumentExtractor

def eprint(*args, **kwargs):
    """Write diagnostic messages exclusively to stderr."""
    print(*args, file=sys.stderr, **kwargs)

def main():
    raw_input = ""
    try:
        # 1. Read input JSON from standard input
        raw_input = sys.stdin.read()
        if not raw_input or not raw_input.strip():
            eprint("[WORKER_ERROR] Received empty input on stdin.")
            err_output = WorkerOutputPayload(
                protocolVersion="v1",
                documentId="unknown",
                status="FAILED",
                engine="LOCAL_HYBRID_V1",
                errorMessage="Empty input provided on standard input.",
            )
            print(err_output.model_dump_json())
            sys.exit(1)

        # 2. Validate input schema
        payload = WorkerInputPayload.model_validate_json(raw_input)
        eprint(f"[WORKER_INFO] Received extraction job for doc={payload.documentId}, mime={payload.mimeType}")

        # 3. Decode base64 payload into memory
        file_bytes = base64.b64decode(payload.fileBase64)
        eprint(f"[WORKER_INFO] Decoded {len(file_bytes)} file bytes in memory.")

        # 4. Execute extraction
        extractor = DocumentExtractor(payload)
        output = extractor.run(file_bytes)

        # 5. Emit output JSON to stdout
        output_json = output.model_dump_json()
        print(output_json)
        sys.stdout.flush()
        eprint(f"[WORKER_INFO] Extraction finished with status={output.status}")
        sys.exit(0 if output.status != "FAILED" else 1)

    except Exception as exc:
        eprint(f"[WORKER_EXCEPTION] Unhandled worker failure: {exc}")
        traceback.print_exc(file=sys.stderr)
        doc_id = "unknown"
        try:
            parsed = json.loads(raw_input)
            doc_id = parsed.get("documentId", "unknown")
        except Exception:
            pass

        fail_output = WorkerOutputPayload(
            protocolVersion="v1",
            documentId=doc_id,
            status="FAILED",
            engine="LOCAL_HYBRID_V1",
            errorMessage=f"Worker subprocess execution failure: {str(exc)}",
        )
        print(fail_output.model_dump_json())
        sys.stdout.flush()
        sys.exit(1)

if __name__ == "__main__":
    main()
