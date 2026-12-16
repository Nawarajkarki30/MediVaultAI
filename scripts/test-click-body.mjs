import path from 'path';
import puppeteer from 'puppeteer-core';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUTPUT_DIR = path.resolve(__dirname, '../docs/screenshots');

async function testClickBody() {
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

  // Find canvas and click on the right arm/hand area
  const canvas = await page.$('canvas');
  if (canvas) {
    const box = await canvas.boundingBox();
    if (box) {
      // Click on right wrist/hand area (viewer left side)
      console.log('Clicking canvas at right forearm/wrist...');
      await page.mouse.click(box.x + box.width * 0.32, box.y + box.height * 0.45);
      await new Promise((r) => setTimeout(r, 1000));

      const shotPath = path.join(OUTPUT_DIR, 'screen02-click-wrist-inspection.png');
      await page.screenshot({ path: shotPath });
      console.log(`✓ Saved wrist click shot: ${shotPath}`);

      // Now click on knee area
      console.log('Clicking canvas at knee...');
      await page.mouse.click(box.x + box.width * 0.58, box.y + box.height * 0.72);
      await new Promise((r) => setTimeout(r, 1000));

      const kneePath = path.join(OUTPUT_DIR, 'screen02-click-knee-inspection.png');
      await page.screenshot({ path: kneePath });
      console.log(`✓ Saved knee click shot: ${kneePath}`);
    }
  }

  await browser.close();
}

testClickBody().catch(console.error);

