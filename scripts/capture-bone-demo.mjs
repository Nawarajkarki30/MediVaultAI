import path from 'path';
import puppeteer from 'puppeteer-core';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUTPUT_DIR = path.resolve(__dirname, '../docs/screenshots');

async function captureBoneDemo() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const url = 'http://localhost:5173/demo/explanation/doc-demo-xray-01?mode=3d-body';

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
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 2500));

  const shotPath = path.join(OUTPUT_DIR, 'screen02-desktop-bone-xray-3d.png');
  await page.screenshot({ path: shotPath });
  console.log(`✓ Saved: ${shotPath}`);

  // Also check normal mode
  await page.goto('http://localhost:5173/demo/explanation/doc-demo-xray-01?mode=normal', {
    waitUntil: 'networkidle0',
  });
  await new Promise((r) => setTimeout(r, 1000));
  const shotPathNormal = path.join(OUTPUT_DIR, 'screen02-desktop-bone-xray-normal.png');
  await page.screenshot({ path: shotPathNormal });
  console.log(`✓ Saved: ${shotPathNormal}`);

  await browser.close();
}

captureBoneDemo().catch(console.error);

