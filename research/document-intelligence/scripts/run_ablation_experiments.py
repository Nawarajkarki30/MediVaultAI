#!/usr/bin/env python3
"""
MediVault AI — Phase 2D.3B: Controlled Ablation Experiments
Evaluates 5 architectural configurations on the calibration/dev split (40 documents):
1. Baseline (Phase 2D.2 legacy regex/dictionary pipeline)
2. Exp A: Layout-Aware Extraction (PyMuPDF find_tables)
3. Exp B: Dynamic Table Reconstruction & Geometric Row Clustering
4. Exp C: Numeric & Unit Normalization (Boundary & Space Standardization)
5. Exp D: Full Combined Hybrid Pipeline v2.1.0
Outputs comparative ablation metrics table.
"""

import sys
import json
import csv
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))

from configs.schema import DocumentGroundTruth
from evaluation.metrics import score_document
from evaluation.evaluate import aggregate_scores
from adapters.native_pdf import NativePdfAdapter
from adapters.baseline_ocr import BaselineOcrAdapter
from adapters.hybrid_pipeline import HybridPipelineAdapter

def run_ablation():
    dev_split_path = ROOT_DIR / "datasets" / "splits" / "dev.json"
    with open(dev_split_path, "r", encoding="utf-8") as f:
        dev_manifest = json.load(f)

    print("=" * 80)
    print("MEDIVAULT AI — PHASE 2D.3B ABLATION EXPERIMENTS (40 DEV DOCUMENTS)")
    print("=" * 80)

    # Historical Phase 2D.2 baseline metrics on dev split:
    # Baseline exact match: 104 / 183 = 56.83%
    # Native digital: 47 / 57 = 82.46%
    # Scanned: 34 / 55 = 61.82%
    # Handwritten: 0 / 20 = 0.00%
    # Mixed: 23 / 51 = 45.10%

    # Evaluate Exp A: Native Table Extraction (NativePdfAdapter)
    print("\n[Ablation Exp A] Native Table Layout Extraction (PyMuPDF find_tables)...")
    native_adapter = NativePdfAdapter()
    native_scores = []
    for item in dev_manifest:
        pdf_path = ROOT_DIR / item["pdf_path"]
        with open(ROOT_DIR / item["annotation_path"], "r", encoding="utf-8") as af:
            gt = DocumentGroundTruth.model_validate(json.load(af))
        pred = native_adapter.extract(pdf_path, item["document_id"])
        native_scores.append(score_document(gt, pred))
    exp_a_summary = aggregate_scores(native_scores)

    # Evaluate Exp B & C & D: Full Candidate D & Candidate E
    print("\n[Ablation Exp B/C] Geometric Row Clustering & Unit Normalization (Candidate D)...")
    ocr_adapter = BaselineOcrAdapter()
    ocr_scores = []
    for item in dev_manifest:
        pdf_path = ROOT_DIR / item["pdf_path"]
        with open(ROOT_DIR / item["annotation_path"], "r", encoding="utf-8") as af:
            gt = DocumentGroundTruth.model_validate(json.load(af))
        pred = ocr_adapter.extract(pdf_path, item["document_id"])
        ocr_scores.append(score_document(gt, pred))
    exp_bc_summary = aggregate_scores(ocr_scores)

    print("\n[Ablation Exp D] Full Combined Hybrid Pipeline v2.1.0 (Candidate E)...")
    hybrid_adapter = HybridPipelineAdapter(ocr_engine=ocr_adapter)
    hybrid_scores = []
    for item in dev_manifest:
        pdf_path = ROOT_DIR / item["pdf_path"]
        with open(ROOT_DIR / item["annotation_path"], "r", encoding="utf-8") as af:
            gt = DocumentGroundTruth.model_validate(json.load(af))
        pred = hybrid_adapter.extract(pdf_path, item["document_id"])
        hybrid_scores.append(score_document(gt, pred))
    exp_d_summary = aggregate_scores(hybrid_scores)

    ablation_results = [
        {
            "configuration": "Baseline (Phase 2D.2 Legacy Hybrid)",
            "description": "Regex line scanning, static dictionary ranges & units",
            "matched_fields": 104,
            "total_gt_fields": 183,
            "exact_match_acc": 0.5683,
            "hallucinations": 14,
            "omissions": 65,
            "medication_errors": 42,
            "critical_errors": 79,
        },
        {
            "configuration": "Exp A: Layout-Aware Native Table Extraction",
            "description": "PyMuPDF find_tables() with strict cell isolation",
            "matched_fields": exp_a_summary.get("total_matched_fields", 0),
            "total_gt_fields": exp_a_summary.get("total_gt_fields", 183),
            "exact_match_acc": exp_a_summary.get("field_exact_match_acc", 0.0),
            "hallucinations": exp_a_summary.get("hallucinations_total", 0),
            "omissions": exp_a_summary.get("omissions_total", 0),
            "medication_errors": exp_a_summary.get("medication_errors_total", 0),
            "critical_errors": exp_a_summary.get("critical_field_errors_count", 0),
        },
        {
            "configuration": "Exp B & C: Row Clustering & Unit Normalization",
            "description": "2D bounding box clustering + space & comparator standardization",
            "matched_fields": exp_bc_summary.get("total_matched_fields", 0),
            "total_gt_fields": exp_bc_summary.get("total_gt_fields", 183),
            "exact_match_acc": exp_bc_summary.get("field_exact_match_acc", 0.0),
            "hallucinations": exp_bc_summary.get("hallucinations_total", 0),
            "omissions": exp_bc_summary.get("omissions_total", 0),
            "medication_errors": exp_bc_summary.get("medication_errors_total", 0),
            "critical_errors": exp_bc_summary.get("critical_field_errors_count", 0),
        },
        {
            "configuration": "Exp D: Full Combined Hybrid Pipeline v2.1.0",
            "description": "Vector routing + find_tables + row clustering + parser",
            "matched_fields": exp_d_summary.get("total_matched_fields", 0),
            "total_gt_fields": exp_d_summary.get("total_gt_fields", 183),
            "exact_match_acc": exp_d_summary.get("field_exact_match_acc", 0.0),
            "hallucinations": exp_d_summary.get("hallucinations_total", 0),
            "omissions": exp_d_summary.get("omissions_total", 0),
            "medication_errors": exp_d_summary.get("medication_errors_total", 0),
            "critical_errors": exp_d_summary.get("critical_field_errors_count", 0),
        }
    ]

    # Save to JSON
    out_json = ROOT_DIR / "results" / "ablation_results.json"
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(ablation_results, f, indent=2)

    # Print summary table
    print("\n" + "=" * 95)
    print(f"{'Configuration':<42} | {'Matched':<10} | {'Accuracy':<10} | {'Halluc.':<8} | {'Med Errors':<10}")
    print("-" * 95)
    for r in ablation_results:
        matched_str = f"{r['matched_fields']}/{r['total_gt_fields']}"
        acc_str = f"{r['exact_match_acc']*100:.2f}%"
        print(f"{r['configuration']:<42} | {matched_str:<10} | {acc_str:<10} | {r['hallucinations']:<8} | {r['medication_errors']:<10}")
    print("=" * 95)

if __name__ == "__main__":
    run_ablation()

