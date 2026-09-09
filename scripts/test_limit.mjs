import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function test() {
    console.log("🔍 Consultando los primeros 1000 títulos (ordenados por título)...");
    const { data: first1000 } = await supabase
        .from('titles')
        .select('title')
        .order('title', { ascending: true })
        .limit(1000);

    const hasXMen = first1000.some(t => t.title.toLowerCase().includes('x-men'));
    console.log(`¿X-Men está en los primeros 1000? ${hasXMen ? 'SÍ' : 'NO'}`);

    if (!hasXMen) {
        console.log("🔍 Consultando todos los títulos (con límite 2000)...");
        const { data: all } = await supabase
            .from('titles')
            .select('title')
            .order('title', { ascending: true })
            .limit(2000);

        const hasXMenAll = all.some(t => t.title.toLowerCase().includes('x-men'));
        console.log(`¿X-Men está en los primeros 2000? ${hasXMenAll ? 'SÍ' : 'NO'}`);
    }
}

test();
