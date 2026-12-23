// 开发用：把插画校样页截成 PNG。用法：node tools/shot-sheet.js [only] [outName]
const path = require('path');
const { chromium } = require('playwright-core');
(async () => {
  const onlyArg = process.argv[2] || '';
  const only = onlyArg === 'all' ? '' : onlyArg;
  const outName = path.basename(process.argv[3] || 'illustrations-all.png');
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--allow-file-access-from-files']
  });
  const page = await browser.newPage({ viewport: { width: 1320, height: 900 }, deviceScaleFactor: 1 });
  page.on('pageerror', (err) => console.error('[pageerror]', err.message));
  page.on('console', (msg) => { if (msg.type() === 'error') console.error('[console]', msg.text()); });
  const url = 'file:///' + path.resolve(__dirname, 'illustration-sheet.html').replace(/\\/g, '/') + (only ? '?only=' + encodeURIComponent(only) : '');
  await page.goto(url);
  await page.waitForTimeout(350);
  const out = path.resolve(__dirname, '..', 'docs', 'screenshots', outName);
  await page.screenshot({ path: out, fullPage: true });
  console.log(out);
  await browser.close();
})();
