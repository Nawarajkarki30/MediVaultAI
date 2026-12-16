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

async function runFinalQA() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const targetBase = 'http://localhost:5173/patient/explanations';

  console.log('Launching browser for comprehensive Screen 02 QA...');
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

  // Seed demo session so protected patient route /patient/explanations opens directly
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

  const viewportsToCapture = [
    { name: 'screen02-final-desktop-1440px-3d', width: 1440, height: 900, isMobile: false, mode: '3d-body' },
    { name: 'screen02-final-desktop-1440px-normal', width: 1440, height: 900, isMobile: false, mode: 'normal' },
    { name: 'screen02-final-mobile-390px-3d', width: 390, height: 844, isMobile: true, mode: '3d-body' },
    { name: 'screen02-final-mobile-390px-normal', width: 390, height: 844, isMobile: true, mode: 'normal' },
    { name: 'screen02-final-mobile-440px-3d', width: 440, height: 956, isMobile: true, mode: '3d-body' },
    { name: 'screen02-final-mobile-440px-normal', width: 440, height: 956, isMobile: true, mode: 'normal' },
  ];

  const responsiveWidthsToCheck = [320, 375, 430, 768, 1024, 1920];
  const auditResults = [];

  for (const vp of viewportsToCapture) {
    console.log(`\nTesting & capturing ${vp.name} (${vp.width}x${vp.height}, mode: ${vp.mode})...`);
    await page.setViewport({
      width: vp.width,
      height: vp.height,
      isMobile: vp.isMobile,
      hasTouch: vp.isMobile,
    });

    const url = `${targetBase}?mode=${vp.mode}`;
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });

    if (vp.mode === '3d-body') {
      // Allow 3D models and shaders to complete render
      await new Promise((r) => setTimeout(r, 4500));
    } else {
      await new Promise((r) => setTimeout(r, 1500));
    }

    // Check for horizontal overflow
    const overflowCheck = await page.evaluate(() => {
      return {
        bodyScrollWidth: document.body.scrollWidth,
        windowInnerWidth: window.innerWidth,
        hasHorizontalOverflow: document.body.scrollWidth > window.innerWidth,
      };
    });

    const shotPath = path.join(OUTPUT_DIR, `${vp.name}.png`);
    await page.screenshot({ path: shotPath, fullPage: vp.isMobile });
    console.log(`✓ Saved screenshot: ${shotPath}`);

    auditResults.push({
      viewport: vp.name,
      dimensions: `${vp.width}x${vp.height}`,
      mode: vp.mode,
      overflow: overflowCheck,
    });
  }

  // Check additional responsive widths for layout stability & horizontal overflow
  for (const width of responsiveWidthsToCheck) {
    const isMobile = width < 768;
    const height = isMobile ? 800 : 900;
    console.log(`\nChecking layout at ${width}px width...`);
    await page.setViewport({ width, height, isMobile, hasTouch: isMobile });
    await page.goto(`${targetBase}?mode=3d-body`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 1500));

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.body.scrollWidth,
      innerWidth: window.innerWidth,
      hasOverflow: document.body.scrollWidth > window.innerWidth,
    }));

    auditResults.push({
      testType: 'responsive-breakpoint-check',
      width,
      overflow,
    });
  }

  await browser.close();

  const auditPath = path.join(OUTPUT_DIR, 'screen02-final-qa-results.json');
  fs.writeFileSync(
    auditPath,
    JSON.stringify({ auditResults, consoleErrors, totalErrors: consoleErrors.length }, null, 2)
  );
  console.log(`\nAudit results written to: ${auditPath}`);
  console.log(`Total console errors during audit: ${consoleErrors.length}`);
}

runFinalQA().catch((err) => {
  console.error('Final QA failed:', err);
  process.exit(1);
});
