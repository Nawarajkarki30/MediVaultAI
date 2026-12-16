# research/document-intelligence/adapters/__init__.py
from .native_pdf import NativePdfAdapter
from .baseline_ocr import BaselineOcrAdapter
from .paddleocr_vl import PaddleOcrVlAdapter
from .qwen_vl import QwenVlAdapter
from .hybrid_pipeline import HybridPipelineAdapter

