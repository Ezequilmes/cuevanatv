import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function extractorTeleLibre(url) {
  let browserContext = null;
  const m3u8Set = new Set();
  const iframesCapturados = [];

  const extStreamDetector = path.join(__dirname, "extensions", "stream-detector", "src");
  const userDataDir = path.join(__dirname, "browser_data", "telelibre_test_session");

  const logic = async () => {
    console.log(`🔍 [TeleLibre] Extracción Profunda: ${url}`);

    const launchArgs = [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--window-size=1280,720',
        '--disable-blink-features=AutomationControlled'
    ];

    if (fs.existsSync(path.join(extStreamDetector, "manifest.json"))) {
        console.log("Cargando extensión...");
        launchArgs.push(`--disable-extensions-except=${extStreamDetector}`);
        launchArgs.push(`--load-extension=${extStreamDetector}`);
    } else {
        console.log("Extensión no encontrada en:", path.join(extStreamDetector, "manifest.json"));
    }

    browserContext = await chromium.launchPersistentContext(userDataDir, {
      headless: true, // Cambiado a true para el test
      args: launchArgs
    });

    browserContext.on('request', req => {
      const u = req.url();
      const isStream = (u.includes('.m3u8') || u.includes('.m3u') || u.includes('.mpd') || u.includes('master') || u.includes('playlist'));
      if (isStream && !u.toLowerCase().includes('ads') && !u.includes('analytics')) {
        console.log(`   🎯 [RED] Stream detectado: ${u.substring(0, 80)}...`);
        m3u8Set.add(u);
      }
    });

    const page = await browserContext.newPage();

    // Bloqueo de popups
    page.on('popup', p => {
        console.log("Popup detectado y cerrado");
        p.close().catch(() => {});
    });

    console.log("🌐 Cargando canal...");
    await page.goto(url, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(10000);

    const getIframes = async () => {
        const srcs = await page.evaluate(() => {
            return Array.from(document.querySelectorAll('iframe'))
                .map(f => f.src)
                .filter(s => s && s.startsWith('http') && !s.includes('ads') && !s.includes('google'));
        });
        srcs.forEach(s => { if(!iframesCapturados.includes(s)) iframesCapturados.push(s); });
    };

    await getIframes();

    if (m3u8Set.size === 0) {
        console.log("🖱️ Intentando activar reproductor...");
        await page.mouse.click(640, 360).catch(() => {});
        await page.waitForTimeout(5000);
        await getIframes();

        if (m3u8Set.size === 0) {
            console.log("   📡 Probando selectores de servidores...");
            const selectors = ['button', '.opcion', '.btn-server', 'li[onclick*="player"]', 'a.btn-success'];
            for (const sel of selectors) {
                if (m3u8Set.size > 0) break;
                try {
                    const btns = await page.locator(sel).all();
                    for (const btn of btns.slice(0, 2)) {
                        if (m3u8Set.size > 0) break;
                        const txt = await btn.innerText().catch(() => "");
                        console.log(`      -> Intentando clic en: ${txt.trim()}`);
                        await btn.click({ force: true }).catch(() => {});
                        await page.waitForTimeout(5000);
                        await getIframes();
                    }
                } catch(e) {}
            }
        }
    }

    const titleLimpio = await page.evaluate(() => {
      const h1 = document.querySelector('h1');
      return h1 ? h1.innerText.trim() : document.title.trim();
    }).catch(() => "Canal");

    const streamFinal = Array.from(m3u8Set)[0] || iframesCapturados[0] || "";

    console.log("Resultado final:", {
        title: titleLimpio,
        playable_url: streamFinal,
        streams: Array.from(m3u8Set).length,
        iframes: iframesCapturados.length
    });
  };

  await logic();
  await browserContext.close();
}

extractorTeleLibre("https://tele-libre.buzz/en-vivo/telefe/");
