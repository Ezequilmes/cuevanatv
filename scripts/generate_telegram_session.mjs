import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";
import input from "input";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const apiId = parseInt(process.env.TELEGRAM_API_ID || "0");
const apiHash = process.env.TELEGRAM_API_HASH || "";

if (!apiId || !apiHash) {
    console.error("❌ ERROR: TELEGRAM_API_ID o TELEGRAM_API_HASH no encontrados en .env");
    process.exit(1);
}

(async () => {
    console.log("🚀 Generador de Sesión CuevanaTV");
    const client = new TelegramClient(new StringSession(""), apiId, apiHash, {
        connectionRetries: 5,
    });

    await client.start({
        phoneNumber: async () => await input.text("📱 Ingresa tu número de teléfono (con código de país, ej: +54911...): "),
        password: async () => await input.text("🔐 Ingresa tu contraseña (si tienes 2FA activa, sino deja vacío): "),
        phoneCode: async () => await input.text("💬 Ingresa el código que recibiste en Telegram: "),
        onError: (err) => console.log(err),
    });

    console.log("\n✅ ¡Conectado con éxito!");
    console.log("\n------------------------------------------------------------");
    console.log("TU NUEVA TELEGRAM_STRING_SESSION ES:");
    console.log("------------------------------------------------------------\n");
    console.log(client.session.save());
    console.log("\n------------------------------------------------------------");
    console.log("📌 COPIA ESTE CÓDIGO Y REEMPLÁZALO EN TU ARCHIVO .env");
    console.log("Luego reinicia el servidor con: pm2 restart SyncAPIServer");
    console.log("------------------------------------------------------------\n");

    await client.disconnect();
    process.exit(0);
})();
