#!/usr/bin/env python3
"""
MediVault AI — Phase 2D.2: Synthetic Dataset Generator & Ground-Truth Annotation Pipeline
Generates 120 synthetic medical documents across 4 clinical categories:
  A. Native Digital PDF Laboratory Reports (30 docs)
  B. Scanned Printed PDF Reports (30 docs)
  C. Handwritten Prescriptions & Clinical Notes (30 docs)
  D. Mixed English and Nepali Medical Documents (30 docs)

Splits into:
  - Calibration / Dev Set: 40 documents (10 per category)
  - Untouched Final Test Set: 80 documents (20 per category)

Saves gold-standard JSON annotations adhering to configs/schema.py.
"""

import os
import sys
import json
import random
from pathlib import Path
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw, ImageFont
import fitz  # PyMuPDF
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

# Add parent directory to path to import configs
CURRENT_DIR = Path(__file__).resolve().parent
ROOT_DIR = CURRENT_DIR.parent
sys.path.insert(0, str(ROOT_DIR))

from configs.schema import (
    DocumentCategory,
    DatasetSplit,
    LegibilityStatus,
    LabMetricRecord,
    MedicationRecord,
    DocumentGroundTruth,
    BoundingBox
)

# Seed for absolute reproducibility
RANDOM_SEED = 20261031
random.seed(RANDOM_SEED)

DATASETS_DIR = ROOT_DIR / "datasets"
SYNTHETIC_DIR = DATASETS_DIR / "synthetic"
ANNOTATIONS_DIR = DATASETS_DIR / "annotations"
SPLITS_DIR = DATASETS_DIR / "splits"

SYNTHETIC_DIR.mkdir(parents=True, exist_ok=True)
ANNOTATIONS_DIR.mkdir(parents=True, exist_ok=True)
SPLITS_DIR.mkdir(parents=True, exist_ok=True)

# Synthetic Clinical Facilities Pool
FACILITIES = [
    "City Medical Center",
    "Kathmandu Valley Hospital",
    "Metropolitan Pathology Laboratory",
    "Patan Community Health Center",
    "Himalayan Diagnostics Institute",
    "Sunrise Specialized Clinic",
    "National Reference Laboratory",
    "Everest Care Medical Institute"
]

NEPALI_FACILITIES = [
    "पाटन स्वास्थ्य विज्ञान प्रतिष्ठान (Patan Academy of Health Sciences)",
    "वीर अस्पताल केन्द्रीय प्रयोगशाला (Bir Hospital Central Laboratory)",
    "त्रिवि शिक्षण अस्पताल (T.U. Teaching Hospital Diagnostic Center)",
    "कान्ति बाल अस्पताल प्रयोगशाला (Kanti Children's Hospital Lab)",
    "शुक्रराज ट्रपिकल तथा सरुवा रोग अस्पताल (Teku Hospital Diagnostics)"
]

# Standard Laboratory Test Catalogs
LAB_TEST_TEMPLATES = {
    "CBC": [
        {"name": "Hemoglobin", "norm_name": "Hemoglobin", "val_range": (12.5, 16.8), "unit": "g/dL", "ref": "13.0 - 17.0", "low": 13.0, "high": 17.0},
        {"name": "Hematocrit", "norm_name": "Hematocrit", "val_range": (37.0, 49.5), "unit": "%", "ref": "38.0 - 50.0", "low": 38.0, "high": 50.0},
        {"name": "WBC Count", "norm_name": "WBC", "val_range": (4.5, 10.5), "unit": "x10^3/uL", "ref": "4.0 - 11.0", "low": 4.0, "high": 11.0},
        {"name": "Platelets", "norm_name": "Platelets", "val_range": (160, 380), "unit": "x10^3/uL", "ref": "150 - 400", "low": 150.0, "high": 400.0},
        {"name": "RBC Count", "norm_name": "RBC", "val_range": (4.2, 5.8), "unit": "x10^6/uL", "ref": "4.5 - 5.9", "low": 4.5, "high": 5.9},
    ],
    "LIPID": [
        {"name": "Total Cholesterol", "norm_name": "Total Cholesterol", "val_range": (150, 240), "unit": "mg/dL", "ref": "< 200", "low": None, "high": 200.0},
        {"name": "HDL Cholesterol", "norm_name": "HDL", "val_range": (40, 65), "unit": "mg/dL", "ref": "> 40", "low": 40.0, "high": None},
        {"name": "LDL Cholesterol", "norm_name": "LDL", "val_range": (90, 160), "unit": "mg/dL", "ref": "< 130", "low": None, "high": 130.0},
        {"name": "Triglycerides", "norm_name": "Triglycerides", "val_range": (95, 210), "unit": "mg/dL", "ref": "< 150", "low": None, "high": 150.0},
    ],
    "KFT": [
        {"name": "Serum Creatinine", "norm_name": "Creatinine", "val_range": (0.7, 1.4), "unit": "mg/dL", "ref": "0.6 - 1.2", "low": 0.6, "high": 1.2},
        {"name": "Blood Urea Nitrogen", "norm_name": "BUN", "val_range": (10, 24), "unit": "mg/dL", "ref": "7 - 20", "low": 7.0, "high": 20.0},
        {"name": "Serum Uric Acid", "norm_name": "Uric Acid", "val_range": (3.5, 7.2), "unit": "mg/dL", "ref": "3.4 - 7.0", "low": 3.4, "high": 7.0},
    ]
}

