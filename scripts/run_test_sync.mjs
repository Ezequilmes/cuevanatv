import { ejecutarSincronizacionCanalesArgentinos } from './sync_api_server.mjs';

async function run() {
    console.log("🚀 Iniciando Test de Sincronización...");
    const result = await ejecutarSincronizacionCanalesArgentinos();
    console.log("🏁 Resultado:", result);
}

run().catch(console.error);
