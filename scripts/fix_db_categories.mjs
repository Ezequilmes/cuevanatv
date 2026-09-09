import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function fixCategories() {
    console.log("🛠️ Iniciando reparación de categorías...");

    // 1. Restaurar 'T' -> 'Canales Argentinos'
    const { error: err1 } = await supabase
        .from('titles')
        .update({ category: 'Canales Argentinos' })
        .eq('category', 'T');

    if (err1) console.error("Error err1:", err1.message);
    else console.log("✅ Categoría 'T' restaurada a 'Canales Argentinos'.");

    // 2. Restaurar 'Canales' -> 'Canales Argentinos' (por si acaso)
    const { error: err2 } = await supabase
        .from('titles')
        .update({ category: 'Canales Argentinos' })
        .eq('category', 'Canales');

    if (err2) console.error("Error err2:", err2.message);
    else console.log("✅ Categoría 'Canales' restaurada a 'Canales Argentinos'.");

    // 3. Restaurar 'Eventos' -> 'Eventos Deportivos'
    const { error: err3 } = await supabase
        .from('titles')
        .update({ category: 'Eventos Deportivos' })
        .eq('category', 'Eventos');

    if (err3) console.error("Error err3:", err3.message);
    else console.log("✅ Categoría 'Eventos' restaurada a 'Eventos Deportivos'.");

    console.log("🚀 Reparación finalizada.");
}

fixCategories();
