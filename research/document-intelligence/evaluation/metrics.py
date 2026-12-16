"""
MediVault AI — Phase 2D.2: Accuracy & Error Metrics Module
Implements all 15 required clinical document intelligence evaluation metrics:
CER, WER, field-level exact match, numeric accuracy, unit accuracy, reference-range accuracy,
medication name/strength accuracy, omission/hallucination rates, and auto-acceptance coverage.
"""

from typing import List, Dict, Any, Tuple
import math

def compute_levenshtein_distance(s1: str, s2: str) -> int:
    """Computes standard dynamic programming Levenshtein edit distance."""
    if s1 == s2:
        return 0
    if len(s1) == 0:
        return len(s2)
    if len(s2) == 0:
        return len(s1)

    v0 = list(range(len(s2) + 1))
    v1 = [0] * (len(s2) + 1)

    for i in range(len(s1)):
        v1[0] = i + 1
        for j in range(len(s2)):
            cost = 0 if s1[i] == s2[j] else 1
            v1[j + 1] = min(v1[j] + 1, v0[j + 1] + 1, v0[j] + cost)
        v0 = list(v1)

    return v0[len(s2)]

def compute_cer(reference: str, hypothesis: str) -> float:
    """Computes Character Error Rate (CER)."""
    if not reference and not hypothesis:
        return 0.0
    if not reference:
        return 1.0
    dist = compute_levenshtein_distance(reference, hypothesis)
    return min(dist / max(len(reference), 1), 1.0)

def compute_wer(reference: str, hypothesis: str) -> float:
    """Computes Word Error Rate (WER)."""
    r_words = reference.split()
    h_words = hypothesis.split()
    if not r_words and not h_words:
        return 0.0
    if not r_words:
        return 1.0
    dist = compute_levenshtein_distance(r_words, h_words)
    return min(dist / max(len(r_words), 1), 1.0)

def evaluate_lab_field_match(gt_lab, pred_lab) -> Dict[str, bool]:
    """Evaluates strict field-level matches for laboratory metrics."""
    # Test name match
    name_match = (
        gt_lab.test_name_normalized.lower() == pred_lab.test_name_normalized.lower() or
        gt_lab.test_name_raw.lower() == pred_lab.test_name_raw.lower()
    )

    # Numerical value match: strict floating point comparison with tolerance for precision
    val_match = False
    if gt_lab.extracted_numerical_value is not None and pred_lab.extracted_numerical_value is not None:
        val_match = math.isclose(gt_lab.extracted_numerical_value, pred_lab.extracted_numerical_value, rel_tol=1e-3, abs_tol=0.05)
    elif gt_lab.extracted_numerical_value_raw.strip() == pred_lab.extracted_numerical_value_raw.strip():
        val_match = True

    # Unit match
    unit_match = (gt_lab.unit_normalized.strip().lower() == pred_lab.unit_normalized.strip().lower())

    # Reference range match
    ref_match = (gt_lab.reference_interval_raw.strip().lower() == pred_lab.reference_interval_raw.strip().lower())

    # Exact field match requires all 4 components
    exact_match = name_match and val_match and unit_match and ref_match

    return {
        "name_match": name_match,
        "val_match": val_match,
        "unit_match": unit_match,
        "ref_match": ref_match,
        "exact_match": exact_match
    }

def evaluate_med_field_match(gt_med, pred_med) -> Dict[str, bool]:
    """Evaluates strict field-level matches for prescription medications."""
    name_match = (
        gt_med.medication_name_normalized.lower() == pred_med.medication_name_normalized.lower() or
        gt_med.medication_name_raw.lower() == pred_med.medication_name_raw.lower()
    )

    # Strength match (e.g. "500 mg")
    strength_match = (gt_med.strength_raw.strip().lower() == pred_med.strength_raw.strip().lower())

    # Frequency match (e.g. "TID")
    freq_match = (gt_med.frequency_raw.strip().lower() == pred_med.frequency_raw.strip().lower())

    # Instructions match (CER < 0.15 on written instructions)
    inst_cer = compute_cer(gt_med.instructions_as_written.lower(), pred_med.instructions_as_written.lower())
    inst_match = (inst_cer <= 0.15)

    exact_match = name_match and strength_match and freq_match and inst_match

    return {
        "name_match": name_match,
        "strength_match": strength_match,
        "freq_match": freq_match,
        "inst_match": inst_match,
        "exact_match": exact_match
    }

