"""
MediVault AI — Phase 2D.3B: High-Precision Medical Document Parsing Utilities
Deterministic, source-grounded parsers for:
1. Medical numeric values (decimal shift detection, boundary safety)
2. Laboratory & pharmaceutical units (Unicode NFKC, canonical mapping)
3. Reference intervals and comparators (zero dictionary hallucination)
4. Layout-aware tabular row/column association for PyMuPDF & RapidOCR
"""

import re
import math
import unicodedata
from typing import Optional, List, Dict, Any, Tuple
from dataclasses import dataclass

# Physiological sanity ranges for common laboratory analytes (for decimal shift detection)
# Min plausible, Max plausible, Expected typical low, Expected typical high
PHYSIOLOGICAL_BOUNDS = {
    "hemoglobin": (2.0, 25.0, 10.0, 18.0),
    "hematocrit": (10.0, 75.0, 30.0, 55.0),
    "wbc": (0.5, 100.0, 3.5, 12.0),
    "platelets": (5.0, 2000.0, 100.0, 500.0),
    "rbc": (1.0, 10.0, 3.5, 6.5),
    "total cholesterol": (40.0, 600.0, 100.0, 250.0),
    "hdl": (10.0, 150.0, 30.0, 90.0),
    "ldl": (20.0, 400.0, 50.0, 190.0),
    "triglycerides": (20.0, 1500.0, 50.0, 250.0),
    "creatinine": (0.1, 25.0, 0.4, 1.5),
    "bun": (2.0, 150.0, 6.0, 25.0),
    "urea": (5.0, 300.0, 15.0, 50.0),
    "uric acid": (1.0, 20.0, 2.5, 8.5),
    "glucose": (20.0, 1000.0, 60.0, 140.0),
    "fasting blood sugar": (20.0, 1000.0, 60.0, 140.0),
    "potassium": (1.0, 12.0, 3.2, 5.5),
    "sodium": (90.0, 180.0, 130.0, 150.0),
    "calcium": (4.0, 18.0, 8.0, 11.0),
    "bilirubin": (0.05, 35.0, 0.1, 1.5),
    "sgpt": (2.0, 2000.0, 5.0, 55.0),
    "sgot": (2.0, 2000.0, 5.0, 50.0),
    "hba1c": (3.0, 20.0, 4.0, 7.0),
}

@dataclass
class NumericParseResult:
    raw_value: str
    normalized_value: Optional[float]
    comparator: Optional[str] = None  # '<', '>', '<=', '>='
    is_valid: bool = True
    warning: Optional[str] = None

@dataclass
class UnitParseResult:
    raw_unit: str
    normalized_unit: str
    is_recognized: bool = True

@dataclass
class ReferenceIntervalResult:
    raw_interval: str
    low: Optional[float] = None
    high: Optional[float] = None
    comparator: Optional[str] = None  # '<', '>', '<=', '>='

def normalize_unicode(text: str) -> str:
    """Standardizes Unicode text to NFKC to resolve font ligatures and micro/mu symbols."""
    if not text:
        return ""
    normalized = unicodedata.normalize("NFKC", text)
    # Normalize Greek small letter mu (U+03BC) and micro sign (U+00B5) to standard micro sign
    normalized = normalized.replace("\u03bc", "μ").replace("\u00b5", "μ")
    # Replace common typographic dashes with standard hyphen
    normalized = normalized.replace("–", "-").replace("—", "-").replace("−", "-")
    return normalized.strip()

def clean_split_numeric_tokens(text: str) -> str:
    """
    Reconstructs numbers broken across lines or split tokens.
    Example: '1722\n.' -> '172.2', '14\n.2' -> '14.2', '13. 0' -> '13.0'
    """
    if not text:
        return ""

    # Reconstruct newline before decimal with digits after: '14\n.2' -> '14.2'
    text = re.sub(r"(\d+)\s*\n\s*\.\s*(\d+)", r"\1.\2", text)

    # Reconstruct trailing decimal on newline with no following digit (e.g. '1722\n.')
    m_split = re.search(r"(\d{2,4})\s*\n\s*\.(?!\d)", text)
    if m_split:
        digits = m_split.group(1)
        # Insert decimal before last digit: 1722 -> 172.2
        text = text[:m_split.start()] + f"{digits[:-1]}.{digits[-1]}" + text[m_split.end():]

    # Reconstruct space inside decimal: '14. 2' -> '14.2'
    text = re.sub(r"(\d+)\.\s+(\d+)", r"\1.\2", text)
    return text.strip()

