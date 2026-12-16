// scripts/screen05-checkpoint4-qa.mjs
// MediVault AI — Screen 05 Checkpoint 4: Multi-Viewport Responsive QA & Visual Capture
// Runs headless Chrome, audits horizontal overflow across 9 viewports, and captures real screenshots.

import path from 'path';
import fs from 'fs';
import os from 'os';
import puppeteer from 'puppeteer-core';
import { fileURLToPath } from 'url';
import { preview } from '../frontend/node_modules/vite/dist/node/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FRONTEND_DIR = path.resolve(__dirname, '../frontend');
const OUTPUT_DIR = path.resolve(__dirname, '../docs/screenshots');
const ARTIFACT_DIR = 'C:\\Users\\nawar\\.gemini\\antigravity\\brain\\f487bcb3-0c0f-473f-a9d1-aeb34634b7f0';

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const VIEWPORTS = [
  { name: '320px-mobile-small', width: 320, height: 568 },
  { name: '375px-mobile-se', width: 375, height: 667 },
  { name: '390px-mobile-iphone13', width: 390, height: 844 },
  { name: '430px-mobile-promax', width: 430, height: 932 },
  { name: '440px-mobile-large', width: 440, height: 956 },
  { name: '768px-tablet-ipad', width: 768, height: 1024 },
  { name: '1024px-tablet-landscape', width: 1024, height: 768 },
  { name: '1440px-desktop-laptop', width: 1440, height: 900 },
  { name: '1920px-desktop-fhd', width: 1920, height: 1080 },
];

