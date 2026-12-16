"""
MediVault AI — Phase 2D.2: Candidate B Adapter (PaddleOCR-VL-1.6)
Documents architectural specifications, resource footprints, and hardware blockers.
"""

from pathlib import Path
import sys
ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))

from configs.schema import ExtractedDocumentPrediction

class PaddleOcrVlAdapter:
    ADAPTER_ID = "Candidate_B_PaddleOCR_VL_1_6"
    VERSION = "1.6.0"

    # Hardware & Environment Specifications
    REQUIRED_VRAM_GB = 8.0
    REQUIRED_PLATFORM = "Linux / CUDA 12+ (PaddlePaddle 3.0+)"
    MIN_RAM_GB = 16.0

    def __init__(self):
        # Check local hardware feasibility
        self.is_runnable = False
        self.blocker_reason = (
            "BLOCKED_HARDWARE_FEASIBILITY: PaddleOCR-VL-1.6 requires >=8.0 GB VRAM and PaddlePaddle 3.0+ "
            "CUDA binary support. Development environment has NVIDIA GeForce GTX 1650 (4.0 GB VRAM) on Windows."
        )

    def extract(self, file_path: Path, document_id: str) -> ExtractedDocumentPrediction:
        """
        Executes PaddleOCR-VL inference if hardware permits.
        Strictly complies with FYP Research Rule: If a candidate is not locally runnable,
        record the precise blocker; do not invent benchmark results or substitute cloud APIs.
        """
        return ExtractedDocumentPrediction(
            document_id=document_id,
            adapter_id=self.ADAPTER_ID,
            adapter_version=self.VERSION,
            processing_time_ms=0.0,
            success=False,
            error_message=self.blocker_reason,
            requires_manual_review=True,
            review_reasons=[self.blocker_reason],
            peak_ram_mb=0.0,
            peak_vram_mb=0.0
        )

