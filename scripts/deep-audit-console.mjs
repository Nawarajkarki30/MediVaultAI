import puppeteer from 'puppeteer-core';

async function deepAuditConsole() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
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
  await page.setViewport({ width: 440, height: 956, isMobile: true, hasTouch: true });

  const consoleEvents = [];
  const pageErrors = [];

  page.on('console', (msg) => {
    consoleEvents.push({
      type: msg.type(),
      text: msg.text(),
      location: msg.location(),
    });
  });

  page.on('pageerror', (err) => {
    pageErrors.push({
      message: err.message,
      stack: err.stack,
    });
  });

  console.log('1. Loading /patient/explanations?mode=3d-body...');
  await page.goto('http://localhost:5173/patient/explanations?mode=3d-body', {
    waitUntil: 'networkidle0',
  });
  await new Promise((r) => setTimeout(r, 4000));

  console.log('2. Switching mode to Normal Explanation...');
  const normalBtn = await page.$('button[role="radio"][aria-checked="false"]');
  if (normalBtn) await normalBtn.click();
  await new Promise((r) => setTimeout(r, 1500));

  console.log('3. Switching back to 3D Body...');
  const body3dBtn = await page.$('button[role="radio"][aria-checked="false"]');
  if (body3dBtn) await body3dBtn.click();
  await new Promise((r) => setTimeout(r, 1500));

  console.log('4. Clicking organ chips...');
  const chips = await page.$$('button[aria-pressed]');
  if (chips.length > 0) {
    await chips[1]?.click();
    await new Promise((r) => setTimeout(r, 1000));
  }

  console.log('5. Clicking 3D Canvas / drag touch...');
  const canvas = await page.$('canvas');
  if (canvas) {
    const box = await canvas.boundingBox();
    if (box) {
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      await new Promise((r) => setTimeout(r, 500));
    }
  }

  console.log('6. Resizing viewport...');
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await new Promise((r) => setTimeout(r, 1000));
  await page.setViewport({ width: 1440, height: 900, isMobile: false });
  await new Promise((r) => setTimeout(r, 1000));

  console.log('\n=== TOTAL CONSOLE EVENTS COLLECTED ===');
  const errors = consoleEvents.filter((c) => c.type === 'error');
  const warnings = consoleEvents.filter((c) => c.type === 'warning');

  console.log(`Errors count: ${errors.length}`);
  console.log(JSON.stringify(errors, null, 2));

  console.log(`Warnings count: ${warnings.length}`);
  console.log(JSON.stringify(warnings, null, 2));

  console.log(`PageErrors count: ${pageErrors.length}`);
  console.log(JSON.stringify(pageErrors, null, 2));

  await browser.close();
}

deepAuditConsole().catch(console.error);

