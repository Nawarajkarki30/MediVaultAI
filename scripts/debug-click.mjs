import path from 'path';
import puppeteer from 'puppeteer-core';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUTPUT_DIR = path.resolve(__dirname, '../docs/screenshots');

async function debugClick() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const url = 'http://localhost:5173/demo/explanation/doc-demo-xray-01?mode=3d-body';

  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'],
  });

  const page = await browser.newPage();
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  const canvas = await page.$('canvas');
  if (canvas) {
    const box = await canvas.boundingBox();
    console.log('Canvas box:', box);

    // Let's click on chest center:
    console.log('Clicking chest center (0.50, 0.35)...');
    await page.mouse.click(box.x + box.width * 0.50, box.y + box.height * 0.35);
    await new Promise(r => setTimeout(r, 1500));

    const shot1 = path.join(OUTPUT_DIR, 'debug-click-chest.png');
    await page.screenshot({ path: shot1 });
    console.log(`Saved: ${shot1}`);

    // Let's click on right shoulder/arm (0.35, 0.30):
    console.log('Clicking right shoulder (0.36, 0.30)...');
    await page.mouse.click(box.x + box.width * 0.36, box.y + box.height * 0.30);
    await new Promise(r => setTimeout(r, 1500));

    const shot2 = path.join(OUTPUT_DIR, 'debug-click-shoulder.png');
    await page.screenshot({ path: shot2 });
    console.log(`Saved: ${shot2}`);
  }

  await browser.close();
}

debugClick().catch(console.error);

