#!/usr/bin/env python3
import json
from pathlib import Path
import fitz
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ann_path = ROOT / 'datasets/annotations/mv-handwritten_rx-030.json'
with open(ann_path, 'r', encoding='utf-8') as f:
    ann = json.load(f)

# Update facility and meds so it's 100% distinct from dev
ann['facility_name'] = 'Everest Care Medical Institute'
ann['report_date'] = '2026-10-29'
ann['patient_identifier'] = 'PAT-91823'
ann['medications'] = [
    {
        'medication_name_raw': 'Azithromycin',
        'medication_name_normalized': 'Azithromycin',
        'strength_raw': '250 mg',
        'dosage_quantity': 250.0,
        'dosage_unit': 'mg',
        'instructions_as_written': 'Take 2 tablets day 1 then 1 daily for 4 days',
        'frequency_raw': 'Daily',
        'route': 'oral',
        'is_high_alert': False,
        'source_coordinates': None,
        'is_critical_field': True
    },
    {
        'medication_name_raw': 'Pantoprazole',
        'medication_name_normalized': 'Pantoprazole',
        'strength_raw': '40 mg',
        'dosage_quantity': 40.0,
        'dosage_unit': 'mg',
        'instructions_as_written': 'Take 1 tablet 30 minutes before breakfast',
        'frequency_raw': 'QD',
        'route': 'oral',
        'is_high_alert': False,
        'source_coordinates': None,
        'is_critical_field': True
    }
]

with open(ann_path, 'w', encoding='utf-8') as f:
    json.dump(ann, f, indent=2)

# Re-render PNG & PDF
png_path = ROOT / 'datasets/synthetic/mv-handwritten_rx-030.png'
pdf_path = ROOT / 'datasets/synthetic/mv-handwritten_rx-030.pdf'

w, h = 800, 1050
img = Image.new('RGB', (w, h), color='#FAFAF9')
draw = ImageDraw.Draw(img)
draw.rectangle([(30, 30), (w - 30, 140)], outline='#94A3B8', width=2)
draw.text((45, 45), ann['facility_name'].upper(), fill='#1E293B')
draw.text((45, 75), f"Pt ID: {ann['patient_identifier']}    Date: {ann['report_date']}", fill='#475569')
draw.text((45, 100), 'Outpatient Clinical Rx / Doctor Notes', fill='#0369A1')
draw.text((45, 160), 'Rx', fill='#0B1B49')

y = 230
ink = '#1E3A8A'
for i, med in enumerate(ann['medications']):
    draw.text((70, y), f"{i+1}. {med['medication_name_raw']} {med['strength_raw']}", fill=ink)
    y += 40
    draw.text((80, y), f"   Sig: {med['instructions_as_written']} ({med['frequency_raw']})", fill=ink)
    y += 45

draw.line([(520, y + 40), (720, y + 40)], fill='#334155', width=2)
draw.text((540, y + 10), 'Dr. P. Sharma (MD)', fill='#1E3A8A')
draw.text((550, y + 45), 'Reg No: 58210-NMC', fill='#64748B')

enhancer = ImageEnhance.Color(img)
img = enhancer.enhance(0.9)
img = img.filter(ImageFilter.GaussianBlur(radius=0.4))
img.save(png_path, 'PNG')

new_pdf = fitz.open()
page = new_pdf.new_page(width=612, height=792)
page.insert_image(page.rect, filename=str(png_path))
new_pdf.save(str(pdf_path))
new_pdf.close()
print('mv-handwritten_rx-030 updated successfully!')

