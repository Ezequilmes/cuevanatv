package app.cuevanatv.net

import android.app.Activity
import android.app.AlertDialog
import android.app.DownloadManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.util.Base64
import android.util.Log
import android.widget.Toast
import androidx.core.content.FileProvider
import app.cuevanatv.BuildConfig
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONObject
import java.io.File
import java.util.concurrent.TimeUnit

object UpdateManager {
    private const val TAG = "UpdateManager"
    private const val PRIMARY_URL = "https://video.cuevanatv.store/apk/version.json"
    private const val FALLBACK_URL = "https://rapidseedbox93266.basic-002.seedbox.vip/apk/version.json"
    private const val FALLBACK_AUTH = "rapidseedbox93266:ce2d2477e8f1"

    fun verificarActualizacion(activity: Activity, isManual: Boolean = false) {
        CoroutineScope(Dispatchers.IO).launch {
            val updateInfo = obtenerInfoActualizacion()

            withContext(Dispatchers.Main) {
                if (activity.isFinishing || activity.isDestroyed) return@withContext

                if (updateInfo != null && updateInfo.serverVersionCode > BuildConfig.VERSION_CODE) {
                    AlertDialog.Builder(activity, androidx.appcompat.R.style.Theme_AppCompat_Dialog_Alert)
                        .setTitle("Actualización Encontrada")
                        .setMessage("Nueva versión disponible (${updateInfo.serverVersionCode}):\n\n${updateInfo.changelog}")
                        .setPositiveButton("Actualizar Ahora") { _, _ ->
                            iniciarDescarga(activity, updateInfo.downloadUrl)
                        }
                        .setNegativeButton("Más Tarde", null)
                        .setCancelable(!isManual)
                        .show()
                } else if (isManual) {
                    if (updateInfo == null) {
                        Toast.makeText(activity, "Error al conectar con servidor de actualizaciones", Toast.LENGTH_SHORT).show()
                    } else {
                        Toast.makeText(activity, "La aplicación está actualizada (v${BuildConfig.VERSION_NAME})", Toast.LENGTH_SHORT).show()
                    }
                }
            }
        }
    }

    private fun obtenerInfoActualizacion(): UpdateInfo? {
        val client = OkHttpClient.Builder()
            .connectTimeout(10, TimeUnit.SECONDS)
            .readTimeout(10, TimeUnit.SECONDS)
            .build()

        // 1. Intentar URL Principal (video.cuevanatv.store)
        try {
            val request = Request.Builder()
                .url(PRIMARY_URL)
                .build()

            client.newCall(request).execute().use { response ->
                if (response.isSuccessful) {
                    val bodyStr = response.body?.string()
                    if (!bodyStr.isNullOrEmpty()) {
                        val json = JSONObject(bodyStr)
                        val vCode = json.optInt("versionCode", 0)
                        val url = json.optString("downloadUrl", "https://video.cuevanatv.store/apk/app-release.apk")
                        val changelog = json.optString("changelog", "Mejoras de rendimiento y corrección de errores.")
                        if (vCode > 0) {
                            Log.d(TAG, "Respuesta exitosa de URL principal. VersionCode: $vCode")
                            return UpdateInfo(vCode, url, changelog)
                        }
                    }
                }
            }
        } catch (e: Exception) {
            Log.w(TAG, "Error consultando URL principal ($PRIMARY_URL): ${e.message}")
        }

        // 2. Fallback a servidor secundario si la principal falla
        try {
            val base64Auth = Base64.encodeToString(FALLBACK_AUTH.toByteArray(), Base64.NO_WRAP)
            val fallbackRequest = Request.Builder()
                .url(FALLBACK_URL)
                .addHeader("Authorization", "Basic $base64Auth")
                .build()

            client.newCall(fallbackRequest).execute().use { response ->
                if (response.isSuccessful) {
                    val bodyStr = response.body?.string()
                    if (!bodyStr.isNullOrEmpty()) {
                        val json = JSONObject(bodyStr)
                        val vCode = json.optInt("versionCode", 0)
                        val url = json.optString("downloadUrl", "")
                        val changelog = json.optString("changelog", "Mejoras de rendimiento.")
                        if (vCode > 0) {
                            Log.d(TAG, "Respuesta exitosa de URL fallback. VersionCode: $vCode")
                            return UpdateInfo(vCode, url, changelog)
                        }
                    }
                }
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error consultando URL fallback ($FALLBACK_URL): ${e.message}")
        }

        return null
    }

    fun iniciarDescarga(context: Context, url: String) {
        try {
            Toast.makeText(context, "Iniciando descarga de actualización...", Toast.LENGTH_SHORT).show()

            val uri = Uri.parse(url)
            val userInfo = uri.userInfo
            val authHeader = userInfo?.let { "Basic " + Base64.encodeToString(it.toByteArray(), Base64.NO_WRAP) }

            val cleanUrl = if (userInfo != null) {
                val host = uri.host ?: ""
                val port = if (uri.port != -1) ":${uri.port}" else ""
                val scheme = uri.scheme ?: "https"
                val path = uri.path ?: ""
                val query = uri.query?.let { "?$it" } ?: ""
                "$scheme://$host$port$path$query"
            } else url

            val destination = File(context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), "app-release.apk")
            if (destination.exists()) destination.delete()

            val request = DownloadManager.Request(Uri.parse(cleanUrl))
                .setTitle("Actualizando CuevanaTV")
                .setDescription("Descargando versión estable...")
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE)
                .setDestinationUri(Uri.fromFile(destination))

            authHeader?.let { request.addRequestHeader("Authorization", it) }

            val manager = context.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
            val downloadId = manager.enqueue(request)

            val onComplete = object : BroadcastReceiver() {
                override fun onReceive(ctx: Context, intent: Intent) {
                    val id = intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1)
                    if (downloadId == id) {
                        try {
                            ctx.unregisterReceiver(this)
                        } catch (e: Exception) {
                            Log.e(TAG, "Receiver ya desregistrado", e)
                        }
                        instalarApk(ctx, destination)
                    }
                }
            }

            val filter = IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                context.registerReceiver(onComplete, filter, Context.RECEIVER_EXPORTED)
            } else {
                context.registerReceiver(onComplete, filter)
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error al iniciar descarga: ${e.message}", e)
            Toast.makeText(context, "Fallo al iniciar descarga de la actualización", Toast.LENGTH_SHORT).show()
        }
    }

    private fun instalarApk(context: Context, file: File) {
        if (!file.exists()) return
        try {
            val uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)
            val installIntent = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(uri, "application/vnd.android.package-archive")
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            context.startActivity(installIntent)
        } catch (e: Exception) {
            Log.e(TAG, "Fallo al instalar APK: ${e.message}", e)
            Toast.makeText(context, "Error al abrir el instalador del sistema", Toast.LENGTH_LONG).show()
        }
    }

    private data class UpdateInfo(
        val serverVersionCode: Int,
        val downloadUrl: String,
        val changelog: String
    )
}
