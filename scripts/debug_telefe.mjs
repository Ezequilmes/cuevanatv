import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function run() {
    const url = "https://tele-libre.buzz/en-vivo/telefe/";
    console.log(`🔍 Debugging Telefe: ${url}`);

    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    const streams = [];
    page.on('request', req => {
        const u = req.url();
        if (u.includes('.m3u8') || u.includes('.mpd')) {
            console.log(`🎯 RED: ${u.substring(0, 60)}...`);
            streams.push(u);
        }
    });

    await page.goto(url, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(10000);

    const iframes = await page.evaluate(() => Array.from(document.querySelectorAll('iframe')).map(f => f.src));
    console.log("Iframes:", iframes);

    if (streams.length === 0) {
        console.log("Intentando clic...");
        await page.mouse.click(640, 360);
        await page.waitForTimeout(10000);
    }

    console.log(`Final streams: ${streams.length}`);
    await browser.close();
}

run();
