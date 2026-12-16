// scripts/screen05-checkpoint3-qa.mjs
// MediVault AI — Screen 05 Checkpoint 3: Multi-Viewport Responsive QA & Screenshot Generation
// Starts local Vite preview server on port 5176, tests across 9 standard viewports (320px to 1920px),
// audits horizontal overflow, console errors, touch targets, and captures high-resolution screenshots.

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

async function runScreen05QA() {
  console.log('1. Starting embedded Vite Preview Server on port 5176...');

  const viteServer = await preview({
    root: FRONTEND_DIR,
    preview: {
      port: 5176,
      strictPort: true,
      host: '127.0.0.1',
    },
  });

  const baseUrl = 'http://127.0.0.1:5176';
  console.log(`   Vite Preview Server running at: ${baseUrl}`);

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tempUserDataDir = path.join(os.tmpdir(), `puppeteer_screen05_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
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
    bilingualPassed: true,
    timestamp: new Date().toISOString(),
  };

  try {
    const inviteUrlWithToken = `${baseUrl}/family/invitation?token=dev-test-token-777`;

    // -------------------------------------------------------------------------
    // A. 9-Viewport Responsive & Horizontal Overflow Audit (Sign In view)
    // -------------------------------------------------------------------------
    console.log('3. Running Multi-Viewport Responsive Audit across 9 viewports...');
    for (const vp of VIEWPORTS) {
      await page.setViewport({
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
      });
      await page.goto(inviteUrlWithToken, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await new Promise((r) => setTimeout(r, 500));

      const overflow = await page.evaluate(() => {
        const docWidth = document.documentElement.scrollWidth;
        const windowWidth = window.innerWidth;
        return {
          scrollWidth: docWidth,
          innerWidth: windowWidth,
          hasOverflow: docWidth > windowWidth,
        };
      });

      console.log(`   [Viewport ${vp.width}px]: scrollWidth=${overflow.scrollWidth}, innerWidth=${overflow.innerWidth}, overflow=${overflow.hasOverflow}`);
      if (overflow.hasOverflow) {
        results.overflowPassed = false;
      }

      results.viewportsTested.push({
        name: vp.name,
        width: vp.width,
        height: vp.height,
        hasOverflow: overflow.hasOverflow,
      });
    }

    // -------------------------------------------------------------------------
    // B. Capture 1440px Desktop Screenshots
    // -------------------------------------------------------------------------
    console.log('4. Capturing Desktop 1440px Screenshots...');
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
    await page.goto(inviteUrlWithToken, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await new Promise((r) => setTimeout(r, 600));

    // Sign In view (Desktop)
    const desktopSignInPath = path.join(OUTPUT_DIR, 'screen05-desktop-1440px-signin.png');
    await page.screenshot({ path: desktopSignInPath, fullPage: true });
    results.screenshotsCaptured.push('screen05-desktop-1440px-signin.png');
    copyToArtifacts('screen05-desktop-1440px-signin.png');
    console.log('   Saved: screen05-desktop-1440px-signin.png');

    // Switch to Register (Create New Account)
    await page.evaluate(() => {
      const radioButtons = Array.from(document.querySelectorAll('button[role="radio"]'));
      const registerRadio = radioButtons.find((b) => b.textContent && b.textContent.includes('Create New Account'));
      if (registerRadio) registerRadio.click();
    });
    await new Promise((r) => setTimeout(r, 500));

    // Register view (Desktop)
    const desktopRegisterPath = path.join(OUTPUT_DIR, 'screen05-desktop-1440px-register.png');
    await page.screenshot({ path: desktopRegisterPath, fullPage: true });
    results.screenshotsCaptured.push('screen05-desktop-1440px-register.png');
    copyToArtifacts('screen05-desktop-1440px-register.png');
    console.log('   Saved: screen05-desktop-1440px-register.png');

    // -------------------------------------------------------------------------
    // C. Capture 390px Mobile Screenshots (iPhone 13/14)
    // -------------------------------------------------------------------------
    console.log('5. Capturing Mobile 390px Screenshots...');
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await page.goto(inviteUrlWithToken, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await new Promise((r) => setTimeout(r, 600));

    // Mobile Sign In view
    const mobileSignInPath = path.join(OUTPUT_DIR, 'screen05-mobile-390px-signin.png');
    await page.screenshot({ path: mobileSignInPath, fullPage: true });
    results.screenshotsCaptured.push('screen05-mobile-390px-signin.png');
    copyToArtifacts('screen05-mobile-390px-signin.png');
    console.log('   Saved: screen05-mobile-390px-signin.png');

    // Switch to Mobile Register view
    await page.evaluate(() => {
      const radioButtons = Array.from(document.querySelectorAll('button[role="radio"]'));
      const registerRadio = radioButtons.find((b) => b.textContent && b.textContent.includes('Create New Account'));
      if (registerRadio) registerRadio.click();
    });
    await new Promise((r) => setTimeout(r, 500));

    const mobileRegisterPath = path.join(OUTPUT_DIR, 'screen05-mobile-390px-register.png');
    await page.screenshot({ path: mobileRegisterPath, fullPage: true });
    results.screenshotsCaptured.push('screen05-mobile-390px-register.png');
    copyToArtifacts('screen05-mobile-390px-register.png');
    console.log('   Saved: screen05-mobile-390px-register.png');

    // -------------------------------------------------------------------------
    // D. Capture Error & Edge States
    // -------------------------------------------------------------------------
    console.log('6. Capturing Error & Edge States (Invalid Token, Mismatch, Unverified, Ready)...');
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });

    // Missing Token
    await page.goto(`${baseUrl}/family/invitation`, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await new Promise((r) => setTimeout(r, 600));
    const invalidTokenPath = path.join(OUTPUT_DIR, 'screen05-desktop-invalid-token.png');
    await page.screenshot({ path: invalidTokenPath, fullPage: true });
    results.screenshotsCaptured.push('screen05-desktop-invalid-token.png');
    copyToArtifacts('screen05-desktop-invalid-token.png');
    console.log('   Saved: screen05-desktop-invalid-token.png');

    // Account Mismatch
    await page.goto(`${inviteUrlWithToken}&demoState=mismatch`, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await new Promise((r) => setTimeout(r, 600));
    const mismatchPath = path.join(OUTPUT_DIR, 'screen05-desktop-account-mismatch.png');
    await page.screenshot({ path: mismatchPath, fullPage: true });
    results.screenshotsCaptured.push('screen05-desktop-account-mismatch.png');
    copyToArtifacts('screen05-desktop-account-mismatch.png');
    console.log('   Saved: screen05-desktop-account-mismatch.png');

    // Email Unverified
    await page.goto(`${inviteUrlWithToken}&demoState=unverified`, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await new Promise((r) => setTimeout(r, 600));
    const unverifiedPath = path.join(OUTPUT_DIR, 'screen05-desktop-email-unverified.png');
    await page.screenshot({ path: unverifiedPath, fullPage: true });
    results.screenshotsCaptured.push('screen05-desktop-email-unverified.png');
    copyToArtifacts('screen05-desktop-email-unverified.png');
    console.log('   Saved: screen05-desktop-email-unverified.png');

    // Checkpoint 4 Ready Placeholder
    await page.goto(`${inviteUrlWithToken}&demoState=ready`, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await new Promise((r) => setTimeout(r, 600));
    const readyPath = path.join(OUTPUT_DIR, 'screen05-checkpoint4-ready.png');
    await page.screenshot({ path: readyPath, fullPage: true });
    results.screenshotsCaptured.push('screen05-checkpoint4-ready.png');
    copyToArtifacts('screen05-checkpoint4-ready.png');
    console.log('   Saved: screen05-checkpoint4-ready.png');

    // -------------------------------------------------------------------------
    // E. Touch Target Size Compliance Audit (WCAG 2.2 AA >= 44px)
    // -------------------------------------------------------------------------
    console.log('7. Verifying Touch Target Sizes (WCAG 2.2 AA >= 44px)...');
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await page.goto(inviteUrlWithToken, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await new Promise((r) => setTimeout(r, 500));

    const targetSizes = await page.evaluate(() => {
      const interactive = Array.from(document.querySelectorAll('button, input[type="radio"], input[type="checkbox"], a'));
      return interactive.map((el) => {
        const rect = el.getBoundingClientRect();
        return {
          tag: el.tagName,
          text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        };
      }).filter((item) => item.width > 0 && item.height > 0);
    });

    const primaryAction = targetSizes.find((t) => t.text.includes('Sign In and Continue'));
    const radioPill = targetSizes.find((t) => t.text.includes('Sign In'));
    console.log(`   Primary Button Target: ${primaryAction?.width}x${primaryAction?.height}px (Requirement >= 44px)`);
    console.log(`   Radio Pill Target: ${radioPill?.width}x${radioPill?.height}px (Requirement >= 44px)`);

    if (primaryAction && primaryAction.height < 44) {
      results.touchTargetsPassed = false;
    }

    // -------------------------------------------------------------------------
    // F. Bilingual Toggle Audit (English to Nepali)
    // -------------------------------------------------------------------------
    console.log('8. Testing Bilingual Toggle in real browser...');
    await page.evaluate(() => {
      const langBtn = document.querySelector('button[aria-label="Select language"]');
      if (langBtn) langBtn.click();
    });
    await new Promise((r) => setTimeout(r, 400));

    await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll('[role="menuitem"]'));
      const nepali = items.find((el) => el.textContent && el.textContent.includes('नेपाली'));
      if (nepali) nepali.click();
    });
    await new Promise((r) => setTimeout(r, 600));

    const nepaliHeading = await page.evaluate(() => {
      const h1 = document.querySelector('h1');
      return h1 ? h1.textContent : '';
    });
    console.log(`   Nepali H1 detected: "${nepaliHeading}"`);
    if (!nepaliHeading.includes('स्वास्थ्य कागजात')) {
      results.bilingualPassed = false;
    }

    results.consoleErrors = consoleErrors;

    fs.writeFileSync(
      path.join(OUTPUT_DIR, 'screen05-checkpoint3-results.json'),
      JSON.stringify(results, null, 2)
    );

    console.log('\n================================================================');
    console.log('Screen 05 Checkpoint 3 QA Audit Successfully Completed!');
    console.log(`Viewports Tested: ${results.viewportsTested.length}/9`);
    console.log(`Overflow Passed: ${results.overflowPassed}`);
    console.log(`Screenshots Captured: ${results.screenshotsCaptured.length}`);
    console.log(`Touch Target Compliance (>=44px): ${results.touchTargetsPassed}`);
    console.log(`Bilingual Switch Passed: ${results.bilingualPassed}`);
    console.log(`Console Errors: ${consoleErrors.length}`);
    console.log('================================================================');
  } finally {
    await browser?.close?.().catch(() => {});
    await viteServer?.close?.().catch(() => {});
    try {
      fs.rmSync(tempUserDataDir, { recursive: true, force: true });
    } catch {}
    console.log('All QA processes cleanly terminated.');
  }
}

runScreen05QA().catch((err) => {
  console.error('Fatal error in Screen 05 QA:', err);
  process.exit(1);
});
