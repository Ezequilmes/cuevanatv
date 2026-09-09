import "dotenv/config";
import { chromium } from "playwright";
import { createClient } from "@supabase/supabase-js";
import path from "path";
import { fileURLToPath } from "url";
import fs from 'fs';
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const BROWSER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36";
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const withTimeout = (promise, ms, taskName) => {
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error(`[TIMEOUT] ${taskName} excedió los ${ms}ms`)), ms)
  );
  return Promise.race([promise, timeout]);
};

function normalizeSourceUrl(raw) {
    if (!raw) return null;
    try {
        let u = raw.trim();
        if (/^https?:\/\//i.test(u)) {
            const obj = new URL(u);
            const host = obj.hostname.toLowerCase();
            let pathname = obj.pathname.replace(/\/+$/, '');
            if (!pathname) pathname = '/';
            return `${obj.protocol}//${host}${pathname}`.toLowerCase();
        }
        return u.replace(/\/+$/, '').toLowerCase();
    } catch (e) {
        return raw.replace(/\/+$/, '').toLowerCase();
    }
}

function cleanUrl(rawUrl, isLive = false) {
    if (!rawUrl) return "";
    return rawUrl; // Simplificado para el debug
}

async function extractorTeleLibre(url) {
  let browserContext = null;
  const m3u8Set = new Set();
  const iframesCapturados = [];

  const extStreamDetector = path.join(__dirname, "extensions", "stream-detector", "src");
  const userDataDir = path.join(__dirname, "browser_data", "telelibre_debug_session");

  const logic = async () => {
    console.log(`🔍 [TeleLibre] Extracción Profunda: ${url}`);

    const launchArgs = [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--window-size=1280,720',
        '--disable-blink-features=AutomationControlled'
    ];

    browserContext = await chromium.launchPersistentContext(userDataDir, {
      headless: false,
      args: launchArgs
    });

    const page = await browserContext.newPage();

    browserContext.on('request', req => {
      const u = req.url();
      const isStream = (u.includes('.m3u8') || u.includes('.m3u') || u.includes('.mpd') || u.includes('master') || u.includes('playlist'));
      if (isStream && !u.toLowerCase().includes('ads') && !u.includes('analytics')) {
        console.log(`   🎯 [RED] Stream detectado: ${u}`);
        m3u8Set.add(u);
      }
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
    }

    const titleLimpio = await page.evaluate(() => {
      const h1 = document.querySelector('h1');
      return h1 ? h1.innerText.trim() : document.title;
    }).catch(() => "Canal TeleLibre");

    const streamFinal = Array.from(m3u8Set)[0] || iframesCapturados[0] || "";

    return {
      source_page_url: url,
      title: titleLimpio,
      playable_url: streamFinal,
      m3u8_links: Array.from(m3u8Set),
      iframe_srcs: iframesCapturados
    };
  };

  try {
    return await withTimeout(logic(), 120000, "extractorTeleLibre");
  } catch (err) {
    console.error(`🚫 Error en extractorTeleLibre:`, err.message);
    return null;
  } finally {
    if (browserContext) await browserContext.close().catch(() => {});
  }
}

async function runTest() {
  const url = "https://tele-libre.buzz/";
  console.log("🚀 Iniciando prueba de Canales Argentinos...");

  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });

  const links = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('a'))
      .filter(a => a.href && (a.href.includes('/en-vivo/') || a.href.includes('/canal/')))
      .map(a => a.href);
  });

  console.log(`Encontrados ${links.length} links.`);
  await browser.close();

  if (links.length > 0) {
    const testLink = links[0];
    console.log(`Probando primer link: ${testLink}`);
    const data = await extractorTeleLibre(testLink);
    console.log("Resultado:", JSON.stringify(data, null, 2));
  }
}

runTest().catch(console.error);
