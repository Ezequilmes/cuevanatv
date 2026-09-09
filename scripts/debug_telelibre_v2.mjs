import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function debugChannel(targetUrl) {
    console.log(`\n🔍 Probando Canal: ${targetUrl}`);
    const m3u8Set = new Set();
    const browser = await chromium.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();

    page.on('request', req => {
        const u = req.url();
        if (u.includes('.m3u8') || u.includes('.mpd') || u.includes('master.m3u8') || u.includes('index.m3u8') || u.includes('playlist.m3u8')) {
            if (!u.includes('ads') && !u.includes('analytics')) {
                console.log(`   🎯 [RED] Stream detectado: ${u}`);
                m3u8Set.add(u);
            }
        }
    });

    try {
        console.log("🌐 Cargando página...");
        await page.goto(targetUrl, { waitUntil: 'load', timeout: 60000 });
        console.log("Esperando 15s para carga de video...");
        await page.waitForTimeout(15000);

        const iframes = await page.evaluate(() => {
            return Array.from(document.querySelectorAll('iframe')).map(f => ({
                src: f.src,
                width: f.width,
                height: f.height,
                id: f.id,
                class: f.className
            }));
        });
        console.log(`Iframes encontrados: ${iframes.length}`);
        iframes.forEach(f => console.log(`  - ${f.src} (${f.width}x${f.height}) ID:${f.id} CLS:${f.class}`));

        if (m3u8Set.size === 0) {
            console.log("❌ No se detectaron streams. Intentando clics en posibles reproductores...");

            // Intentar encontrar el iframe del player
            const playerIframe = iframes.find(f => f.src.includes('embed') || f.src.includes('player') || f.src.includes('stream'));
            if (playerIframe) {
                console.log("   🎯 Iframe de video detectado. Intentando clic...");
                // En Playwright podemos acceder a frames
                const frame = page.frames().find(f => f.url().includes(playerIframe.src) || playerIframe.src.includes(f.url()));
                if (frame) {
                    await frame.click('body', { position: { x: 300, y: 200 }, force: true }).catch(() => {});
                }
            } else {
                await page.mouse.click(640, 360).catch(() => {});
            }

            await page.waitForTimeout(10000);
        }

        console.log(`Final: Streams detectados: ${m3u8Set.size}`);

        const html = await page.content();
        fs.writeFileSync(path.join(__dirname, 'telelibre_debug_dump.html'), html);

    } catch (e) {
        console.error("Error:", e.message);
    } finally {
        await browser.close();
    }
}

async function run() {
    // Probamos con un canal que sabemos que está en la home
    await debugChannel("https://tele-libre.buzz/en-vivo/telefe/");
}

run();
