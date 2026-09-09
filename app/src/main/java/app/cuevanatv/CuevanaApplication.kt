package app.cuevanatv

import android.app.Application
import android.content.Context
import android.os.Build
import android.util.Log
import android.webkit.WebView

class CuevanaApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        Log.d("CuevanaApp", ">>> INICIANDO CUEVANATV APPLICATION <<<")
        
        // SENIOR FIX: Soluciona el error 'Failed to grant sandbox access ... result 7'
        // Este error ocurre en Android 9+ cuando múltiples procesos intentan usar WebView.
        // Al asignar un sufijo único por proceso, desbloqueamos el sandbox de Chromium.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            try {
                val processName = getProcessName()
                if (packageName != processName) {
                    WebView.setDataDirectorySuffix(processName)
                    Log.d("CuevanaApp", "WebView Sandbox Fixed: Sufijo asignado para proceso: $processName")
                }
            } catch (e: Exception) {
                Log.e("CuevanaApp", "Error configurando sufijo de WebView: ${e.message}")
            }
        }
    }

    private fun getProcessName(): String {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            Application.getProcessName()
        } else {
            // Fallback para versiones antiguas si fuera necesario
            packageName
        }
    }
}
