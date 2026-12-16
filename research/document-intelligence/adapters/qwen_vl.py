"""
MediVault AI — Phase 2D.2: Candidate C Adapter (Qwen-VL Vision-Language Model)
Documents architectural specifications, license, VRAM calculations, and hardware boundaries.
"""

from pathlib import Path
import sys
ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))

from configs.schema import ExtractedDocumentPrediction

class QwenVlAdapter:
    ADAPTER_ID = "Candidate_C_Qwen_VL"
    VERSION = "2.0-7B-Instruct"

    # Hardware & Memory Footprint Analysis:
    # 7B Model in FP16/BF16: ~14.5 GB weights + 2 GB context activation = ~16.5 GB VRAM required.
    # 7B Model in 4-bit INT4: ~5.8 GB weights + 1.5 GB context activation = ~7.3 GB VRAM required.
    # Available Machine: NVIDIA GeForce GTX 1650 (4096 MiB = 4.0 GB VRAM).
    REQUIRED_VRAM_GB = 14.0
    MIN_INT4_VRAM_GB = 7.0

    def __init__(self):
        self.is_runnable = False
        self.blocker_reason = (
            "BLOCKED_HARDWARE_FEASIBILITY: Qwen2-VL-7B / Qwen3-VL requires >=14.0 GB VRAM (BF16) or "
            ">=7.0 GB VRAM (4-bit INT4 quantization). Host GPU (GTX 1650) is hardware-constrained at 4.0 GB VRAM. "
            "Local execution would trigger fatal CUDA Out-Of-Memory (OOM). Per MediVault AI privacy rules, "
            "no document transmission to external cloud APIs is authorized."
        )

    def extract(self, file_path: Path, document_id: str) -> ExtractedDocumentPrediction:
        """
        Executes Qwen-VL inference if hardware permits.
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

