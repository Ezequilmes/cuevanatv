import { chromium } from 'playwright';

async function test247() {
    const url = "https://streamtp-golden1.click/index.html";
    console.log(`🌐 Navegando a ${url}...`);
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    try {
        await page.goto(url, { waitUntil: "load", timeout: 60000 });
        await new Promise(r => setTimeout(r, 5000));

        const html = await page.content();

        console.log("--- Búsqueda de objeto 'channels' ---");
        const channelsMatch = html.match(/const\s+channels\s*=\s*({[\s\S]*?});/);
        console.log("Match 'const channels':", !!channelsMatch);

        const fallbackMatch = html.match(/var\s+channels\s*=\s*({[\s\S]*?});/);
        console.log("Match 'var channels':", !!fallbackMatch);

        if (channelsMatch || fallbackMatch) {
            const content = (channelsMatch || fallbackMatch)[1];
            console.log("Primeros 100 caracteres del contenido:", content.substring(0, 100));
        }

        console.log("\n--- Búsqueda de elementos DOM (Lógica Respaldo) ---");
        const domResults = await page.evaluate(() => {
            const results = [];
            const bloquesCanales = Array.from(document.querySelectorAll('div.card-body, .card, div.channel-card, li, .col-md-3'));
            return {
                bloquesCount: bloquesCanales.length,
                sampleText: bloquesCanales[0] ? bloquesCanales[0].innerText.substring(0, 50) : 'none'
            };
        });
        console.log("Resultados DOM:", domResults);

    } catch (e) {
        console.error("Error:", e.message);
    } finally {
        await browser.close();
    }
}

test247();