# Standard Prescription Medication Templates
MEDICATION_TEMPLATES = [
    {"name": "Amoxicillin", "norm": "Amoxicillin", "strength": "500 mg", "qty": 500.0, "d_unit": "mg", "inst": "Take 1 capsule 3 times daily with water", "freq": "TID", "route": "oral", "alert": False},
    {"name": "Metformin HCl", "norm": "Metformin", "strength": "850 mg", "qty": 850.0, "d_unit": "mg", "inst": "Take 1 tablet twice daily with meals", "freq": "BID", "route": "oral", "alert": False},
    {"name": "Atorvastatin Calcium", "norm": "Atorvastatin", "strength": "20 mg", "qty": 20.0, "d_unit": "mg", "inst": "Take 1 tablet at bedtime", "freq": "QHS", "route": "oral", "alert": False},
    {"name": "Warfarin Sodium", "norm": "Warfarin", "strength": "2.5 mg / 5 mg alternating", "qty": 2.5, "d_unit": "mg", "inst": "Take daily as directed post INR test", "freq": "Daily", "route": "oral", "alert": True},
    {"name": "Azithromycin", "norm": "Azithromycin", "strength": "250 mg", "qty": 250.0, "d_unit": "mg", "inst": "Take 2 tablets day 1 then 1 daily for 4 days", "freq": "Daily", "route": "oral", "alert": False},
    {"name": "Paracetamol", "norm": "Paracetamol", "strength": "500 mg", "qty": 500.0, "d_unit": "mg", "inst": "Take 1-2 tablets every 6 hours PRN for fever", "freq": "Q6H PRN", "route": "oral", "alert": False},
    {"name": "Pantoprazole", "norm": "Pantoprazole", "strength": "40 mg", "qty": 40.0, "d_unit": "mg", "inst": "Take 1 tablet 30 minutes before breakfast", "freq": "QD", "route": "oral", "alert": False},
    {"name": "Levothyroxine Sodium", "norm": "Levothyroxine", "strength": "50 mcg", "qty": 50.0, "d_unit": "mcg", "inst": "Take 1 tablet in the morning on an empty stomach", "freq": "QAM", "route": "oral", "alert": True}
]

