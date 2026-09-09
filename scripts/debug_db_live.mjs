import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function debugDB() {
    console.log("🔍 Buscando canales argentinos en la DB...");

    // 1. Buscar por categoría exacta
    const { data: catMatch, count: catCount } = await supabase
        .from('titles')
        .select('*', { count: 'exact' })
        .eq('category', 'Canales Argentinos');

    console.log(`- Por categoría 'Canales Argentinos': ${catCount}`);
    if (catMatch && catMatch.length > 0) {
        console.log("  Ejemplo:", catMatch[0].title, "| URL:", catMatch[0].source_page_url);
    }

    // 2. Buscar por tipo 'live'
    const { data: typeMatch, count: typeCount } = await supabase
        .from('titles')
        .select('*', { count: 'exact' })
        .eq('type', 'live');

    console.log(`- Por tipo 'live': ${typeCount}`);

    // 3. Buscar cualquier título que contenga 'Telefe'
    const { data: telefeMatch } = await supabase
        .from('titles')
        .select('*')
        .ilike('title', '%Telefe%');

    console.log(`- Títulos con 'Telefe': ${telefeMatch?.length || 0}`);
    if (telefeMatch && telefeMatch.length > 0) {
        telefeMatch.forEach(t => console.log(`  > ${t.title} | Cat: ${t.category} | Type: ${t.type}`));
    }
}

debugDB();
