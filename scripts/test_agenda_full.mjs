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
      const results = [];
      const inputs = document.querySelectorAll('input.iframe-link');

      inputs.forEach(input => {
          const container = input.closest('.card-body, tr, div');
          const badge = container ? container.querySelector('.badge-server, span.meta-badge.badge-server') : null;
          const eventName = container ? container.querySelector('.event-name') : null;

          results.push({
              url: input.value,
              badge: badge ? badge.textContent : 'no badge',
              eventName: eventName ? eventName.textContent : 'no name'
          });
      });

      return results;
    });

    console.log("Muestra de 5 resultados:", data.slice(0, 5));
  } catch (e) {
    console.error("Error:", e.message);
  } finally {
    await browser.close();
  }
}

testAgenda();
