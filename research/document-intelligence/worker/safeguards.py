"""
MediVault AI — Phase 2D.3A: Worker Security Safeguards & Limits
Enforces memory limits, document page bounds, and payload sanitization to prevent DoS attacks.
"""

import html
import re

MAX_PAYLOAD_BYTES = 10 * 1024 * 1024  # 10 MB maximum document size
MAX_PAGES = 10                         # 10 page bounded processing
MAX_OCR_DPI = 150                      # 150 DPI rendering ceiling to cap memory
MAX_FIELD_LENGTH = 2000                # Cap text field size to prevent buffer bloat
MAX_RAW_TEXT_LENGTH = 50000            # Cap raw text extraction snippet length

class SafeguardViolationError(Exception):
    """Raised when an incoming document exceeds defined security boundaries."""
    pass

def validate_payload_bytes(raw_bytes: bytes) -> None:
    """Ensures input payload does not exceed the 10 MB security limit."""
    if len(raw_bytes) > MAX_PAYLOAD_BYTES:
        raise SafeguardViolationError(
            f"Payload size {len(raw_bytes)} bytes exceeds maximum allowed {MAX_PAYLOAD_BYTES} bytes (10MB)."
        )

def validate_page_count(page_count: int, max_pages: int = MAX_PAGES) -> int:
    """Enforces page limits to prevent decompression / pagination DoS."""
    if page_count < 1:
        raise SafeguardViolationError("Document contains zero readable pages.")
    return min(page_count, max_pages)

def sanitize_text(text: str, max_len: int = MAX_FIELD_LENGTH) -> str:
    """
    Sanitizes extracted string to avoid control characters, null bytes,
    and excessive length.
    """
    if not text:
        return ""
    # Strip null bytes and control chars (preserve standard whitespace and newlines)
    cleaned = re.sub(r"[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]", "", str(text))
    # Normalize multiple whitespace characters
    cleaned = re.sub(r"[ \t]+", " ", cleaned).strip()
    return cleaned[:max_len]

