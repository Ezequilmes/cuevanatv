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

async function repair() {
    console.log("🚀 Iniciando reparación de Base de Datos para Series Web...");

    // 1. Corregir el 'type' de 'series' a 'Series Web'
    const { data: misclassified, error: err1 } = await supabase
        .from('titles')
        .update({ type: 'Series Web' })
        .eq('type', 'series');

    if (err1) {
        console.error("❌ Error actualizando tipos:", err1.message);
    } else {
        console.log("✅ Tipos actualizados de 'series' a 'Series Web'.");
    }

    // 2. Identificar series sin capítulos
    const { data: allSeries, error: err2 } = await supabase
        .from('titles')
        .select('id, title')
        .eq('type', 'Series Web');

    if (err2) {
        console.error("❌ Error obteniendo series:", err2.message);
        return;
    }

    console.log(`📊 Analizando capítulos para ${allSeries.length} series...`);

    let emptyCount = 0;
    for (const serie of allSeries) {
        const { count, error: err3 } = await supabase
            .from('servers')
            .select('id', { count: 'exact', head: true })
            .eq('title_id', serie.id);

        if (err3) continue;

        if (count === 0) {
            console.warn(`⚠️ Serie vacía detectada: "${serie.title}" (ID: ${serie.id})`);
            // Aquí podríamos marcarlas como no publicadas o eliminarlas si prefieres.
            // Por ahora solo las reportamos.
            emptyCount++;
        }
    }

    console.log(`🏁 Reparación finalizada. Series vacías encontradas: ${emptyCount}`);
}

repair();