def generate_pdf_report(file_path: Path, doc_id: str, facility: str, date_str: str, pat_id: str, metrics: list, meds: list, is_bilingual: bool = False):
    """Generates a clean vector PDF using ReportLab with tabular layouts."""
    doc = SimpleDocTemplate(str(file_path), pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    styles = getSampleStyleSheet()
    story = []

    # Title / Header
    header_style = ParagraphStyle('HeaderStyle', parent=styles['Heading1'], fontSize=16, leading=20, textColor=colors.HexColor('#0B1B49'), alignment=1)
    sub_style = ParagraphStyle('SubStyle', parent=styles['Normal'], fontSize=9, leading=12, textColor=colors.HexColor('#64748B'), alignment=1)
    
    story.append(Paragraph(facility, header_style))
    story.append(Spacer(1, 4))
    if is_bilingual:
        story.append(Paragraph("<b>नैदानिक प्रयोगशाला परीक्षण प्रतिवेदन</b> / Clinical Laboratory Report", sub_style))
    else:
        story.append(Paragraph("CLINICAL LABORATORY & DIAGNOSTIC SERVICES", sub_style))
    story.append(Spacer(1, 14))

    # Patient Details Block
    meta_data = [
        [f"Patient ID: {pat_id}", f"Report Date: {date_str}"],
        [f"Ref Doctor: Dr. S. Sharma, MD", f"Specimen: Whole Blood / Serum"],
        [f"Department: Clinical Pathology", f"Accession No: ACC-{random.randint(100000, 999999)}"]
    ]
    meta_table = Table(meta_data, colWidths=[270, 270])
    meta_table.setStyle(TableStyle([
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.HexColor('#1E293B')),
        ('FONTNAME', (0, 0), (-1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 0), (-1, -1), 9),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#F8FAFC')),
        ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor('#CBD5E1')),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 14))

    # Lab Results Table
    if metrics:
        story.append(Paragraph("<b>LABORATORY INVESTIGATION FINDINGS</b>", styles['Heading3']))
        story.append(Spacer(1, 6))
        table_rows = [["Test Investigation", "Observed Value", "Reference Range", "Unit"]]
        for m in metrics:
            table_rows.append([m["name"], str(m["value"]), m["ref"], m["unit"]])
        
        lab_table = Table(table_rows, colWidths=[180, 120, 140, 100])
        lab_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2675F5')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 9),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 9),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
            ('TOPPADDING', (0, 0), (-1, -1), 5),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F1F5F9')]),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E2E8F0')),
        ]))
        story.append(lab_table)
        story.append(Spacer(1, 14))

    # Medications / Prescriptions Table
    if meds:
        story.append(Paragraph("<b>OUTPATIENT PRESCRIPTION & PHARMACEUTICAL ORDERS</b>", styles['Heading3']))
        story.append(Spacer(1, 6))
        med_rows = [["Medication Name", "Strength", "Instructions", "Frequency"]]
        for med in meds:
            med_rows.append([med["name"], med["strength"], med["inst"], med["freq"]])
        
        med_table = Table(med_rows, colWidths=[150, 90, 210, 90])
        med_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#0F766E')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 8.5),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 8.5),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
            ('TOPPADDING', (0, 0), (-1, -1), 5),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#CBD5E1')),
        ]))
        story.append(med_table)
        story.append(Spacer(1, 14))

    # Disclaimer & Sign-off
    footer_text = "<b>CLINICAL DISCLAIMER:</b> Automated synthetic specimen for AI validation. Not real patient data."
    story.append(Paragraph(footer_text, ParagraphStyle('Foot', parent=styles['Normal'], fontSize=8, textColor=colors.HexColor('#94A3B8'))))

    doc.build(story)

def apply_scan_degradation(image_path: Path):
    """Applies realistic scanning and photocopying artifacts."""
    with Image.open(image_path) as img:
        img = img.convert("RGB")
        # 1. Subtle random rotation (-1.2 to +1.2 deg)
        angle = random.uniform(-1.2, 1.2)
        img = img.rotate(angle, resample=Image.Resampling.BICUBIC, expand=False, fillcolor="white")
        # 2. Slight contrast / brightness shift
        enhancer = ImageEnhance.Contrast(img)
        img = enhancer.enhance(random.uniform(0.92, 1.15))
        # 3. Slight Gaussian blur (scan optics)
        if random.random() > 0.5:
            img = img.filter(ImageFilter.GaussianBlur(radius=random.uniform(0.3, 0.7)))
        img.save(image_path, "PNG", optimize=True)

def generate_handwritten_image(image_path: Path, doc_id: str, facility: str, date_str: str, pat_id: str, meds: list):
    """Renders a simulated handwritten prescription with cursive styles, variable ink & clinical abbreviations."""
    w, h = 800, 1050
    img = Image.new("RGB", (w, h), color="#FAFAF9")
    draw = ImageDraw.Draw(img)

    # Ruled lines or header box
    draw.rectangle([(30, 30), (w - 30, 140)], outline="#94A3B8", width=2)
    draw.text((45, 45), facility.upper(), fill="#1E293B")
    draw.text((45, 75), f"Pt ID: {pat_id}    Date: {date_str}", fill="#475569")
    draw.text((45, 100), "Outpatient Clinical Rx / Doctor Notes", fill="#0369A1")

    # Big Rx symbol
    draw.text((45, 160), "Rx", fill="#0B1B49")

    # Draw prescription lines with handwritten ink variations
    y = 230
    ink_colors = ["#1E3A8A", "#0F172A", "#1E293B", "#172554"]
    for i, med in enumerate(meds):
        ink = random.choice(ink_colors)
        line1 = f"{i+1}. {med['name']} {med['strength']}"
        line2 = f"   Sig: {med['inst']} ({med['freq']})"
        line3 = f"   Disp: #21 caps   Refills: 0   Route: {med['route'].upper()}"
        
        # Simulate pen slant and organic vertical jitter
        draw.text((70 + random.randint(-2, 3), y), line1, fill=ink)
        y += 40
        draw.text((80 + random.randint(-1, 2), y), line2, fill=ink)
        y += 35
        draw.text((80, y), line3, fill="#64748B")
        y += 65

    # Doctor signature stroke
    draw.line([(520, y + 40), (720, y + 40)], fill="#334155", width=2)
    draw.text((540, y + 10), "Dr. P. Sharma (MD)", fill="#1E3A8A")
    draw.text((550, y + 45), "Reg No: 58210-NMC", fill="#64748B")

    # Apply organic paper grain and scan blur
    enhancer = ImageEnhance.Color(img)
    img = enhancer.enhance(0.9)
    img = img.filter(ImageFilter.GaussianBlur(radius=0.4))
    img.save(image_path, "PNG")

