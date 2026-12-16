"""
MediVault AI — Phase 2D.2: Benchmark Evaluation Engine
Runs evaluation loops over designated dataset splits and computes per-category & aggregate metrics.
"""

import json
from pathlib import Path
from typing import Dict, Any, List

import sys
ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))

from configs.schema import DocumentGroundTruth
from evaluation.metrics import score_document

def run_evaluation_on_split(adapter, split_manifest_path: Path) -> Dict[str, Any]:
    """Evaluates an adapter across all documents defined in a split manifest."""
    with open(split_manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    doc_scores = []
    category_buckets: Dict[str, List[Dict[str, Any]]] = {}

    manifest_name = split_manifest_path.stem
    total_docs = len(manifest)

    for i, item in enumerate(manifest):
        doc_id = item["document_id"]
        cat = item["category"]
        pdf_path = ROOT_DIR / item["pdf_path"]
        ann_path = ROOT_DIR / item["annotation_path"]

        # Progress indicator
        if (i + 1) % 10 == 0 or (i + 1) == total_docs or i == 0:
            print(f"    [{adapter.ADAPTER_ID} | {manifest_name}] Progress: {i+1}/{total_docs} ({doc_id})", flush=True)

        # Load verified ground truth
        with open(ann_path, "r", encoding="utf-8") as af:
            gt_dict = json.load(af)
            gt = DocumentGroundTruth.model_validate(gt_dict)

        # Run model inference
        pred = adapter.extract(pdf_path, doc_id)

        # Score prediction
        score = score_document(gt, pred)
        doc_scores.append(score)

        if cat not in category_buckets:
            category_buckets[cat] = []
        category_buckets[cat].append(score)

    # Compute category-level aggregations
    category_summaries = {}
    for cat, scores in category_buckets.items():
        category_summaries[cat] = aggregate_scores(scores)

    # Compute overall aggregate
    overall_summary = aggregate_scores(doc_scores)

    return {
        "adapter_id": adapter.ADAPTER_ID,
        "adapter_version": adapter.VERSION,
        "split": split_manifest_path.stem,
        "total_documents": len(doc_scores),
        "overall": overall_summary,
        "per_category": category_summaries,
        "document_level_results": doc_scores
    }

def aggregate_scores(scores: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Computes mean metrics and clinical safety aggregates across a set of document scores."""
    n = len(scores)
    if n == 0:
        return {}

    successful = [s for s in scores if s["success"]]
    n_succ = len(successful)

    total_gt_fields = sum(s["total_gt_fields"] for s in scores)
    total_matched_fields = sum(s["matched_fields"] for s in scores)
    total_omissions = sum(s["omissions"] for s in scores)
    total_hallucinations = sum(s["hallucinations"] for s in scores)
    total_critical_errors = sum(s["critical_errors"] for s in scores)
    total_medication_errors = sum(s.get("medication_errors", 0) for s in scores)

    # Auto-acceptance analysis
    auto_accepted_docs = [s for s in scores if not s["requires_manual_review"]]
    auto_accepted_gt_fields = sum(s["total_gt_fields"] for s in auto_accepted_docs)
    correctly_auto_accepted_fields = sum(s["matched_fields"] for s in auto_accepted_docs)
    incorrectly_auto_accepted_fields = auto_accepted_gt_fields - correctly_auto_accepted_fields

    doc_auto_coverage = len(auto_accepted_docs) / n
    field_auto_coverage = (auto_accepted_gt_fields / total_gt_fields) if total_gt_fields > 0 else 0.0
    auto_exact_acc = (
        round(correctly_auto_accepted_fields / auto_accepted_gt_fields, 4)
        if auto_accepted_gt_fields > 0 else 0.0
    )

    avg_cer = sum(s["cer"] for s in scores) / n
    avg_wer = sum(s["wer"] for s in scores) / n
    avg_exact_acc = (total_matched_fields / total_gt_fields) if total_gt_fields > 0 else 0.0
    avg_num_val_acc = (sum(s["numerical_val_acc"] for s in scores) / n)
    avg_unit_acc = (sum(s["unit_acc"] for s in scores) / n)
    avg_ref_acc = (sum(s["ref_range_acc"] for s in scores) / n)
    avg_med_name_acc = (sum(s["med_name_acc"] for s in scores) / n)
    avg_med_str_acc = (sum(s["med_strength_acc"] for s in scores) / n)
    avg_inst_acc = (sum(s["inst_acc"] for s in scores) / n)

    avg_latency = sum(s["latency_ms"] for s in scores) / n
    peak_ram = max((s.get("peak_ram_mb", 0.0) for s in scores), default=0.0)
    peak_vram = max((s.get("peak_vram_mb", 0.0) for s in scores), default=0.0)

    manual_review_rate = sum(1 for s in scores if s["requires_manual_review"]) / n

    return {
        "document_count": n,
        "success_rate": round(n_succ / n, 4),
        "cer": round(avg_cer, 4),
        "wer": round(avg_wer, 4),
        "total_gt_fields": total_gt_fields,
        "total_matched_fields": total_matched_fields,
        "field_exact_match_acc": round(avg_exact_acc, 4),
        "correctly_auto_accepted_fields": correctly_auto_accepted_fields,
        "incorrectly_auto_accepted_fields": incorrectly_auto_accepted_fields,
        "auto_accepted_gt_fields": auto_accepted_gt_fields,
        "numerical_val_acc": round(avg_num_val_acc, 4),
        "unit_acc": round(avg_unit_acc, 4),
        "ref_range_acc": round(avg_ref_acc, 4),
        "med_name_acc": round(avg_med_name_acc, 4),
        "med_strength_acc": round(avg_med_str_acc, 4),
        "instruction_acc": round(avg_inst_acc, 4),
        "medication_errors_total": total_medication_errors,
        "omissions_total": total_omissions,
        "omission_rate": round(total_omissions / total_gt_fields, 4) if total_gt_fields > 0 else 0.0,
        "hallucinations_total": total_hallucinations,
        "hallucination_rate": round(total_hallucinations / max(total_gt_fields, 1), 4),
        "critical_field_errors_count": total_critical_errors,
        "manual_review_requirement_rate": round(manual_review_rate, 4),
        "auto_acceptance_coverage": round(doc_auto_coverage, 4),
        "field_auto_coverage": round(field_auto_coverage, 4),
        "auto_accepted_exact_match_acc": auto_exact_acc,
        "avg_latency_ms": round(avg_latency, 2),
        "peak_ram_mb": round(peak_ram, 1),
        "peak_vram_mb": round(peak_vram, 1)
    }

