import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function debugHome() {
    const url = "https://tele-libre.buzz/";
    console.log(`🔍 Probando Home: ${url}`);
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });

    const links = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('a')).map(a => ({
            href: a.href,
            text: a.innerText.trim(),
            hasImg: !!a.querySelector('img'),
            imgAlt: a.querySelector('img')?.alt
        }));
    });

    const filtered = links.filter(l => l.href && (l.href.includes('/en-vivo/') || l.href.includes('/canal/')));

    console.log(`Total links: ${links.length}`);
    console.log(`Filtered links: ${filtered.length}`);
    if (filtered.length > 0) {
        console.log("Ejemplos:", filtered.slice(0, 5));
    } else {
        console.log("DOM Snippet:", await page.evaluate(() => document.body.innerHTML.substring(0, 1000)));
    }

    await browser.close();
}

async function debugChannel(targetUrl) {
    console.log(`\n🔍 Probando Canal: ${targetUrl}`);
    const m3u8Set = new Set();
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    page.on('request', req => {
        const u = req.url();
        if (u.includes('.m3u8') || u.includes('.mpd') || u.includes('master.m3u8')) {
            m3u8Set.add(u);
        }
    });

    try {
        await page.goto(targetUrl, { waitUntil: 'load', timeout: 60000 });
        console.log("Esperando carga de video...");
        await page.waitForTimeout(15000);

        if (m3u8Set.size === 0) {
            console.log("❌ No se detectaron streams automáticamente. Intentando clics...");
            await page.mouse.click(640, 360);
            await page.waitForTimeout(10000);
        }

        console.log(`Streams detectados: ${m3u8Set.size}`);
        m3u8Set.forEach(s => console.log(`  🎯 ${s}`));

        if (m3u8Set.size === 0) {
            const html = await page.content();
            fs.writeFileSync(path.join(__dirname, 'telelibre_dump.html'), html);
            console.log("📄 DOM capturado en telelibre_dump.html");

            const iframes = await page.evaluate(() => Array.from(document.querySelectorAll('iframe')).map(f => f.src));
            console.log("Iframes detectados:", iframes);
        }
    } catch (e) {
        console.error("Error:", e.message);
    } finally {
        await browser.close();
    }
}

async function run() {
    await debugHome();
    // Probamos con Telefe o similar si encontramos uno, o forzamos uno conocido.
    await debugChannel("https://tele-libre.buzz/en-vivo/telefe-en-vivo-online/");
}

run();
