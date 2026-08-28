package app.cuevanatv.tv

import android.content.ComponentName
import android.content.ContentUris
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.util.Log
import androidx.tvprovider.media.tv.Channel
import androidx.tvprovider.media.tv.ChannelLogoUtils
import androidx.tvprovider.media.tv.PreviewProgram
import androidx.tvprovider.media.tv.TvContractCompat
import app.cuevanatv.MainActivity
import app.cuevanatv.R
import app.cuevanatv.model.NewsItem
import java.net.URL

class TvChannelManager(private val context: Context) {

    companion object {
        private const val TAG = "TvChannelManager"
        private const val CHANNEL_ID_KEY = "tv_channel_id"
        private const val PREFS_NAME = "tv_prefs"
    }

    private val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun updateNewsChannel(news: List<NewsItem>) {
        if (news.isEmpty()) return

        val channelId = getOrCreateChannel()
        if (channelId == -1L) {
            Log.e(TAG, "No se pudo crear o encontrar el canal de TV")
            return
        }

        // Limpiar programas antiguos
        context.contentResolver.delete(
            TvContractCompat.buildPreviewProgramsUriForChannel(channelId),
            null,
            null
        )

        // Agregar nuevos programas
        news.forEach { item ->
            try {
                val intent = Intent(context, MainActivity::class.java).apply {
                    action = Intent.ACTION_VIEW
                    // Puedes añadir extras si quieres abrir una noticia específica
                }

                val program = PreviewProgram.Builder()
                    .setChannelId(channelId)
                    .setTitle(item.title ?: "Novedad")
                    .setDescription(item.description ?: "")
                    .setPosterArtUri(Uri.parse(item.image_url))
                    .setIntentUri(Uri.parse(intent.toUri(Intent.URI_INTENT_SCHEME)))
                    .setType(TvContractCompat.PreviewPrograms.TYPE_MOVIE)
                    .build()

                context.contentResolver.insert(
                    TvContractCompat.PreviewPrograms.CONTENT_URI,
                    program.toContentValues()
                )
            } catch (e: Exception) {
                Log.e(TAG, "Error insertando programa: ${e.message}")
            }
        }
    }

    private fun getOrCreateChannel(): Long {
        val existingId = prefs.getLong(CHANNEL_ID_KEY, -1L)
        if (existingId != -1L) {
            // Verificar si el canal sigue existiendo en el sistema
            val cursor = context.contentResolver.query(
                TvContractCompat.buildChannelUri(existingId),
                null, null, null, null
            )
            if (cursor?.moveToFirst() == true) {
                cursor.close()
                return existingId
            }
            cursor?.close()
        }

        // Crear nuevo canal
        val channel = Channel.Builder()
            .setType(TvContractCompat.Channels.TYPE_PREVIEW)
            .setDisplayName("Novedades CuevanaTV")
            .setAppLinkIntentUri(Uri.parse(Intent(context, MainActivity::class.java).toUri(Intent.URI_INTENT_SCHEME)))
            .build()

        val uri = context.contentResolver.insert(
            TvContractCompat.Channels.CONTENT_URI,
            channel.toContentValues()
        )

        if (uri != null) {
            val newId = ContentUris.parseId(uri)
            prefs.edit().putLong(CHANNEL_ID_KEY, newId).apply()
            
            // Publicar el logo del canal (opcional pero recomendado)
            try {
                val bitmap = BitmapFactory.decodeResource(context.resources, R.drawable.logo_horizontal)
                ChannelLogoUtils.storeChannelLogo(context, newId, bitmap)
            } catch (e: Exception) {
                Log.e(TAG, "Error guardando logo del canal: ${e.message}")
            }
            
            return newId
        }

        return -1L
    }
}