def create_dataset_and_annotations():
    """Generates all 120 documents (40 dev, 80 test) across all categories."""
    manifest_dev = []
    manifest_test = []

    doc_counter = 1

    # Configuration for 4 groups:
    # 30 docs each: 10 dev, 20 test
    categories_spec = [
        (DocumentCategory.NATIVE_DIGITAL_PDF, "pdf_native", 10, 20),
        (DocumentCategory.SCANNED_PRINTED_PDF, "scanned_pdf", 10, 20),
        (DocumentCategory.HANDWRITTEN_PRESCRIPTION, "handwritten_rx", 10, 20),
        (DocumentCategory.MIXED_ENGLISH_NEPALI, "mixed_bilingual", 10, 20),
    ]

    for cat, prefix, dev_count, test_count in categories_spec:
        total_for_cat = dev_count + test_count
        for i in range(total_for_cat):
            split = DatasetSplit.CALIBRATION_DEV if i < dev_count else DatasetSplit.FINAL_TEST
            doc_id = f"mv-{prefix}-{i+1:03d}"
            
            # Select facility
            is_bilingual = (cat == DocumentCategory.MIXED_ENGLISH_NEPALI)
            facility = random.choice(NEPALI_FACILITIES if is_bilingual else FACILITIES)
            pat_id = f"PAT-{random.randint(10000, 99999)}"
            date_str = f"2026-10-{random.randint(1, 31):02d}"

            # Create lab metrics (mix CBC and Lipid/KFT)
            num_metrics = random.randint(3, 5)
            catalog_key = random.choice(["CBC", "LIPID", "KFT"])
            raw_metrics = random.sample(LAB_TEST_TEMPLATES[catalog_key], min(num_metrics, len(LAB_TEST_TEMPLATES[catalog_key])))
            
            ground_truth_labs = []
            metrics_for_render = []
            for m in raw_metrics:
                # Value calculation
                val = round(random.uniform(m["val_range"][0], m["val_range"][1]), 1)
                metrics_for_render.append({"name": m["name"], "value": val, "unit": m["unit"], "ref": m["ref"]})
                
                ground_truth_labs.append(
                    LabMetricRecord(
                        test_name_raw=m["name"],
                        test_name_normalized=m["norm_name"],
                        extracted_numerical_value_raw=str(val),
                        extracted_numerical_value=val,
                        unit_raw=m["unit"],
                        unit_normalized=m["unit"].lower(),
                        reference_interval_raw=m["ref"],
                        reference_low=m["low"],
                        reference_high=m["high"],
                        is_critical_field=True
                    )
                )

            # Create medications
            num_meds = random.randint(1, 3)
            raw_meds = random.sample(MEDICATION_TEMPLATES, num_meds)
            ground_truth_meds = []
            for med in raw_meds:
                ground_truth_meds.append(
                    MedicationRecord(
                        medication_name_raw=med["name"],
                        medication_name_normalized=med["norm"],
                        strength_raw=med["strength"],
                        dosage_quantity=med["qty"],
                        dosage_unit=med["d_unit"],
                        instructions_as_written=med["inst"],
                        frequency_raw=med["freq"],
                        route=med["route"],
                        is_high_alert=med["alert"],
                        is_critical_field=True
                    )
                )

            # File generation according to category
            pdf_path = SYNTHETIC_DIR / f"{doc_id}.pdf"
            png_path = SYNTHETIC_DIR / f"{doc_id}.png"

            legibility = LegibilityStatus.FULLY_LEGIBLE
            if cat == DocumentCategory.NATIVE_DIGITAL_PDF:
                generate_pdf_report(pdf_path, doc_id, facility, date_str, pat_id, metrics_for_render, raw_meds, False)
                # Also generate reference PNG via PyMuPDF
                doc = fitz.open(pdf_path)
                doc[0].get_pixmap(dpi=150).save(png_path)
                doc.close()

            elif cat == DocumentCategory.SCANNED_PRINTED_PDF:
                # First generate clean PDF, render to PNG, degrade, then wrap back to PDF
                generate_pdf_report(pdf_path, doc_id, facility, date_str, pat_id, metrics_for_render, raw_meds, False)
                doc = fitz.open(pdf_path)
                doc[0].get_pixmap(dpi=150).save(png_path)
                doc.close()
                apply_scan_degradation(png_path)
                # Overwrite PDF with scanned image page so native text layer is lost (realistic scan)
                new_pdf = fitz.open()
                page = new_pdf.new_page(width=letter[0], height=letter[1])
                page.insert_image(page.rect, filename=str(png_path))
                new_pdf.save(str(pdf_path))
                new_pdf.close()
                legibility = LegibilityStatus.PARTIALLY_DEGRADED

            elif cat == DocumentCategory.HANDWRITTEN_PRESCRIPTION:
                generate_handwritten_image(png_path, doc_id, facility, date_str, pat_id, raw_meds)
                # Wrap to PDF
                new_pdf = fitz.open()
                page = new_pdf.new_page(width=letter[0], height=letter[1])
                page.insert_image(page.rect, filename=str(png_path))
                new_pdf.save(str(pdf_path))
                new_pdf.close()
                ground_truth_labs = [] # Prescriptions focus on meds
                legibility = LegibilityStatus.HANDWRITTEN_CHALLENGING

            elif cat == DocumentCategory.MIXED_ENGLISH_NEPALI:
                generate_pdf_report(pdf_path, doc_id, facility, date_str, pat_id, metrics_for_render, raw_meds, True)
                doc = fitz.open(pdf_path)
                doc[0].get_pixmap(dpi=150).save(png_path)
                doc.close()
                apply_scan_degradation(png_path)
                new_pdf = fitz.open()
                page = new_pdf.new_page(width=letter[0], height=letter[1])
                page.insert_image(page.rect, filename=str(png_path))
                new_pdf.save(str(pdf_path))
                new_pdf.close()
                legibility = LegibilityStatus.PARTIALLY_DEGRADED

            # Create validated Gold Standard Ground Truth Object
            gt = DocumentGroundTruth(
                document_id=doc_id,
                category=cat,
                split=split,
                language="ne" if is_bilingual else "en",
                page_number=1,
                total_pages=1,
                facility_name=facility,
                report_date=date_str,
                patient_identifier=pat_id,
                lab_results=ground_truth_labs,
                medications=ground_truth_meds,
                clinical_notes_raw="Specimen adequacy confirmed. Zero hemolysis detected.",
                legibility_status=legibility,
                ground_truth_verification_status="verified_synthetic_gold_standard"
            )

            # Save individual annotation JSON
            ann_path = ANNOTATIONS_DIR / f"{doc_id}.json"
            with open(ann_path, "w", encoding="utf-8") as f:
                f.write(gt.model_dump_json(indent=2))

            # Add to split manifest
            manifest_entry = {
                "document_id": doc_id,
                "category": cat.value,
                "pdf_path": str(pdf_path.relative_to(ROOT_DIR)),
                "png_path": str(png_path.relative_to(ROOT_DIR)),
                "annotation_path": str(ann_path.relative_to(ROOT_DIR)),
                "metrics_count": len(ground_truth_labs),
                "medications_count": len(ground_truth_meds),
                "legibility": legibility.value
            }

            if split == DatasetSplit.CALIBRATION_DEV:
                manifest_dev.append(manifest_entry)
            else:
                manifest_test.append(manifest_entry)

            doc_counter += 1

    # Save split manifests
    with open(SPLITS_DIR / "dev.json", "w", encoding="utf-8") as f:
        json.dump(manifest_dev, f, indent=2)

    with open(SPLITS_DIR / "test.json", "w", encoding="utf-8") as f:
        json.dump(manifest_test, f, indent=2)

    print(f"[Dataset Generation] Successfully prepared 120 synthetic medical documents:")
    print(f"  - Calibration/Dev Split: {len(manifest_dev)} documents (10 per category)")
    print(f"  - Untouched Test Split:  {len(manifest_test)} documents (20 per category)")
    print(f"  - All annotations saved to {ANNOTATIONS_DIR}")

if __name__ == "__main__":
    create_dataset_and_annotations()