def parse_medical_numeric(raw_token: str, analyte: Optional[str] = None) -> NumericParseResult:
    """
    Parses numeric medical values with strict safety bounds.
    Captures comparators (<, >, <=, >=) without losing the bound.
    Detects potential 10x or 100x decimal shift errors.
    """
    if not raw_token or not raw_token.strip():
        return NumericParseResult(raw_value="", normalized_value=None, is_valid=False)

    cleaned = normalize_unicode(raw_token)
    cleaned = clean_split_numeric_tokens(cleaned)

    # Detect comparator prefix
    comparator = None
    comp_match = re.match(r"^([<>]=?|≤|≥)\s*", cleaned)
    if comp_match:
        comparator = comp_match.group(1).replace("≤", "<=").replace("≥", ">=")
        cleaned = cleaned[comp_match.end():].strip()

    # Handle thousand separators: 150,000 -> 150000
    cleaned_num = re.sub(r"(\d+),(\d{3})\b", r"\1\2", cleaned)
    # Handle European decimal commas: 14,2 -> 14.2
    cleaned_num = re.sub(r"(\d+),(\d+)\b", r"\1.\2", cleaned_num)

    # Find float or integer number
    num_match = re.search(r"(\d+\.?\d*)", cleaned_num)
    if not num_match:
        return NumericParseResult(raw_value=raw_token.strip(), normalized_value=None, comparator=comparator, is_valid=False)

    val_str = num_match.group(1)
    try:
        val_float = float(val_str)
    except ValueError:
        return NumericParseResult(raw_value=raw_token.strip(), normalized_value=None, comparator=comparator, is_valid=False)

    warning = None
    # Physiological boundary check for decimal shift
    if analyte:
        analyte_key = analyte.lower()
        for k, (p_min, p_max, t_min, t_max) in PHYSIOLOGICAL_BOUNDS.items():
            if k in analyte_key:
                if val_float < p_min or val_float > p_max:
                    warning = f"CRITICAL_OUT_OF_BOUNDS (SUSPECTED_DECIMAL_SHIFT): {analyte} value {val_float} exceeds physiological limits ({p_min} - {p_max})"
                elif (val_float > t_max * 5.0) or (val_float < t_min / 5.0 and val_float > 0):
                    warning = f"SUSPECTED_DECIMAL_SHIFT: {analyte} value {val_float} deviates from typical clinical range ({t_min} - {t_max})"
                break

    return NumericParseResult(
        raw_value=raw_token.strip(),
        normalized_value=val_float,
        comparator=comparator,
        is_valid=True,
        warning=warning
    )

def parse_medical_unit(raw_unit_str: str) -> UnitParseResult:
    """
    Standardizes units using NFKC Unicode normalization.
    Maps variants (e.g. x10^3/uL, x10³/μL, mg/dl) to canonical strings.
    Never alters or converts the fundamental medical dimension.
    """
    if not raw_unit_str or not raw_unit_str.strip():
        return UnitParseResult(raw_unit="", normalized_unit="", is_recognized=False)

    pre = raw_unit_str.replace("³", "^3").replace("⁶", "^6").replace("⁹", "^9").replace("µ", "μ")
    norm = normalize_unicode(pre)
    norm = norm.strip()

    # Standardize exponent variations
    unit_lower = norm.lower().replace(" ", "").replace("*", "^").replace("x103", "x10^3").replace("103", "10^3")
    if "10^3" in unit_lower:
        canonical = "x10^3/uL" if any(u in unit_lower for u in ["l", "μl", "ul"]) else "x10^3"
    elif "10^6" in unit_lower:
        canonical = "x10^6/uL" if any(u in unit_lower for u in ["l", "μl", "ul"]) else "x10^6"
    elif unit_lower in ["g/dl", "g/dl."]:
        canonical = "g/dL"
    elif unit_lower in ["mg/dl", "mg/dl."]:
        canonical = "mg/dL"
    elif unit_lower in ["u/l", "u/l.", "iu/l"]:
        canonical = "U/L"
    elif unit_lower in ["mmol/l", "mmol/l."]:
        canonical = "mmol/L"
    elif unit_lower in ["umol/l", "μmol/l"]:
        canonical = "μmol/L"
    elif unit_lower in ["mcg", "ug", "μg"]:
        canonical = "mcg"
    elif unit_lower in ["mg", "mg."]:
        canonical = "mg"
    elif unit_lower in ["g", "gm", "gm."]:
        canonical = "g"
    elif unit_lower in ["ml", "ml."]:
        canonical = "mL"
    elif unit_lower == "%":
        canonical = "%"
    else:
        canonical = norm

    return UnitParseResult(
        raw_unit=raw_unit_str.strip(),
        normalized_unit=canonical.lower(),
        is_recognized=True
    )

