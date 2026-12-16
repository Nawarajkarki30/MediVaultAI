"""
Tests for MediVault AI Phase 2D.3B Medical Parsing Utilities
Covers:
- Decimal point shifts and split token reconciliation
- Strict unit normalization and Unicode NFKC handling
- Comparator-aware reference interval parsing
- Row token clustering and medication cell isolation
"""

import pytest
import sys
from pathlib import Path

TEST_DIR = Path(__file__).resolve().parent
RESEARCH_ROOT = TEST_DIR.parent
if str(RESEARCH_ROOT) not in sys.path:
    sys.path.insert(0, str(RESEARCH_ROOT))

from worker.parsing_utils import (
    parse_medical_numeric,
    parse_medical_unit,
    parse_reference_interval,
    clean_split_numeric_tokens,
    parse_medication_row,
    cluster_tokens_by_row,
)

def test_clean_split_numeric_tokens():
    # Trailing decimal on newline
    assert clean_split_numeric_tokens("1722\n.") == "172.2"
    # Newline before decimal
    assert clean_split_numeric_tokens("14\n.2") == "14.2"
    # Space inside decimal
    assert clean_split_numeric_tokens("13. 5") == "13.5"

def test_parse_medical_numeric_valid():
    res = parse_medical_numeric("14.2", analyte="Hemoglobin")
    assert res.is_valid is True
    assert res.normalized_value == 14.2
    assert res.warning is None

def test_parse_medical_numeric_comparator():
    res = parse_medical_numeric("< 0.05")
    assert res.is_valid is True
    assert res.normalized_value == 0.05
    assert res.comparator == "<"

def test_parse_medical_numeric_thousands_and_comma():
    # Thousand separator
    res1 = parse_medical_numeric("150,000", analyte="Platelets")
    assert res1.normalized_value == 150000.0

    # European decimal comma
    res2 = parse_medical_numeric("14,2", analyte="Hemoglobin")
    assert res2.normalized_value == 14.2

def test_parse_medical_numeric_decimal_shift_warning():
    # 10x overdose shift: Hemoglobin = 142.0 g/dL
    res = parse_medical_numeric("142.0", analyte="Hemoglobin")
    assert res.is_valid is True
    assert res.normalized_value == 142.0
    assert res.warning is not None
    assert "SUSPECTED_DECIMAL_SHIFT" in res.warning

def test_parse_medical_numeric_critical_bounds():
    # Potassium = 38.0 mmol/L (lethal decimal drop from 3.8)
    res = parse_medical_numeric("38.0", analyte="Potassium")
    assert res.is_valid is True
    assert res.normalized_value == 38.0
    assert res.warning is not None
    assert "CRITICAL_OUT_OF_BOUNDS" in res.warning

def test_parse_medical_unit_unicode_nfkc():
    # Greek mu vs micro sign
    res1 = parse_medical_unit("x10³/μL")
    assert res1.normalized_unit == "x10^3/ul"

    res2 = parse_medical_unit("x10^3/uL")
    assert res2.normalized_unit == "x10^3/ul"

    res3 = parse_medical_unit("mg/dL")
    assert res3.normalized_unit == "mg/dl"

    res4 = parse_medical_unit("g/dL")
    assert res4.normalized_unit == "g/dl"

def test_parse_reference_interval():
    # Range
    r1 = parse_reference_interval("13.0 - 17.0")
    assert r1.low == 13.0
    assert r1.high == 17.0
    assert r1.comparator is None

    # En-dash range
    r2 = parse_reference_interval("38.0 – 50.0")
    assert r2.low == 38.0
    assert r2.high == 50.0

    # Upper bound with comparator
    r3 = parse_reference_interval("< 200")
    assert r3.low is None
    assert r3.high == 200.0
    assert r3.comparator == "<"

    # Lower bound with comparator
    r4 = parse_reference_interval("> 40")
    assert r4.low == 40.0
    assert r4.high is None
    assert r4.comparator == ">"

    # Empty string
    r5 = parse_reference_interval("")
    assert r5.raw_interval == ""
    assert r5.low is None
    assert r5.high is None

def test_parse_medication_row_isolation():
    row1 = ["Amoxicillin", "500 mg", "Take 1 capsule 3 times daily with water", "TID"]
    m1 = parse_medication_row(row1)
    assert m1 is not None
    assert m1["medication_name"] == "Amoxicillin"
    assert m1["strength"] == "500 mg"
    assert m1["dosage_quantity"] == 500.0
    assert m1["instructions"] == "Take 1 capsule 3 times daily with water"
    assert m1["frequency"] == "TID"

    row2 = ["Atorvastatin Calcium", "20 mg", "Take 1 tablet at bedtime", "QHS"]
    m2 = parse_medication_row(row2)
    assert m2 is not None
    assert m2["medication_name"] == "Atorvastatin Calcium"
    assert m2["instructions"] == "Take 1 tablet at bedtime"
    assert m2["instructions"] != m1["instructions"]  # Verification of zero instruction bleeding

def test_cluster_tokens_by_row():
    # Tokens on 2 rows with slight y-variation
    tokens = [
        ([100.0, 50.0, 150.0, 60.0], "14.2", 0.99),
        ([20.0, 51.0, 80.0, 61.0], "Hemoglobin", 0.98),
        ([180.0, 50.5, 220.0, 60.5], "g/dL", 0.99),
        ([20.0, 100.0, 70.0, 110.0], "WBC", 0.95),
        ([100.0, 99.0, 130.0, 109.0], "6.8", 0.96),
    ]
    rows = cluster_tokens_by_row(tokens, y_threshold=5.0)
    assert len(rows) == 2
    # Row 1 sorted by x0: Hemoglobin, 14.2, g/dL
    assert [t[1] for t in rows[0]] == ["Hemoglobin", "14.2", "g/dL"]
    # Row 2 sorted by x0: WBC, 6.8
    assert [t[1] for t in rows[1]] == ["WBC", "6.8"]
