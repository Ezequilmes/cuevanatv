import { chromium } from 'playwright';

async function dumpHtml() {
  const url = "https://streamtp-golden1.click/eventos.html";
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  try {
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForTimeout(5000);
    const html = await page.evaluate(() => {
        // Grab a few elements around the first iframe-link
        const input = document.querySelector('input.iframe-link');
        if (!input) return "No input found";
        return input.parentElement.parentElement.outerHTML;
    });
    console.log(html);
  } finally {
    await browser.close();
  }
}
dumpHtml();