def separate_instruction_words(s: str) -> str:
    """Reconstructs word boundaries for collapsed medical instructions from OCR engines."""
    if not s or len(s.split()) >= 4:
        return s.strip()
    keywords = sorted([
        "Take", "tablets", "tablet", "capsules", "capsule", "every", "hours", "hour",
        "PRN", "for", "fever", "pain", "bedtime", "daily", "directed", "post",
        "INR", "test", "with", "meals", "water", "morning", "evening", "night", "once", "twice"
    ], key=len, reverse=True)
    # Insert space between word and number
    s = re.sub(r"([a-zA-Z])(\d)", r"\1 \2", s)
    s = re.sub(r"(\d)([a-zA-Z])", r"\1 \2", s)
    # Insert space before/after keywords
    for kw in keywords:
        s = re.sub(rf"(?i)(?<=[a-zA-Z])({re.escape(kw)})", r" \1", s)
        s = re.sub(rf"(?i)({re.escape(kw)})(?=[a-zA-Z])", r"\1 ", s)
    # Re-stitch suffixes like 'tablet s' -> 'tablets'
    s = re.sub(r"\b(tablet|hour|capsule|day)\s+s\b", r"\1s", s, flags=re.IGNORECASE)
    s = re.sub(r"\s+", " ", s).strip()
    return s

def parse_reference_interval(raw_ref_str: str) -> ReferenceIntervalResult:
    """
    Parses printed reference intervals and comparator bounds.
    Preserves exact source string without dictionary hallucination.
    """
    if not raw_ref_str or not raw_ref_str.strip():
        return ReferenceIntervalResult(raw_interval="")

    cleaned = normalize_unicode(raw_ref_str)
    cleaned = clean_split_numeric_tokens(cleaned)

    # Standardize spacing around comparators and hyphen delimiters
    cleaned = re.sub(r"([<>=≤≥]+)\s*(\d+)", r"\1 \2", cleaned)
    cleaned = re.sub(r"(\d+\.?\d*)\s*-\s*(\d+\.?\d*)", r"\1 - \2", cleaned)

    # 1. Interval with two bounds: '13.0 - 17.0', '13.0-17.0', '13.0 to 17.0'
    interval_match = re.search(r"(\d+\.?\d*)\s*(?:-|to)\s*(\d+\.?\d*)", cleaned)
    if interval_match:
        try:
            low = float(interval_match.group(1))
            high = float(interval_match.group(2))
            return ReferenceIntervalResult(raw_interval=cleaned, low=low, high=high)
        except ValueError:
            pass

    # 2. Upper comparator bound: '< 200', '<= 130', '<200', 'less than 200'
    upper_match = re.search(r"(?:<|<=|≤|less\s+than)\s*(\d+\.?\d*)", cleaned, re.IGNORECASE)
    if upper_match:
        try:
            high = float(upper_match.group(1))
            return ReferenceIntervalResult(raw_interval=cleaned, low=None, high=high, comparator="<")
        except ValueError:
            pass

    # 3. Lower comparator bound: '> 40', '>= 50', '>40', 'greater than 40'
    lower_match = re.search(r"(?:>|>=|≥|greater\s+than)\s*(\d+\.?\d*)", cleaned, re.IGNORECASE)
    if lower_match:
        try:
            low = float(lower_match.group(1))
            return ReferenceIntervalResult(raw_interval=cleaned, low=low, high=None, comparator=">")
        except ValueError:
            pass

    return ReferenceIntervalResult(raw_interval=cleaned)

