package app.cuevanatv.tv

import android.content.Context
import android.util.Log
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import app.cuevanatv.net.ApiClient

class TvChannelWorker(
    appContext: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(appContext, workerParams) {

    override suspend fun doWork(): Result {
        Log.d("TvChannelWorker", "Iniciando actualización de canales en segundo plano...")
        
        return try {
            val api = ApiClient(applicationContext)
            val news = api.getNews()
            
            if (news.isNotEmpty()) {
                val tvManager = TvChannelManager(applicationContext)
                tvManager.updateNewsChannel(news)
                Log.d("TvChannelWorker", "Canal de noticias actualizado con ${news.size} items.")
            }
            
            Result.success()
        } catch (e: Exception) {
            Log.e("TvChannelWorker", "Error actualizando canales: ${e.message}")
            Result.retry()
        }
    }
}
