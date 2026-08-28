package app.cuevanatv.tv

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log
import androidx.work.*
import java.util.concurrent.TimeUnit

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_BOOT_COMPLETED) {
            Log.d("BootReceiver", "Reinicio detectado, programando actualización de canales...")
            scheduleTvUpdates(context)
        }
    }

    companion object {
        fun scheduleTvUpdates(context: Context) {
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build()

            val updateRequest = PeriodicWorkRequestBuilder<TvChannelWorker>(12, TimeUnit.HOURS)
                .setConstraints(constraints)
                .build()

            WorkManager.getInstance(context).enqueueUniquePeriodicWork(
                "TvChannelUpdate",
                ExistingPeriodicWorkPolicy.KEEP,
                updateRequest
            )
            Log.d("BootReceiver", "Tarea de actualización de canales programada (Cada 12h)")
        }
    }
}
