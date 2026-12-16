#!/usr/bin/env python3
"""
MediVault AI — Phase 2D.2: Unified Research Benchmarking Runner
Executes evaluation loops on:
  1. Calibration / Dev Split (40 documents)
  2. Untouched Final Test Set (80 documents)
Generates comprehensive JSON and CSV comparative reports in results/.
"""

import sys
import json
import csv
from pathlib import Path
from tabulate import tabulate

CURRENT_DIR = Path(__file__).resolve().parent
ROOT_DIR = CURRENT_DIR.parent
sys.path.insert(0, str(ROOT_DIR))

from adapters.native_pdf import NativePdfAdapter
from adapters.baseline_ocr import BaselineOcrAdapter
from adapters.hybrid_pipeline import HybridPipelineAdapter
from evaluation.evaluate import run_evaluation_on_split

def export_summary_csv(comparison_data: list, output_csv_path: Path):
    """Exports model comparison table to standard CSV."""
    headers = [
        "Model Candidate",
        "Split",
        "Execution Status",
        "Total Docs",
        "Total GT Fields",
        "Matched Fields",
        "Exact Match Acc",
        "Correctly Auto-Accepted",
        "Incorrectly Auto-Accepted",
        "Auto-Accepted GT Fields",
        "Auto-Accepted Acc",
        "Field Auto Coverage",
        "Doc Auto Coverage",
        "Missing Fields (Omissions)",
        "Hallucinated Fields",
        "Medication Errors",
        "Critical Field Errors",
        "Manual Review Rate",
        "Avg Latency (ms)",
        "Peak RAM (MB)",
        "Peak VRAM (MB)"
    ]

    with open(output_csv_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(headers)
        for row in comparison_data:
            if row.get("status") == "NOT TESTED":
                writer.writerow([
                    row["adapter"],
                    row["split"],
                    row.get("reason", "NOT TESTED"),
                    row["total_docs"],
                    "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A"
                ])
            else:
                writer.writerow([
                    row["adapter"],
                    row["split"],
                    "EXECUTED",
                    row["total_docs"],
                    row.get("total_gt_fields", 0),
                    row.get("total_matched_fields", 0),
                    f"{row['exact_match_acc']*100:.2f}% ({row.get('total_matched_fields', 0)}/{row.get('total_gt_fields', 0)})",
                    row.get("correctly_auto_accepted_fields", 0),
                    row.get("incorrectly_auto_accepted_fields", 0),
                    row.get("auto_accepted_gt_fields", 0),
                    f"{row['auto_accepted_acc']*100:.2f}% ({row.get('correctly_auto_accepted_fields', 0)}/{row.get('auto_accepted_gt_fields', 0)})" if row.get("auto_accepted_gt_fields", 0) > 0 else "0.00% (0/0)",
                    f"{row.get('field_auto_coverage', 0.0)*100:.2f}%",
                    f"{row.get('auto_coverage', 0.0)*100:.2f}%",
                    row.get("omissions", 0),
                    row.get("hallucinations", 0),
                    row.get("medication_errors", 0),
                    row["critical_errors"],
                    f"{row['manual_review_rate']*100:.2f}%",
                    f"{row['latency_ms']:.1f}",
                    f"{row['peak_ram_mb']:.1f}",
                    f"{row['peak_vram_mb']:.1f}"
                ])

def export_category_csv(category_data: list, output_csv_path: Path):
    """Exports per-category breakdown table to CSV."""
    headers = [
        "Model Candidate",
        "Document Category",
        "Doc Count",
        "Total GT Fields",
        "Matched Fields",
        "Exact Match Acc",
        "Correctly Auto-Accepted",
        "Incorrectly Auto-Accepted",
        "Auto-Accepted GT Fields",
        "Auto-Accepted Acc",
        "Field Auto Coverage",
        "Doc Auto Coverage",
        "Missing Fields (Omissions)",
        "Hallucinated Fields",
        "Medication Errors",
        "Critical Errors",
        "Avg Latency (ms)",
        "Peak RAM (MB)"
    ]

    with open(output_csv_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(headers)
        for row in category_data:
            if row.get("status") == "NOT TESTED":
                writer.writerow([
                    row["adapter"],
                    row["category"],
                    row["doc_count"],
                    "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A", "N/A"
                ])
            else:
                writer.writerow([
                    row["adapter"],
                    row["category"],
                    row["doc_count"],
                    row.get("total_gt_fields", 0),
                    row.get("total_matched_fields", 0),
                    f"{row['exact_match_acc']*100:.2f}% ({row.get('total_matched_fields', 0)}/{row.get('total_gt_fields', 0)})",
                    row.get("correctly_auto_accepted_fields", 0),
                    row.get("incorrectly_auto_accepted_fields", 0),
                    row.get("auto_accepted_gt_fields", 0),
                    f"{row['auto_accepted_acc']*100:.2f}% ({row.get('correctly_auto_accepted_fields', 0)}/{row.get('auto_accepted_gt_fields', 0)})" if row.get("auto_accepted_gt_fields", 0) > 0 else "0.00% (0/0)",
                    f"{row.get('field_auto_coverage', 0.0)*100:.2f}%",
                    f"{row.get('auto_coverage', 0.0)*100:.2f}%",
                    row.get("omissions", 0),
                    row.get("hallucinations", 0),
                    row.get("medication_errors", 0),
                    row["critical_errors"],
                    f"{row['latency_ms']:.1f}",
                    f"{row.get('peak_ram_mb', 0.0):.1f}"
                ])

def main():
    dev_split_path = ROOT_DIR / "datasets" / "splits" / "dev.json"
    test_split_path = ROOT_DIR / "datasets" / "splits" / "test.json"
    results_dir = ROOT_DIR / "results"
    results_dir.mkdir(parents=True, exist_ok=True)

    native_adapter = NativePdfAdapter()
    ocr_adapter = BaselineOcrAdapter()
    hybrid_adapter = HybridPipelineAdapter(ocr_engine=ocr_adapter)

    # Tested candidates
    active_candidates = [
        native_adapter,
        ocr_adapter,
        hybrid_adapter
    ]

    all_dev_results = {}
    all_test_results = {}
    comparison_rows = []
    category_rows = []

    print("\n" + "="*80, flush=True)
    print("MEDIVAULT AI — PHASE 2D.2 COMPREHENSIVE DOCUMENT AI BENCHMARK EXECUTION", flush=True)
    print("="*80, flush=True)

    # 1. Run Calibration / Dev Split (40 docs)
    print("\n--- PHASE A: CALIBRATION / DEV EVALUATION (40 DOCUMENTS) ---", flush=True)
    for cand in active_candidates:
        print(f"\nEvaluating: {cand.ADAPTER_ID} v{cand.VERSION} on dev split...", flush=True)
        res = run_evaluation_on_split(cand, dev_split_path)
        all_dev_results[cand.ADAPTER_ID] = res
        ov = res["overall"]
        comparison_rows.append({
            "adapter": cand.ADAPTER_ID,
            "split": "dev",
            "status": "EXECUTED",
            "total_docs": res["total_documents"],
            "total_gt_fields": ov.get("total_gt_fields", 0),
            "total_matched_fields": ov.get("total_matched_fields", 0),
            "success_rate": ov.get("success_rate", 0.0),
            "exact_match_acc": ov.get("field_exact_match_acc", 0.0),
            "correctly_auto_accepted_fields": ov.get("correctly_auto_accepted_fields", 0),
            "incorrectly_auto_accepted_fields": ov.get("incorrectly_auto_accepted_fields", 0),
            "auto_accepted_gt_fields": ov.get("auto_accepted_gt_fields", 0),
            "auto_accepted_acc": ov.get("auto_accepted_exact_match_acc", 0.0),
            "auto_coverage": ov.get("auto_acceptance_coverage", 0.0),
            "field_auto_coverage": ov.get("field_auto_coverage", 0.0),
            "num_val_acc": ov.get("numerical_val_acc", 0.0),
            "unit_acc": ov.get("unit_acc", 0.0),
            "omissions": ov.get("omissions_total", 0),
            "hallucinations": ov.get("hallucinations_total", 0),
            "medication_errors": ov.get("medication_errors_total", 0),
            "critical_errors": ov.get("critical_field_errors_count", 0),
            "manual_review_rate": ov.get("manual_review_requirement_rate", 0.0),
            "latency_ms": ov.get("avg_latency_ms", 0.0),
            "peak_ram_mb": ov.get("peak_ram_mb", 0.0),
            "peak_vram_mb": ov.get("peak_vram_mb", 0.0)
        })

    # Record Untested Candidates on Dev
    for blocked_id, blocked_reason in [
        ("Candidate_B_PaddleOCR_VL_1_6", "NOT TESTED (Hardware Blocked: requires >= 8 GB VRAM; host has 4.0 GB)"),
        ("Candidate_C_Qwen_VL_7B", "NOT TESTED (Hardware Blocked: requires >= 6.5 GB VRAM; host has 4.0 GB)")
    ]:
        all_dev_results[blocked_id] = {"status": "NOT TESTED", "reason": blocked_reason}
        comparison_rows.append({
            "adapter": blocked_id,
            "split": "dev",
            "status": "NOT TESTED",
            "reason": blocked_reason,
            "total_docs": 40
        })

    # 2. Run Untouched Final Test Set (80 docs)
    print("\n--- PHASE B: UNTOUCHED FINAL TEST SET EVALUATION (80 DOCUMENTS) ---", flush=True)
    for cand in active_candidates:
        print(f"\nEvaluating: {cand.ADAPTER_ID} v{cand.VERSION} on untouched final test split...", flush=True)
        res = run_evaluation_on_split(cand, test_split_path)
        all_test_results[cand.ADAPTER_ID] = res
        ov = res["overall"]
        comparison_rows.append({
            "adapter": cand.ADAPTER_ID,
            "split": "test",
            "status": "EXECUTED",
            "total_docs": res["total_documents"],
            "total_gt_fields": ov.get("total_gt_fields", 0),
            "total_matched_fields": ov.get("total_matched_fields", 0),
            "success_rate": ov.get("success_rate", 0.0),
            "exact_match_acc": ov.get("field_exact_match_acc", 0.0),
            "correctly_auto_accepted_fields": ov.get("correctly_auto_accepted_fields", 0),
            "incorrectly_auto_accepted_fields": ov.get("incorrectly_auto_accepted_fields", 0),
            "auto_accepted_gt_fields": ov.get("auto_accepted_gt_fields", 0),
            "auto_accepted_acc": ov.get("auto_accepted_exact_match_acc", 0.0),
            "auto_coverage": ov.get("auto_acceptance_coverage", 0.0),
            "field_auto_coverage": ov.get("field_auto_coverage", 0.0),
            "num_val_acc": ov.get("numerical_val_acc", 0.0),
            "unit_acc": ov.get("unit_acc", 0.0),
            "omissions": ov.get("omissions_total", 0),
            "hallucinations": ov.get("hallucinations_total", 0),
            "medication_errors": ov.get("medication_errors_total", 0),
            "critical_errors": ov.get("critical_field_errors_count", 0),
            "manual_review_rate": ov.get("manual_review_requirement_rate", 0.0),
            "latency_ms": ov.get("avg_latency_ms", 0.0),
            "peak_ram_mb": ov.get("peak_ram_mb", 0.0),
            "peak_vram_mb": ov.get("peak_vram_mb", 0.0)
        })

        for cat_name, cat_res in res["per_category"].items():
            category_rows.append({
                "adapter": cand.ADAPTER_ID,
                "category": cat_name,
                "status": "EXECUTED",
                "doc_count": cat_res["document_count"],
                "total_gt_fields": cat_res.get("total_gt_fields", 0),
                "total_matched_fields": cat_res.get("total_matched_fields", 0),
                "success_rate": cat_res["success_rate"],
                "exact_match_acc": cat_res["field_exact_match_acc"],
                "correctly_auto_accepted_fields": cat_res.get("correctly_auto_accepted_fields", 0),
                "incorrectly_auto_accepted_fields": cat_res.get("incorrectly_auto_accepted_fields", 0),
                "auto_accepted_gt_fields": cat_res.get("auto_accepted_gt_fields", 0),
                "auto_accepted_acc": cat_res["auto_accepted_exact_match_acc"],
                "auto_coverage": cat_res["auto_acceptance_coverage"],
                "field_auto_coverage": cat_res.get("field_auto_coverage", 0.0),
                "omissions": cat_res.get("omissions_total", 0),
                "hallucinations": cat_res.get("hallucinations_total", 0),
                "medication_errors": cat_res.get("medication_errors_total", 0),
                "critical_errors": cat_res["critical_field_errors_count"],
                "latency_ms": cat_res["avg_latency_ms"],
                "peak_ram_mb": cat_res.get("peak_ram_mb", 0.0)
            })

    # Record Untested Candidates on Test
    for blocked_id, blocked_reason in [
        ("Candidate_B_PaddleOCR_VL_1_6", "NOT TESTED (Hardware Blocked: requires >= 8 GB VRAM; host has 4.0 GB)"),
        ("Candidate_C_Qwen_VL_7B", "NOT TESTED (Hardware Blocked: requires >= 6.5 GB VRAM; host has 4.0 GB)")
    ]:
        all_test_results[blocked_id] = {"status": "NOT TESTED", "reason": blocked_reason}
        comparison_rows.append({
            "adapter": blocked_id,
            "split": "test",
            "status": "NOT TESTED",
            "reason": blocked_reason,
            "total_docs": 80
        })

    # Save detailed JSON outputs
    dev_out = results_dir / "benchmark_results_dev.json"
    with open(dev_out, "w", encoding="utf-8") as f:
        json.dump(all_dev_results, f, indent=2)

    test_out = results_dir / "benchmark_results_test.json"
    with open(test_out, "w", encoding="utf-8") as f:
        json.dump(all_test_results, f, indent=2)

    # Export CSV tables
    csv_comp = results_dir / "benchmark_comparison.csv"
    export_summary_csv(comparison_rows, csv_comp)

    csv_cat = results_dir / "per_category_comparison.csv"
    export_category_csv(category_rows, csv_cat)

    print("\n" + "="*80)
    print("FINAL BENCHMARK COMPARISON TABLE (UNTOUCHED TEST SET — 80 DOCUMENTS)")
    print("="*80)

    test_table_data = []
    for r in comparison_rows:
        if r["split"] == "test":
            if r.get("status") == "NOT TESTED":
                test_table_data.append([
                    r["adapter"],
                    "NOT TESTED",
                    "N/A",
                    "N/A",
                    "N/A",
                    "N/A",
                    "N/A",
                    "N/A",
                    "N/A",
                    r.get("reason", "")
                ])
            else:
                test_table_data.append([
                    r["adapter"],
                    f"{r['success_rate']*100:.1f}%",
                    f"{r['exact_match_acc']*100:.2f}% ({r.get('total_matched_fields',0)}/{r.get('total_gt_fields',0)})",
                    f"{r['auto_accepted_acc']*100:.2f}% ({r.get('correctly_auto_accepted_fields',0)}/{r.get('auto_accepted_gt_fields',0)})" if r.get('auto_accepted_gt_fields',0) > 0 else "N/A",
                    f"{r['field_auto_coverage']*100:.2f}% ({r.get('auto_accepted_gt_fields',0)}/{r.get('total_gt_fields',0)})",
                    f"{r.get('omissions',0)}",
                    f"{r.get('medication_errors',0)}",
                    f"{r['critical_errors']}",
                    f"{r['latency_ms']:.1f} ms",
                    f"{r['peak_ram_mb']:.0f} MB"
                ])

    headers = [
        "Candidate Adapter", "Success", "Total Exact Acc", "Auto-Accepted Acc", "Field Auto-Cov", "Missing", "Med Errs", "Crit Errs", "Latency", "Peak RAM"
    ]
    print(tabulate(test_table_data, headers=headers, tablefmt="github"))

    print("\n[Benchmark Complete] All results saved to:")
    print(f"  - {dev_out}")
    print(f"  - {test_out}")
    print(f"  - {csv_comp}")
    print(f"  - {csv_cat}")

if __name__ == "__main__":
    main()
