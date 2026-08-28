import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function cleanup() {
    console.log("🏁 Limpieza final de tipos...");

    // 1. Asegurar que todo lo que diga 'Series Web' sea realmente de PelisPanda o similar web
    const { data: webSeries } = await supabase.from('titles').select('id, title, source_page_url').eq('type', 'Series Web');

    for (const s of webSeries || []) {
        if (s.source_page_url && (s.source_page_url.includes('series://') || s.source_page_url.includes('local://'))) {
            console.log(`♻️ Moviendo de vuelta a 'series' (Local): ${s.title}`);
            await supabase.from('titles').update({ type: 'series' }).eq('id', s.id);
        }
    }

    // 2. Asegurar que todo lo que diga 'series' (local) no sea de PelisPanda
    const { data: localSeries } = await supabase.from('titles').select('id, title, source_page_url').eq('type', 'series');

    for (const s of localSeries || []) {
        if (s.source_page_url && s.source_page_url.includes('pelispanda.org')) {
            console.log(`♻️ Moviendo a 'Series Web' (Web): ${s.title}`);
            await supabase.from('titles').update({ type: 'Series Web' }).eq('id', s.id);
        }
    }

    console.log("✅ Base de Datos sincronizada correctamente.");
}

cleanup();
