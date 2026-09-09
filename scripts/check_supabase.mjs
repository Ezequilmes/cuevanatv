import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function check() {
    const { count, error } = await supabase
        .from('titles')
        .select('*', { count: 'exact', head: true })
        .eq('category', 'Canales Argentinos');

    if (error) {
        console.error("Error:", error.message);
    } else {
        console.log(`Total Canales Argentinos: ${count}`);
    }
}

check();
