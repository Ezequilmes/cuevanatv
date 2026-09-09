import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function investigate() {
    console.log("🔍 Buscando 'X-Men' en Supabase...");
    const { data, error } = await supabase
        .from('titles')
        .select('*')
        .ilike('title', '%X-Men%');

    if (error) {
        console.error("❌ Error en Supabase:", error.message);
        return;
    }

    if (!data || data.length === 0) {
        console.log("❓ No se encontraron títulos con 'X-Men'.");
    } else {
        console.log(`✅ Encontrados ${data.length} títulos:`);
        data.forEach(t => {
            console.log(`- [${t.id}] Título: ${t.title} | Tipo: ${t.type} | Cat: ${t.category} | Publicado: ${t.published} | is_live: ${t.is_live}`);
        });
    }
}

investigate();
