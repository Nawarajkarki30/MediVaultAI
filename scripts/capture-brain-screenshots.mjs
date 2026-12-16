import path from 'path';
import os from 'os';
import fs from 'fs';
import puppeteer from 'puppeteer-core';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUTPUT_DIR = path.resolve(__dirname, '../docs/screenshots');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

async function captureBrain() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const targetBase = 'http://localhost:5173/demo/explanation/doc-demo-brain-01';

  console.log(`Connecting to ${targetBase}...`);

  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--enable-webgl',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--ignore-gpu-blocklist',
    ],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // 1. Capture 3D Brain View
  console.log('Capturing 3D Brain view...');
  await page.goto(`${targetBase}?mode=3d-body`, { waitUntil: 'networkidle0', timeout: 30000 });
  // Allow GLTF brain model to load and render
  await new Promise((r) => setTimeout(r, 6000));
  const path3D = path.join(OUTPUT_DIR, 'screen02-desktop-brain-mri-3d.png');
  await page.screenshot({ path: path3D, fullPage: false });
  console.log(`Saved: ${path3D}`);

  // 2. Capture Normal View (Neuro-Radiology Results & Plain-Language Explanations)
  console.log('Capturing Normal Explanation view for Brain MRI...');
  await page.goto(`${targetBase}?mode=normal`, { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 2000));
  const pathNormal = path.join(OUTPUT_DIR, 'screen02-desktop-brain-mri-normal.png');
  await page.screenshot({ path: pathNormal, fullPage: false });
  console.log(`Saved: ${pathNormal}`);

  await browser.close();
  console.log('Brain MRI screenshots captured successfully!');
}

captureBrain().catch((err) => {
  console.error('Error capturing brain screenshots:', err);
  process.exit(1);
});
