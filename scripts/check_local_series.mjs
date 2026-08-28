import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function check() {
    const { data: allSeries } = await supabase.from('titles').select('id, title').eq('type', 'series');
    console.log(`🔍 Revisando capítulos de ${allSeries?.length || 0} series locales...`);

    for (const s of allSeries || []) {
        const { count } = await supabase.from('servers').select('id', { count: 'exact', head: true }).eq('title_id', s.id);
        if (count === 0) {
            console.log(`⚠️ Serie local con 0 capítulos: ${s.title}`);
        }
    }
}

check();
