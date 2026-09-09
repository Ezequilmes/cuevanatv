import { chromium } from 'playwright';

async function testAgenda() {
  const url = "https://streamtp-golden1.click/eventos.html";
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  console.log(`🌐 Navegando a ${url}...`);
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(5000);

    const data = await page.evaluate(() => {
      const inputs = document.querySelectorAll('input.iframe-link');
      const eventNames = document.querySelectorAll('.event-name');
      const dataTitles = Array.from(document.querySelectorAll('[data-title]')).map(el => el.getAttribute('data-title'));

      return {
        inputsCount: inputs.length,
        eventNamesCount: eventNames.length,
        dataTitlesCount: dataTitles.length,
        sampleInput: inputs[0] ? inputs[0].value : 'none',
        sampleEventName: eventNames[0] ? eventNames[0].innerText : 'none'
      };
    });

    console.log("Resultados:", data);
  } catch (e) {
    console.error("Error:", e.message);
  } finally {
    await browser.close();
  }
}

testAgenda();