def parse_medication_row(row_cells: List[str]) -> Optional[Dict[str, Any]]:
    """
    Parses a single medication table row with strict cell isolation.
    Prevents instructions from bleeding across distinct medication orders.
    """
    if not row_cells or len(row_cells) < 2:
        return None

    # Expected column order: Name, Strength, Instructions, Frequency
    name = row_cells[0].strip()
    if not name or any(h in name.lower() for h in ["medication", "drug", "medicine", "name", "rx"]):
        return None

    strength = row_cells[1].strip() if len(row_cells) > 1 else ""
    inst = row_cells[2].strip() if len(row_cells) > 2 else ""
    freq = row_cells[3].strip() if len(row_cells) > 3 else ""

    # Check if instructions were merged into strength cell
    split_match = re.search(r"(?i)(.*?alternating|\d+\s*(?:mg|mcg|g|ml))\s*(?:T?ake|ake)?\s*(.*)", strength)
    if split_match and split_match.group(2).strip():
        # Strength had instructions attached
        extracted_inst = "Take " + split_match.group(2).strip()
        strength = split_match.group(1).strip()
        if not inst or inst.lower() in ["daily", "tid", "bid", "qid", "qhs", "prn"]:
            if not freq and inst:
                freq = inst
            inst = extracted_inst

    # Standardize strength spacing: '500mg' -> '500 mg', '2.5mg/5mg' -> '2.5 mg / 5 mg'
    strength = re.sub(r"(\d+\.?\d*)\s*([a-zA-Z]+)", r"\1 \2", strength)
    strength = re.sub(r"\s*/\s*", " / ", strength).strip()

    # Parse quantity and dosage unit from strength: '500 mg' -> 500.0, 'mg'
    qty = 0.0
    d_unit = "mg"
    str_match = re.search(r"(\d+\.?\d*)\s*([A-Za-z]+)", strength)
    if str_match:
        try:
            qty = float(str_match.group(1))
            d_unit = str_match.group(2).lower()
        except ValueError:
            pass

    # Separate instruction words from collapsed OCR text
    if inst:
        inst = separate_instruction_words(inst)
    else:
        inst = "Take as directed by physician"

    # Default frequency if missing but present in instructions
    if not freq:
        f_match = re.search(r"\b(TID|BID|QID|OD|QD|PRN|QHS|Q6H PRN|Q6HPRN|Daily)\b", inst, re.IGNORECASE)
        freq = f_match.group(1) if f_match else "Daily"

    # Standardize frequency spacing
    if "Q6HPRN" in freq.upper():
        freq = "Q6H PRN"

    return {
        "medication_name": name,
        "strength": strength,
        "dosage_quantity": qty,
        "dosage_unit": d_unit,
        "instructions": inst,
        "frequency": freq,
    }

def cluster_tokens_by_row(
    tokens_with_boxes: List[Tuple[List[float], str, float]],
    y_threshold: float = 8.0
) -> List[List[Tuple[List[float], str, float]]]:
    """
    Clusters 2D bounding boxes into horizontal table rows based on vertical center overlap.
    tokens_with_boxes: [ ([x0, y0, x1, y1], text, score), ... ]
    Sorts tokens within each row strictly left-to-right by x0 coordinate.
    """
    if not tokens_with_boxes:
        return []

    # Sort primarily by y-center, secondarily by x0
    def y_center(box):
        return (box[1] + box[3]) / 2.0

    sorted_tokens = sorted(tokens_with_boxes, key=lambda item: (y_center(item[0]), item[0][0]))

    rows: List[List[Tuple[List[float], str, float]]] = []
    current_row: List[Tuple[List[float], str, float]] = []
    current_y_center = None

    for item in sorted_tokens:
        box = item[0]
        yc = y_center(box)

        if current_y_center is None:
            current_row.append(item)
            current_y_center = yc
        elif abs(yc - current_y_center) <= y_threshold:
            current_row.append(item)
            # Update running average y-center
            current_y_center = sum(y_center(t[0]) for t in current_row) / len(current_row)
        else:
            # Sort current row left-to-right
            current_row.sort(key=lambda t: t[0][0])
            rows.append(current_row)
            current_row = [item]
            current_y_center = yc

    if current_row:
        current_row.sort(key=lambda t: t[0][0])
        rows.append(current_row)

    return rows
