import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function testRealSync() {
    const testUrl = "https://tele-libre.buzz/en-vivo/tn/";
    console.log("🚀 Iniciando Test Real para TN...");

    // Importar las funciones del servidor sería complejo por dependencias, así que replicamos la lógica exacta
    const userDataDir = path.join(__dirname, "browser_data", "telelibre_test_real");
    const browserContext = await chromium.launchPersistentContext(userDataDir, {
      headless: false,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const m3u8Set = new Set();
    browserContext.on('request', req => {
      const u = req.url();
      if (u.includes('.m3u8') || u.includes('.mpd')) m3u8Set.add(u);
    });

    const page = await browserContext.newPage();
    await page.goto(testUrl, { waitUntil: 'load', timeout: 60000 });

    console.log("🖱️ Simulando clic de activación...");
    await page.mouse.click(640, 360).catch(() => {});
    await new Promise(r => setTimeout(r, 10000));

    const stream = Array.from(m3u8Set).find(u => u.includes('.m3u8')) || "";
    console.log("Stream detectado:", stream);

    if (stream) {
        const data = {
            title: "TN en VIVO (Test)",
            source_page_url: testUrl,
            playable_url: stream,
            category: "Canales Argentinos",
            type: "live",
            published: true,
            is_live: true
        };
        const { error } = await supabase.from('titles').upsert([data], { onConflict: 'source_page_url' });
        if (error) console.error("Error al guardar:", error.message);
        else console.log("✅ Canal guardado correctamente en Supabase.");
    } else {
        console.log("❌ No se detectó stream. El scraper sigue teniendo problemas con este canal.");
    }

    await browserContext.close();
}

testRealSync();
