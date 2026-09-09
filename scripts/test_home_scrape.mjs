import { chromium } from 'playwright';

async function testHome() {
    const url = "https://tele-libre.buzz/";
    console.log(`🌐 Navegando a ${url}...`);
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    try {
        await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
        await new Promise(r => setTimeout(r, 5000));

        const listaInicial = await page.evaluate(() => {
          const results = [];
          const links = Array.from(document.querySelectorAll('a'))
              .filter(a => a.href && (a.href.includes('/en-vivo/') || a.href.includes('/canal/')) && !a.href.includes('tele-libre.buzz/en-vivo/$'));

          links.forEach(link => {
            const img = link.querySelector('img');
            const title = img?.alt?.trim() || link.innerText.trim();
            if (title && title.length > 2 && !link.href.includes('whatsapp') && !link.href.includes('facebook')) {
              results.push({ title: title, source_page_url: link.href.trim() });
            }
          });
          return results;
        });

        console.log(`📊 TOTAL DETECTADO: ${listaInicial.length}`);
        if (listaInicial.length > 0) {
            console.log("Muestra:", listaInicial.slice(0, 3));
        }
    } catch (e) {
        console.error("Error:", e.message);
    } finally {
        await browser.close();
    }
}

testHome();
