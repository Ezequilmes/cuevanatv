import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function restore() {
    console.log("🔄 Restaurando tipos para series locales...");

    // 1. Buscamos series que marcamos como 'Series Web' pero que son locales
    // Las locales tienen source_page_url que empieza con 'series://'
    const { data: locals, error } = await supabase
        .from('titles')
        .select('id, title, source_page_url')
        .eq('type', 'Series Web')
        .or('source_page_url.ilike.series://%,source_page_url.ilike.local://%');

    if (error) {
        console.error("❌ Error buscando series:", error.message);
        return;
    }

    if (!locals || locals.length === 0) {
        console.log("✅ No se encontraron series locales mal clasificadas.");
        return;
    }

    console.log(`📝 Encontradas ${locals.length} series locales para restaurar.`);

    const ids = locals.map(l => l.id);

    // 2. Restauramos el tipo a 'series' para estas series
    const { error: updError } = await supabase
        .from('titles')
        .update({ type: 'series' })
        .in('id', ids);

    if (updError) {
        console.error("❌ Error restaurando tipos:", updError.message);
    } else {
        console.log("✅ Series locales restauradas correctamente a tipo 'series'.");
        locals.forEach(l => console.log(`   - ${l.title}`));
    }
}

restore();
