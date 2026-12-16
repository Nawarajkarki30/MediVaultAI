"""
MediVault AI — Phase 2D.3A: Per-Page Adaptive Routing
Inspects each page individually to route between PyMuPDF Vector stream extraction
and RapidOCR ONNX layout OCR. Avoids full-document single-threshold mistakes.
"""

from typing import Tuple
import fitz

ROUTING_NATIVE_VECTOR = "NATIVE_VECTOR"
ROUTING_SCANNED_RASTER = "SCANNED_RASTER"

MIN_SEARCHABLE_CHARS = 80

def inspect_page_routing(page: fitz.Page) -> Tuple[str, str]:
    """
    Analyzes a single PDF page to determine whether it has embedded digital text vectors
    or consists of raster scans/images requiring OCR.

    Returns:
        (routing_type: str, reason: str)
    """
    # Extract plain text directly from the page
    text = page.get_text("text").strip()
    char_count = len(text)

    # Check for text fonts
    fonts = page.get_fonts()
    has_fonts = len(fonts) > 0

    # Check for raster images embedded on the page
    images = page.get_images()
    has_images = len(images) > 0

    # Decision logic:
    # 1. If character count is above threshold and fonts are present, it is a native vector text page.
    if char_count >= MIN_SEARCHABLE_CHARS and has_fonts:
        return ROUTING_NATIVE_VECTOR, f"Found {char_count} characters and {len(fonts)} embedded font definitions."

    # 2. If character count is low, but page contains full-page images or no fonts, route to OCR.
    if has_images or char_count < MIN_SEARCHABLE_CHARS:
        return ROUTING_SCANNED_RASTER, f"Low text density ({char_count} chars, {len(images)} images); requires optical character recognition."

    # 3. Default fallback for borderline pages
    return ROUTING_SCANNED_RASTER, "Sparse text detected; fallback to OCR layout analysis."

