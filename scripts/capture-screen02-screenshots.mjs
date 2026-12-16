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

async function capture() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const targetBase = 'http://localhost:5173/demo/explanation/doc-demo-lft-01';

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
      '--force-device-scale-factor=1',
    ],
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  const viewports = [
    {
      name: 'screen02-desktop-1440px-3d',
      width: 1440,
      height: 900,
      isMobile: false,
      url: `${targetBase}?mode=3d-body`,
      selector: '[data-testid="3d-body-viewport"]',
    },
    {
      name: 'screen02-desktop-1440px-normal',
      width: 1440,
      height: 900,
      isMobile: false,
      url: `${targetBase}?mode=normal`,
      selector: '[data-testid="normal-explanation-view"]',
    },
    {
      name: 'screen02-mobile-390px-3d',
      width: 390,
      height: 844,
      isMobile: true,
      url: `${targetBase}?mode=3d-body`,
      selector: '[data-testid="3d-body-viewport"]',
    },
    {
      name: 'screen02-mobile-390px-normal',
      width: 390,
      height: 844,
      isMobile: true,
      url: `${targetBase}?mode=normal`,
      selector: '[data-testid="normal-explanation-view"]',
    },
  ];

  const results = [];

  for (const vp of viewports) {
    console.log(`\nCapturing ${vp.name} (${vp.width}x${vp.height})...`);
    await page.setViewport({
      width: vp.width,
      height: vp.height,
      isMobile: vp.isMobile,
      hasTouch: vp.isMobile,
    });

    await page.goto(vp.url, { waitUntil: 'networkidle0', timeout: 60000 });
    // Wait for the anatomical GLB models to finish loading (3D mode only)
    await page
      .waitForFunction(() => !document.querySelector('[data-testid="3d-model-loading"]'), {
        timeout: 60000,
      })
      .catch(() => console.warn('  ! 3D model loading indicator still visible'));
    await new Promise((r) => setTimeout(r, 2000)); // allow Three.js rendering

    // Close-up crop of the 3D viewport for anatomical review
    const viewportEl = await page.$('[data-testid="3d-body-viewport"]');
    if (viewportEl) {
      await viewportEl.screenshot({ path: path.join(OUTPUT_DIR, `${vp.name}-viewport.png`) });
    }

    // Check for horizontal overflow
    const overflow = await page.evaluate(() => {
      return {
        bodyScrollWidth: document.body.scrollWidth,
        windowInnerWidth: window.innerWidth,
        hasOverflow: document.body.scrollWidth > window.innerWidth,
      };
    });

    // Check sidebar active state
    const sidebarStatus = await page.evaluate(() => {
      const aiBtn = Array.from(document.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('AI Explanations')
      );
      const dashBtn = Array.from(document.querySelectorAll('button')).find((b) =>
        b.textContent?.trim() === 'Dashboard'
      );
      return {
        aiButtonFound: !!aiBtn,
        aiButtonActive: aiBtn?.classList.contains('bg-[#2563EB]'),
        dashButtonFound: !!dashBtn,
        dashButtonActive: dashBtn?.classList.contains('bg-[#2563EB]'),
      };
    });

    const screenshotPath = path.join(OUTPUT_DIR, `${vp.name}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: vp.isMobile });
    console.log(`✓ Saved: ${screenshotPath}`);

    results.push({
      viewport: vp.name,
      dimensions: `${vp.width}x${vp.height}`,
      overflow,
      sidebarStatus,
    });
  }

  await browser.close();

  const auditReportPath = path.join(OUTPUT_DIR, 'screen02-visual-audit.json');
  fs.writeFileSync(auditReportPath, JSON.stringify({ results, consoleErrors }, null, 2));
  console.log(`\nAudit summary saved to ${auditReportPath}`);
  console.log(JSON.stringify(results, null, 2));
}

capture().catch((err) => {
  console.error('Capture failed:', err);
  process.exit(1);
});
