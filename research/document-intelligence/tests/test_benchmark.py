"""
MediVault AI — Phase 2D.2: Research & Benchmark Test Suite
Validates schema integrity, zero split leakage, metric calculations, and adapter behaviors.
"""

import json
from pathlib import Path
import pytest
import math

import sys
ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))

from configs.schema import (
    DocumentGroundTruth,
    DocumentCategory,
    DatasetSplit,
    LabMetricRecord,
    MedicationRecord,
    ExtractedDocumentPrediction
)
from evaluation.metrics import (
    compute_cer,
    compute_wer,
    evaluate_lab_field_match,
    evaluate_med_field_match,
    score_document
)
from adapters.native_pdf import NativePdfAdapter
from adapters.baseline_ocr import BaselineOcrAdapter
from adapters.paddleocr_vl import PaddleOcrVlAdapter
from adapters.qwen_vl import QwenVlAdapter
from adapters.hybrid_pipeline import HybridPipelineAdapter

DATASETS_DIR = ROOT_DIR / "datasets"
SPLITS_DIR = DATASETS_DIR / "splits"
ANNOTATIONS_DIR = DATASETS_DIR / "annotations"

class TestDatasetIntegrity:
    def test_split_manifests_exist(self):
        dev_path = SPLITS_DIR / "dev.json"
        test_path = SPLITS_DIR / "test.json"
        assert dev_path.exists(), "dev.json manifest missing"
        assert test_path.exists(), "test.json manifest missing"

    def test_split_counts_and_zero_leakage(self):
        """Verifies exact document counts and guarantees zero duplicate leakage between dev and test."""
        with open(SPLITS_DIR / "dev.json", "r", encoding="utf-8") as f:
            dev_docs = json.load(f)
        with open(SPLITS_DIR / "test.json", "r", encoding="utf-8") as f:
            test_docs = json.load(f)

        assert len(dev_docs) == 40, f"Expected 40 dev documents, got {len(dev_docs)}"
        assert len(test_docs) == 80, f"Expected 80 test documents, got {len(test_docs)}"

        dev_ids = {d["document_id"] for d in dev_docs}
        test_ids = {d["document_id"] for d in test_docs}

        # Strict zero-leakage assertion
        intersection = dev_ids.intersection(test_ids)
        assert len(intersection) == 0, f"Leakage detected between splits: {intersection}"

    def test_ground_truth_schema_validation(self):
        """Validates all 120 annotation files against the Pydantic DocumentGroundTruth schema."""
        ann_files = list(ANNOTATIONS_DIR.glob("*.json"))
        assert len(ann_files) == 120, f"Expected 120 annotation files, got {len(ann_files)}"

        for af in ann_files:
            with open(af, "r", encoding="utf-8") as f:
                data = json.load(f)
            gt = DocumentGroundTruth.model_validate(data)
            assert gt.document_id == af.stem
            assert gt.facility_name
            assert gt.report_date
            assert gt.patient_identifier
            assert gt.ground_truth_verification_status == "verified_synthetic_gold_standard"

