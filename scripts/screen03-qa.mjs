// scripts/screen03-qa.mjs
// MediVault AI — Screen 03: Visual QA and Automated Screenshot Generation
// Captures real browser screenshots across required desktop and mobile viewports.

import path from 'path';
import fs from 'fs';
import puppeteer from 'puppeteer-core';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUTPUT_DIR = path.resolve(__dirname, '../docs/screenshots');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

async function runScreen03QA() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const targetBase = 'http://localhost:5173/patient/family-sharing';

  console.log('Launching browser for comprehensive Screen 03 Visual QA...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--force-device-scale-factor=1',
    ],
  });

  const page = await browser.newPage();

  // Seed demo session so protected patient route /patient/family-sharing opens authenticated
  await page.goto('http://localhost:5173/auth/login', { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    localStorage.setItem(
      'medivault_demo_user',
      JSON.stringify({
        id: 'usr-demo-suman',
        fullName: 'Suman Poudel',
        email: 'suman.poudel@example.com',
        role: 'PATIENT',
        emailVerified: true,
      })
    );
  });

  const consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push({
        text: msg.text(),
        location: msg.location(),
      });
    }
  });

  const captures = [
    {
      name: 'screen03-desktop-1440px-shared.png',
      width: 1440,
      height: 900,
      url: `${targetBase}?tab=shared`,
      isMobile: false,
      description: 'Desktop 1440px — Shared With (Active)',
    },
    {
      name: 'screen03-desktop-1440px-pending.png',
      width: 1440,
      height: 900,
      url: `${targetBase}?tab=pending`,
      isMobile: false,
      description: 'Desktop 1440px — Pending Invitations',
    },
    {
      name: 'screen03-desktop-1440px-empty.png',
      width: 1440,
      height: 900,
      url: `${targetBase}?tab=shared`,
      isMobile: false,
      switchToLive: true,
      description: 'Desktop 1440px — Empty State in Live Patient Mode',
    },
    {
      name: 'screen03-mobile-390px-shared.png',
      width: 390,
      height: 844,
      url: `${targetBase}?tab=shared`,
      isMobile: true,
      description: 'Mobile 390px — Shared With',
    },
    {
      name: 'screen03-mobile-390px-pending.png',
      width: 390,
      height: 844,
      url: `${targetBase}?tab=pending`,
      isMobile: true,
      description: 'Mobile 390px — Pending Invitations',
    },
    {
      name: 'screen03-mobile-440px-shared.png',
      width: 440,
      height: 956,
      url: `${targetBase}?tab=shared`,
      isMobile: true,
      description: 'Mobile 440px (iPhone 16 Pro Max) — Shared With',
    },
  ];

  const auditResults = [];

  for (const cap of captures) {
    console.log(`Auditing and capturing ${cap.name} (${cap.width}x${cap.height})...`);
    await page.setViewport({
      width: cap.width,
      height: cap.height,
      isMobile: cap.isMobile,
      hasTouch: cap.isMobile,
    });

    await page.goto(cap.url, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 800));

    // If empty state capture, click switch to live state
    if (cap.switchToLive) {
      const liveBtn = await page.$('button::-p-text(Switch to Live Patient State)');
      if (liveBtn) {
        await liveBtn.click();
        await new Promise((r) => setTimeout(r, 600));
      }
    }

    // Check for horizontal overflow
    const overflowCheck = await page.evaluate(() => {
      const docWidth = document.documentElement.scrollWidth;
      const clientWidth = document.documentElement.clientWidth;
      const bodyWidth = document.body.scrollWidth;
      const hasHorizontalOverflow = docWidth > clientWidth || bodyWidth > clientWidth;
      return {
        docWidth,
        clientWidth,
        bodyWidth,
        hasHorizontalOverflow,
      };
    });

    const filePath = path.join(OUTPUT_DIR, cap.name);
    await page.screenshot({ path: filePath, fullPage: false });

    auditResults.push({
      file: cap.name,
      viewport: `${cap.width}x${cap.height}`,
      description: cap.description,
      overflow: overflowCheck.hasHorizontalOverflow ? 'FAILED' : 'PASSED (0px overflow)',
      metrics: overflowCheck,
    });
  }

  // Multi-viewport responsive audit
  const viewportsToAudit = [
    { name: 'iPhone SE', width: 320, height: 568 },
    { name: 'iPhone 13 Mini', width: 375, height: 667 },
    { name: 'iPhone 15 Pro', width: 390, height: 844 },
    { name: 'Pixel 7', width: 430, height: 932 },
    { name: 'iPhone 16 Pro Max', width: 440, height: 956 },
    { name: 'iPad Mini', width: 768, height: 1024 },
    { name: 'Desktop Standard', width: 1024, height: 768 },
    { name: 'Desktop FHD', width: 1440, height: 900 },
    { name: 'Desktop 4K', width: 1920, height: 1080 },
  ];

  const responsiveAudit = [];
  for (const vp of viewportsToAudit) {
    await page.setViewport({ width: vp.width, height: vp.height });
    await page.goto(`${targetBase}?tab=shared`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 400));

    const check = await page.evaluate(() => {
      const docWidth = document.documentElement.scrollWidth;
      const clientWidth = document.documentElement.clientWidth;
      return {
        hasOverflow: docWidth > clientWidth,
        overflowAmount: Math.max(0, docWidth - clientWidth),
      };
    });

    responsiveAudit.push({
      device: vp.name,
      dimensions: `${vp.width}x${vp.height}`,
      overflow: check.hasOverflow ? `FAIL (${check.overflowAmount}px)` : 'PASS (0px)',
    });
  }

  const resultsSummary = {
    timestamp: new Date().toISOString(),
    consoleErrorsCount: consoleErrors.length,
    consoleErrors,
    screenshots: auditResults,
    responsiveViewports: responsiveAudit,
  };

  const jsonSummaryPath = path.join(OUTPUT_DIR, 'screen03-qa-results.json');
  fs.writeFileSync(jsonSummaryPath, JSON.stringify(resultsSummary, null, 2), 'utf-8');

  console.log(`Screen 03 QA audit complete. Results written to ${jsonSummaryPath}`);
  console.log(`Console errors: ${consoleErrors.length}`);
  console.log('Responsive viewports audit:');
  console.table(responsiveAudit);

  await browser.close();
}

runScreen03QA().catch((err) => {
  console.error('Screen 03 QA failed:', err);
  process.exit(1);
});

