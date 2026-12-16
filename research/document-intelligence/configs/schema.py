"""
MediVault AI — Phase 2D.2: Document Intelligence Ground-Truth & Evaluation Schema
Defines validated Pydantic models for ground truth, model predictions, and benchmarking metrics.
"""

from enum import Enum
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field, ConfigDict

class DocumentCategory(str, Enum):
    NATIVE_DIGITAL_PDF = "native_digital_pdf"
    SCANNED_PRINTED_PDF = "scanned_printed_pdf"
    PHOTOGRAPHED_REPORT = "photographed_report"
    HANDWRITTEN_PRESCRIPTION = "handwritten_prescription"
    HANDWRITTEN_CLINICAL_NOTE = "handwritten_clinical_note"
    MIXED_ENGLISH_NEPALI = "mixed_english_nepali"

class DatasetSplit(str, Enum):
    CALIBRATION_DEV = "calibration_dev"
    FINAL_TEST = "final_test"

class LegibilityStatus(str, Enum):
    FULLY_LEGIBLE = "fully_legible"
    PARTIALLY_DEGRADED = "partially_degraded"
    HANDWRITTEN_CHALLENGING = "handwritten_challenging"
    ILLEGIBLE = "illegible"

class BoundingBox(BaseModel):
    model_config = ConfigDict(frozen=True)
    x0: float
    y0: float
    x1: float
    y1: float

class LabMetricRecord(BaseModel):
    model_config = ConfigDict(frozen=True)
    test_name_raw: str
    test_name_normalized: str
    extracted_numerical_value_raw: str
    extracted_numerical_value: Optional[float] = None
    unit_raw: str
    unit_normalized: str
    reference_interval_raw: str
    reference_low: Optional[float] = None
    reference_high: Optional[float] = None
    source_coordinates: Optional[BoundingBox] = None
    is_critical_field: bool = True

class MedicationRecord(BaseModel):
    model_config = ConfigDict(frozen=True)
    medication_name_raw: str
    medication_name_normalized: str
    strength_raw: str
    dosage_quantity: Optional[float] = None
    dosage_unit: str = ""
    instructions_as_written: str
    frequency_raw: str
    route: str = "oral"
    is_high_alert: bool = False
    source_coordinates: Optional[BoundingBox] = None
    is_critical_field: bool = True

class DocumentGroundTruth(BaseModel):
    """Verified Gold Standard Reference Record for a Benchmark Document."""
    document_id: str
    category: DocumentCategory
    split: DatasetSplit
    language: str = "en"  # "en", "ne", or "mixed"
    page_number: int = 1
    total_pages: int = 1
    facility_name: str
    report_date: str
    patient_identifier: str
    lab_results: List[LabMetricRecord] = Field(default_factory=list)
    medications: List[MedicationRecord] = Field(default_factory=list)
    clinical_notes_raw: str = ""
    legibility_status: LegibilityStatus = LegibilityStatus.FULLY_LEGIBLE
    ground_truth_verification_status: str = "verified_synthetic_gold_standard"
    reviewer_notes: Optional[str] = None

class ExtractedDocumentPrediction(BaseModel):
    """Standardized structured output returned by all candidate model adapters."""
    document_id: str
    adapter_id: str
    adapter_version: str
    processing_time_ms: float
    success: bool
    error_message: Optional[str] = None
    raw_text: str = ""
    facility_name: Optional[str] = None
    report_date: Optional[str] = None
    patient_identifier: Optional[str] = None
    lab_results: List[LabMetricRecord] = Field(default_factory=list)
    medications: List[MedicationRecord] = Field(default_factory=list)
    general_notes: str = ""
    requires_manual_review: bool = False
    review_reasons: List[str] = Field(default_factory=list)
    confidence_score: float = 1.0
    detected_digital_text: bool = False
    peak_ram_mb: float = 0.0
    peak_vram_mb: float = 0.0

class CategoryBenchmarkSummary(BaseModel):
    category: DocumentCategory
    document_count: int
    success_rate: float
    cer: float
    wer: float
    field_exact_match_acc: float
    numerical_val_acc: float
    unit_acc: float
    ref_range_acc: float
    med_name_acc: float
    med_strength_acc: float
    instruction_acc: float
    omission_rate: float
    hallucination_rate: float
    auto_acceptance_coverage: float
    auto_accepted_exact_match_acc: float
    critical_field_errors_count: int
    manual_review_rate: float
    avg_latency_ms: float
    peak_ram_mb: float
    peak_vram_mb: float

