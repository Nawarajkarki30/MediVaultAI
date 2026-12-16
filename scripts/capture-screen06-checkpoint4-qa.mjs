// scripts/capture-screen06-checkpoint4-qa.mjs
// MediVault AI — Screen 06 Checkpoint 4: Visual Regression & 9-Viewport Zero-Overflow Verification
// Captures all 9 required Desktop (1440px) and Mobile (390px) Document Details & Download states.

import path from 'path';
import fs from 'fs';
import puppeteer from 'puppeteer-core';
import { fileURLToPath } from 'url';
import { createServer } from '../frontend/node_modules/vite/dist/node/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIR = path.resolve(__dirname, '../frontend');
const DOCS_OUTPUT_DIR = path.resolve(__dirname, '../docs/screenshots');
const ARTIFACT_DIR =
  'C:\\Users\\nawar\\.gemini\\antigravity\\brain\\f487bcb3-0c0f-473f-a9d1-aeb34634b7f0';

process.chdir(FRONTEND_DIR);

[DOCS_OUTPUT_DIR, ARTIFACT_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

async function saveScreenshot(page, filename, options = {}) {
  const docsPath = path.join(DOCS_OUTPUT_DIR, filename);
  const artifactPath = path.join(ARTIFACT_DIR, filename);
  await page.screenshot({ path: docsPath, ...options });
  fs.copyFileSync(docsPath, artifactPath);
  console.log(`[CAPTURED] ${filename}`);
}

async function runVisualQA() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

  console.log('Starting programmatic Vite dev server...');
  const viteServer = await createServer({
    root: FRONTEND_DIR,
    server: { port: 5173, host: '127.0.0.1' },
  });
  await viteServer.listen();
  const address = viteServer.httpServer.address();
  const port = typeof address === 'object' && address ? address.port : 5173;
  const baseUrl = `http://127.0.0.1:${port}/demo/family/shared-with-me`;

  try {
    console.log(`Connecting to Chrome and loading: ${baseUrl}`);

    const browser = await puppeteer.launch({
      executablePath: chromePath,
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--force-device-scale-factor=1',
        '--font-render-hinting=max',
      ],
    });

    const page = await browser.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.warn(`[BROWSER ERROR] ${msg.text()}`);
      }
    });

    // 1. Verify 9 responsive viewports with Document Details Modal open (Zero Horizontal Overflow)
    const viewports = [
      { name: '320px (Mobile Min)', width: 320, height: 640, isMobile: true },
      { name: '375px (iPhone Mini)', width: 375, height: 667, isMobile: true },
      { name: '390px (iPhone 14)', width: 390, height: 844, isMobile: true },
      { name: '430px (iPhone 14 Pro Max)', width: 430, height: 932, isMobile: true },
      { name: '440px (Wide Mobile)', width: 440, height: 956, isMobile: true },
      { name: '768px (Tablet Portrait)', width: 768, height: 1024, isMobile: false },
      { name: '1024px (Tablet Landscape)', width: 1024, height: 768, isMobile: false },
      { name: '1440px (Desktop Reference)', width: 1440, height: 900, isMobile: false },
      { name: '1920px (Full HD)', width: 1920, height: 1080, isMobile: false },
    ];

    console.log('\n========================================');
    console.log('1. VERIFYING 9 RESPONSIVE VIEWPORTS FOR ZERO OVERFLOW (DETAIL MODAL OPEN)');
    console.log('========================================');

    for (const vp of viewports) {
      await page.setViewport({
        width: vp.width,
        height: vp.height,
        isMobile: vp.isMobile,
        hasTouch: vp.isMobile,
      });
      await page.goto(`${baseUrl}?demoModal=long-title`, {
        waitUntil: 'networkidle0',
        timeout: 30000,
      });
      await new Promise((r) => setTimeout(r, 500));

      const overflowCheck = await page.evaluate(() => {
        const doc = document.documentElement;
        const body = document.body;
        const maxScrollWidth = Math.max(doc.scrollWidth, body.scrollWidth);
        const clientWidth = doc.clientWidth;
        const overflowPx = maxScrollWidth - clientWidth;
        return {
          clientWidth,
          maxScrollWidth,
          overflowPx,
          hasHorizontalScroll: overflowPx > 1,
        };
      });

      const status = !overflowCheck.hasHorizontalScroll
        ? 'PASS (0px overflow)'
        : `FAIL (+${overflowCheck.overflowPx}px)`;
      console.log(`[VIEWPORT ${vp.width}x${vp.height}] ${vp.name.padEnd(25)} -> ${status}`);

      if (overflowCheck.hasHorizontalScroll) {
        throw new Error(
          `Viewport ${vp.width}px exhibits horizontal overflow: ${overflowCheck.overflowPx}px!`
        );
      }
    }

    console.log('\n========================================');
    console.log('2. CAPTURING CHECKPOINT 4 EVIDENCE SCREENSHOTS (DESKTOP 1440px & MOBILE 390px)');
    console.log('========================================');

    // Desktop 1440px states
    await page.setViewport({ width: 1440, height: 900, isMobile: false, hasTouch: false });

    // 1. Desktop 1440px — Document details (VIEW_ONLY)
    await page.goto(`${baseUrl}?demoModal=view-only`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 500));
    await saveScreenshot(page, 'screen06-cp4-desktop-1440px-view-only.png');

    // 2. Desktop 1440px — Document details (VIEW_AND_DOWNLOAD)
    await page.goto(`${baseUrl}?demoModal=view-and-download`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 500));
    await saveScreenshot(page, 'screen06-cp4-desktop-1440px-view-and-download.png');

    // 3. Desktop 1440px — Download processing (Preparing download...)
    await page.goto(`${baseUrl}?demoModal=downloading`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 500));
    await saveScreenshot(page, 'screen06-cp4-desktop-1440px-download-processing.png');

    // 4. Desktop 1440px — Permission denied
    await page.goto(`${baseUrl}?demoModal=permission-denied`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 500));
    await saveScreenshot(page, 'screen06-cp4-desktop-1440px-permission-denied.png');

    // 5. Desktop 1440px — Expired/revoked state
    await page.goto(`${baseUrl}?demoModal=revoked`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 500));
    await saveScreenshot(page, 'screen06-cp4-desktop-1440px-expired-revoked.png');

    // Mobile 390px states
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });

    // 6. Mobile 390px — Document details (VIEW_ONLY)
    await page.goto(`${baseUrl}?demoModal=view-only`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 500));
    await saveScreenshot(page, 'screen06-cp4-mobile-390px-view-only.png');

    // 7. Mobile 390px — Document details (VIEW_AND_DOWNLOAD)
    await page.goto(`${baseUrl}?demoModal=view-and-download`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 500));
    await saveScreenshot(page, 'screen06-cp4-mobile-390px-view-and-download.png');

    // 8. Mobile 390px — Access denied
    await page.goto(`${baseUrl}?demoModal=permission-denied`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 500));
    await saveScreenshot(page, 'screen06-cp4-mobile-390px-access-denied.png');

    // 9. Mobile 390px — Long document title
    await page.goto(`${baseUrl}?demoModal=long-title`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 500));
    await saveScreenshot(page, 'screen06-cp4-mobile-390px-long-title.png');

    await browser.close();
    console.log(
      '\n[SUCCESS] All 9 viewports verified with 0px overflow and 9 Checkpoint 4 screenshots captured!'
    );
  } finally {
    await viteServer.close();
  }
}

runVisualQA().catch((err) => {
  console.error('[ERROR in Checkpoint 4 Visual QA]:', err);
  process.exit(1);
});
