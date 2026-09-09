import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function fixPosters() {
    console.log("🛠️ Limpiando URLs de posters (eliminando doble barra)...");
    const { data: titles, error } = await supabase
        .from('titles')
        .select('id, poster_url')
        .like('poster_url', '%//%');

    if (error) throw error;
    console.log(`Encontrados ${titles.length} títulos con posibles problemas.`);

    let fixed = 0;
    for (const t of titles) {
        if (!t.poster_url) continue;
        // Solo corregir si tiene // después de original/ o w500/ etc.
        const clean = t.poster_url.replace(/original\/\//g, 'original/').replace(/w500\/\//g, 'w500/');
        if (clean !== t.poster_url) {
            await supabase.from('titles').update({ poster_url: clean }).eq('id', t.id);
            fixed++;
        }
    }
    console.log(`✅ Se corrigieron ${fixed} posters.`);
}

fixPosters();
