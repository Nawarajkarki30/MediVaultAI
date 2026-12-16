import puppeteer from 'puppeteer-core';

async function checkConsole() {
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

  const consoleLogs = [];
  const pageErrors = [];
  const requestFailures = [];

  page.on('console', (msg) => {
    consoleLogs.push({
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

  page.on('requestfailed', (req) => {
    requestFailures.push({
      url: req.url(),
      failure: req.failure()?.errorText,
    });
  });

  console.log('Navigating to http://localhost:5173/patient/explanations?mode=3d-body...');
  try {
    await page.goto('http://localhost:5173/patient/explanations?mode=3d-body', {
      waitUntil: 'networkidle0',
      timeout: 30000,
    });
    // Wait an additional 4 seconds for GLTF loads and render cycle
    await new Promise((r) => setTimeout(r, 4000));
  } catch (e) {
    console.error('Navigation error:', e);
  }

  console.log('\n--- PAGE ERRORS ---');
  console.log(JSON.stringify(pageErrors, null, 2));

  console.log('\n--- REQUEST FAILURES ---');
  console.log(JSON.stringify(requestFailures, null, 2));

  console.log('\n--- CONSOLE ERRORS & WARNINGS ---');
  const errorsAndWarnings = consoleLogs.filter(
    (l) => l.type === 'error' || l.type === 'warning'
  );
  console.log(JSON.stringify(errorsAndWarnings, null, 2));

  console.log('\n--- ALL CONSOLE LOGS ---');
  console.log(JSON.stringify(consoleLogs, null, 2));

  await browser.close();
}

checkConsole().catch(console.error);