async function runScreen05Checkpoint4QA() {
  console.log('1. Starting embedded Vite Preview Server on port 5177...');

  const viteServer = await preview({
    root: FRONTEND_DIR,
    preview: {
      port: 5177,
      strictPort: true,
      host: '127.0.0.1',
    },
  });

  const baseUrl = 'http://127.0.0.1:5177';
  console.log(`   Vite Preview Server running at: ${baseUrl}`);

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tempUserDataDir = path.join(os.tmpdir(), `puppeteer_screen05_cp4_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
  fs.mkdirSync(tempUserDataDir, { recursive: true });

  console.log('2. Launching headless Chrome via puppeteer-core...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    userDataDir: tempUserDataDir,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--force-device-scale-factor=1',
      '--disable-gpu',
    ],
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    consoleErrors.push(err.message);
  });

  const copyToArtifacts = (filename) => {
    try {
      const src = path.join(OUTPUT_DIR, filename);
      const dest = path.join(ARTIFACT_DIR, filename);
      if (fs.existsSync(src)) {
        fs.copyFileSync(src, dest);
      }
    } catch (e) {
      console.warn(`Could not copy ${filename} to artifact dir:`, e.message);
    }
  };

  const results = {
    viewportsTested: [],
    overflowPassed: true,
    consoleErrors: [],
    screenshotsCaptured: [],
    touchTargetsPassed: true,
    timestamp: new Date().toISOString(),
  };

  try {
    console.log('\n3. Auditing multi-viewport horizontal overflow across 9 viewports...');
    for (const vp of VIEWPORTS) {
      await page.setViewport({ width: vp.width, height: vp.height });
      await page.goto(`${baseUrl}/family/invitation?token=test-valid-token&demoState=review`, {
        waitUntil: 'domcontentloaded',
      });
      await page.waitForSelector('[data-testid="screen-b-container"]', { timeout: 8000 });

      // Check overflow
      const overflow = await page.evaluate(() => {
        const docEl = document.documentElement;
        return {
          scrollWidth: docEl.scrollWidth,
          innerWidth: window.innerWidth,
          hasOverflow: docEl.scrollWidth > window.innerWidth,
        };
      });

      console.log(`   Viewport ${vp.name} (${vp.width}x${vp.height}): scrollWidth=${overflow.scrollWidth}, innerWidth=${overflow.innerWidth}, overflow=${overflow.hasOverflow}`);

      results.viewportsTested.push({
        viewport: vp.name,
        width: vp.width,
        height: vp.height,
        scrollWidth: overflow.scrollWidth,
        hasOverflow: overflow.hasOverflow,
      });

      if (overflow.hasOverflow) {
        results.overflowPassed = false;
      }
    }

    // Touch target validation on 390px mobile
    console.log('\n4. Verifying touch targets on 390px mobile viewport...');
    await page.setViewport({ width: 390, height: 844 });
    await page.goto(`${baseUrl}/family/invitation?token=test-valid-token&demoState=review`, {
      waitUntil: 'domcontentloaded',
    });
    await page.waitForSelector('[data-testid="accept-invitation-button"]', { timeout: 8000 });

    const touchTargets = await page.evaluate(() => {
      const acceptBtn = document.querySelector('[data-testid="accept-invitation-button"]');
      const declineBtn = document.querySelector('[data-testid="decline-invitation-button"]');
      const acceptRect = acceptBtn ? acceptBtn.getBoundingClientRect() : null;
      const declineRect = declineBtn ? declineBtn.getBoundingClientRect() : null;

      return {
        acceptBtn: acceptRect ? { width: Math.round(acceptRect.width), height: Math.round(acceptRect.height) } : null,
        declineBtn: declineRect ? { width: Math.round(declineRect.width), height: Math.round(declineRect.height) } : null,
      };
    });

    console.log(`   Accept Button: ${touchTargets.acceptBtn.width}x${touchTargets.acceptBtn.height}px (Target >= 44x44)`);
    console.log(`   Decline Button: ${touchTargets.declineBtn.width}x${touchTargets.declineBtn.height}px (Target >= 44x44)`);

    if (touchTargets.acceptBtn.height < 44 || touchTargets.declineBtn.height < 44) {
      results.touchTargetsPassed = false;
    }

    console.log('\n5. Capturing high-resolution visual evidence across states...');

    // 1. Desktop 1440px: Review Invitation
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(`${baseUrl}/family/invitation?token=test-valid-token&demoState=review`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="screen-b-container"]', { timeout: 8000 });
    const s1 = 'screen05-desktop-1440px-review.png';
    await page.screenshot({ path: path.join(OUTPUT_DIR, s1), fullPage: true });
    copyToArtifacts(s1);
    results.screenshotsCaptured.push(s1);
    console.log(`   Captured: ${s1}`);

    // 2. Desktop 1440px: Decline Confirmation Modal
    await page.click('[data-testid="decline-invitation-button"]');
    await page.waitForSelector('[data-testid="decline-confirm-modal"]', { timeout: 5000 });
    const s2 = 'screen05-desktop-1440px-decline-modal.png';
    await page.screenshot({ path: path.join(OUTPUT_DIR, s2), fullPage: false });
    copyToArtifacts(s2);
    results.screenshotsCaptured.push(s2);
    console.log(`   Captured: ${s2}`);

    // 3. Desktop 1440px: Accepted State
    await page.goto(`${baseUrl}/family/invitation?token=test-valid-token&demoState=accepted`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="invitation-accepted-state"]', { timeout: 8000 });
    const s3 = 'screen05-desktop-1440px-accepted.png';
    await page.screenshot({ path: path.join(OUTPUT_DIR, s3), fullPage: true });
    copyToArtifacts(s3);
    results.screenshotsCaptured.push(s3);
    console.log(`   Captured: ${s3}`);

    // 4. Desktop 1440px: Declined State
    await page.goto(`${baseUrl}/family/invitation?token=test-valid-token&demoState=declined`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="invitation-declined-state"]', { timeout: 8000 });
    const s4 = 'screen05-desktop-1440px-declined.png';
    await page.screenshot({ path: path.join(OUTPUT_DIR, s4), fullPage: true });
    copyToArtifacts(s4);
    results.screenshotsCaptured.push(s4);
    console.log(`   Captured: ${s4}`);

    // 5. Desktop 1440px: Invalid / Expired State
    await page.goto(`${baseUrl}/family/invitation`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="invitation-error-state"]', { timeout: 8000 });
    const s5 = 'screen05-desktop-1440px-invalid.png';
    await page.screenshot({ path: path.join(OUTPUT_DIR, s5), fullPage: true });
    copyToArtifacts(s5);
    results.screenshotsCaptured.push(s5);
    console.log(`   Captured: ${s5}`);

    // 6. Mobile 390px: Review Invitation
    await page.setViewport({ width: 390, height: 844 });
    await page.goto(`${baseUrl}/family/invitation?token=test-valid-token&demoState=review`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="screen-b-container"]', { timeout: 8000 });
    const s6 = 'screen05-mobile-390px-review.png';
    await page.screenshot({ path: path.join(OUTPUT_DIR, s6), fullPage: true });
    copyToArtifacts(s6);
    results.screenshotsCaptured.push(s6);
    console.log(`   Captured: ${s6}`);

    // 7. Mobile 390px: Decline Modal
    await page.click('[data-testid="decline-invitation-button"]');
    await page.waitForSelector('[data-testid="decline-confirm-modal"]', { timeout: 5000 });
    const s7 = 'screen05-mobile-390px-decline-modal.png';
    await page.screenshot({ path: path.join(OUTPUT_DIR, s7), fullPage: false });
    copyToArtifacts(s7);
    results.screenshotsCaptured.push(s7);
    console.log(`   Captured: ${s7}`);

    // 8. Mobile 390px: Accepted State
    await page.goto(`${baseUrl}/family/invitation?token=test-valid-token&demoState=accepted`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="invitation-accepted-state"]', { timeout: 8000 });
    const s8 = 'screen05-mobile-390px-accepted.png';
    await page.screenshot({ path: path.join(OUTPUT_DIR, s8), fullPage: true });
    copyToArtifacts(s8);
    results.screenshotsCaptured.push(s8);
    console.log(`   Captured: ${s8}`);

    // 9. Mobile 390px: Declined State
    await page.goto(`${baseUrl}/family/invitation?token=test-valid-token&demoState=declined`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="invitation-declined-state"]', { timeout: 8000 });
    const s9 = 'screen05-mobile-390px-declined.png';
    await page.screenshot({ path: path.join(OUTPUT_DIR, s9), fullPage: true });
    copyToArtifacts(s9);
    results.screenshotsCaptured.push(s9);
    console.log(`   Captured: ${s9}`);

    // 10. Desktop 1440px: Bilingual (Nepali) Review
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(`${baseUrl}/family/invitation?token=test-valid-token&demoState=review`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('button[aria-label="Select language"]', { timeout: 5000 });
    await page.click('button[aria-label="Select language"]');
    await page.waitForSelector('button[role="menuitem"]', { timeout: 5000 });
    const menuItems = await page.$$('button[role="menuitem"]');
    for (const item of menuItems) {
      const text = await page.evaluate(el => el.textContent, item);
      if (text.includes('नेपाली')) {
        await item.click();
        break;
      }
    }
    await page.waitForFunction(() => document.body.innerText.includes('चरण २'), { timeout: 5000 });
    const s10 = 'screen05-desktop-nepali-review.png';
    await page.screenshot({ path: path.join(OUTPUT_DIR, s10), fullPage: true });
    copyToArtifacts(s10);
    results.screenshotsCaptured.push(s10);
    console.log(`   Captured: ${s10}`);

    results.consoleErrors = consoleErrors;
    const qaReportPath = path.join(OUTPUT_DIR, 'screen05-checkpoint4-qa-results.json');
    fs.writeFileSync(qaReportPath, JSON.stringify(results, null, 2));
    console.log(`\nQA Report written to: ${qaReportPath}`);
  } finally {
    await browser.close();
    await viteServer.close();
    try {
      fs.rmSync(tempUserDataDir, { recursive: true, force: true });
    } catch {}
    console.log('Server and browser closed cleanly.');
  }
}

runScreen05Checkpoint4QA().catch((err) => {
  console.error('QA Script failed:', err);
  process.exit(1);
});