class TestMetricsCalculations:
    def test_cer_calculation(self):
        assert compute_cer("Hemoglobin", "Hemoglobin") == 0.0
        assert compute_cer("Hemoglobin", "Hemoglobln") > 0.0
        assert compute_cer("", "") == 0.0
        assert compute_cer("test", "") == 1.0

    def test_wer_calculation(self):
        assert compute_wer("Take 1 capsule daily", "Take 1 capsule daily") == 0.0
        assert compute_wer("Take 1 capsule daily", "Take 2 capsule daily") > 0.0
        assert compute_wer("", "") == 0.0

    def test_lab_exact_and_numeric_matching(self):
        gt = LabMetricRecord(
            test_name_raw="Hemoglobin",
            test_name_normalized="Hemoglobin",
            extracted_numerical_value_raw="14.2",
            extracted_numerical_value=14.2,
            unit_raw="g/dL",
            unit_normalized="g/dl",
            reference_interval_raw="13.0 - 17.0"
        )
        # Exact match
        pred_exact = LabMetricRecord(
            test_name_raw="Hemoglobin",
            test_name_normalized="Hemoglobin",
            extracted_numerical_value_raw="14.2",
            extracted_numerical_value=14.2,
            unit_raw="g/dL",
            unit_normalized="g/dl",
            reference_interval_raw="13.0 - 17.0"
        )
        res = evaluate_lab_field_match(gt, pred_exact)
        assert res["exact_match"] is True
        assert res["val_match"] is True

        # Incorrect value
        pred_wrong_val = LabMetricRecord(
            test_name_raw="Hemoglobin",
            test_name_normalized="Hemoglobin",
            extracted_numerical_value_raw="16.5",
            extracted_numerical_value=16.5,
            unit_raw="g/dL",
            unit_normalized="g/dl",
            reference_interval_raw="13.0 - 17.0"
        )
        res_wrong = evaluate_lab_field_match(gt, pred_wrong_val)
        assert res_wrong["val_match"] is False
        assert res_wrong["exact_match"] is False

    def test_medication_field_matching(self):
        gt = MedicationRecord(
            medication_name_raw="Amoxicillin",
            medication_name_normalized="Amoxicillin",
            strength_raw="500 mg",
            instructions_as_written="Take 1 capsule 3 times daily with water",
            frequency_raw="TID"
        )
        pred = MedicationRecord(
            medication_name_raw="Amoxicillin",
            medication_name_normalized="Amoxicillin",
            strength_raw="500 mg",
            instructions_as_written="Take 1 capsule 3 times daily with water",
            frequency_raw="TID"
        )
        res = evaluate_med_field_match(gt, pred)
        assert res["exact_match"] is True

        # Wrong strength (safety violation)
        pred_wrong_str = MedicationRecord(
            medication_name_raw="Amoxicillin",
            medication_name_normalized="Amoxicillin",
            strength_raw="250 mg",
            instructions_as_written="Take 1 capsule 3 times daily with water",
            frequency_raw="TID"
        )
        res_wrong_str = evaluate_med_field_match(gt, pred_wrong_str)
        assert res_wrong_str["strength_match"] is False
        assert res_wrong_str["exact_match"] is False

class TestAdapterBehaviors:
    def test_native_pdf_adapter_on_digital_pdf(self):
        adapter = NativePdfAdapter()
        test_file = DATASETS_DIR / "synthetic" / "mv-pdf_native-001.pdf"
        pred = adapter.extract(test_file, "mv-pdf_native-001")
        assert pred.success is True
        assert pred.detected_digital_text is True
        assert len(pred.lab_results) > 0
        assert pred.processing_time_ms < 2000.0  # Fast native vector extraction (<2s)

    def test_paddleocr_vl_adapter_reports_hardware_blocker(self):
        adapter = PaddleOcrVlAdapter()
        pred = adapter.extract(Path("dummy.pdf"), "dummy-01")
        assert pred.success is False
        assert "BLOCKED_HARDWARE_FEASIBILITY" in pred.error_message
        assert pred.requires_manual_review is True

    def test_qwen_vl_adapter_reports_hardware_blocker(self):
        adapter = QwenVlAdapter()
        pred = adapter.extract(Path("dummy.pdf"), "dummy-02")
        assert pred.success is False
        assert "BLOCKED_HARDWARE_FEASIBILITY" in pred.error_message
        assert pred.requires_manual_review is True

    def test_hybrid_pipeline_routes_and_extracts(self):
        adapter = HybridPipelineAdapter()
        test_file = DATASETS_DIR / "synthetic" / "mv-pdf_native-001.pdf"
        pred = adapter.extract(test_file, "mv-pdf_native-001")
        assert pred.success is True
        assert pred.detected_digital_text is True
        assert len(pred.lab_results) > 0