def score_document(gt, pred) -> Dict[str, Any]:
    """Scores a single document prediction against its gold-standard reference."""
    if not pred.success:
        return {
            "document_id": gt.document_id,
            "category": gt.category.value,
            "success": False,
            "cer": 1.0,
            "wer": 1.0,
            "total_gt_fields": len(gt.lab_results) + len(gt.medications),
            "matched_fields": 0,
            "exact_match_acc": 0.0,
            "numerical_val_acc": 0.0,
            "unit_acc": 0.0,
            "ref_range_acc": 0.0,
            "med_name_acc": 0.0,
            "med_strength_acc": 0.0,
            "inst_acc": 0.0,
            "omissions": len(gt.lab_results) + len(gt.medications),
            "hallucinations": 0,
            "critical_errors": len(gt.lab_results) + len(gt.medications),
            "requires_manual_review": True,
            "latency_ms": pred.processing_time_ms
        }

    # Text error rates
    cer = compute_cer(gt.clinical_notes_raw, pred.raw_text) if gt.clinical_notes_raw else 0.0
    wer = compute_wer(gt.clinical_notes_raw, pred.raw_text) if gt.clinical_notes_raw else 0.0

    # 1. Match Lab Results
    matched_lab_indices = set()
    num_vals_correct = 0
    units_correct = 0
    ref_ranges_correct = 0
    exact_labs = 0
    critical_errors = 0

    for gt_l in gt.lab_results:
        found_match = False
        for j, pred_l in enumerate(pred.lab_results):
            if j in matched_lab_indices:
                continue
            res = evaluate_lab_field_match(gt_l, pred_l)
            if res["name_match"]:
                matched_lab_indices.add(j)
                found_match = True
                if res["val_match"]:
                    num_vals_correct += 1
                else:
                    critical_errors += 1
                if res["unit_match"]:
                    units_correct += 1
                else:
                    critical_errors += 1
                if res["ref_match"]:
                    ref_ranges_correct += 1
                if res["exact_match"]:
                    exact_labs += 1
                break
        if not found_match:
            critical_errors += 1 # Missing critical lab metric

    # 2. Match Medications
    matched_med_indices = set()
    med_names_correct = 0
    med_strengths_correct = 0
    inst_correct = 0
    exact_meds = 0

    for gt_m in gt.medications:
        found_match = False
        for j, pred_m in enumerate(pred.medications):
            if j in matched_med_indices:
                continue
            res = evaluate_med_field_match(gt_m, pred_m)
            if res["name_match"]:
                matched_med_indices.add(j)
                found_match = True
                med_names_correct += 1
                if res["strength_match"]:
                    med_strengths_correct += 1
                else:
                    critical_errors += 1
                if res["inst_match"]:
                    inst_correct += 1
                if res["exact_match"]:
                    exact_meds += 1
                break
        if not found_match:
            critical_errors += 1

    total_gt_labs = len(gt.lab_results)
    total_gt_meds = len(gt.medications)
    total_gt_fields = total_gt_labs + total_gt_meds

    # Omissions: GT fields with no matched prediction
    omissions = (total_gt_labs - len(matched_lab_indices)) + (total_gt_meds - len(matched_med_indices))

    # Hallucinations: Predictions not matched to any GT field
    hallucinations = (len(pred.lab_results) - len(matched_lab_indices)) + (len(pred.medications) - len(matched_med_indices))

    total_exact_matches = exact_labs + exact_meds
    medication_errors = total_gt_meds - exact_meds

    return {
        "document_id": gt.document_id,
        "category": gt.category.value,
        "success": True,
        "cer": round(cer, 4),
        "wer": round(wer, 4),
        "total_gt_fields": total_gt_fields,
        "total_gt_labs": total_gt_labs,
        "total_gt_meds": total_gt_meds,
        "matched_fields": total_exact_matches,
        "exact_labs": exact_labs,
        "exact_meds": exact_meds,
        "num_vals_correct": num_vals_correct,
        "units_correct": units_correct,
        "ref_ranges_correct": ref_ranges_correct,
        "med_names_correct": med_names_correct,
        "med_strengths_correct": med_strengths_correct,
        "inst_correct": inst_correct,
        "medication_errors": medication_errors,
        "exact_match_acc": round(total_exact_matches / total_gt_fields, 4) if total_gt_fields > 0 else 1.0,
        "numerical_val_acc": round(num_vals_correct / total_gt_labs, 4) if total_gt_labs > 0 else 1.0,
        "unit_acc": round(units_correct / total_gt_labs, 4) if total_gt_labs > 0 else 1.0,
        "ref_range_acc": round(ref_ranges_correct / total_gt_labs, 4) if total_gt_labs > 0 else 1.0,
        "med_name_acc": round(med_names_correct / total_gt_meds, 4) if total_gt_meds > 0 else 1.0,
        "med_strength_acc": round(med_strengths_correct / total_gt_meds, 4) if total_gt_meds > 0 else 1.0,
        "inst_acc": round(inst_correct / total_gt_meds, 4) if total_gt_meds > 0 else 1.0,
        "omissions": omissions,
        "hallucinations": hallucinations,
        "critical_errors": critical_errors,
        "requires_manual_review": pred.requires_manual_review,
        "latency_ms": pred.processing_time_ms,
        "peak_ram_mb": pred.peak_ram_mb,
        "peak_vram_mb": pred.peak_vram_mb
    }

