package com.k2fsa.sherpa.onnx

import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import android.media.MicrophoneInfo
import android.media.audiofx.AcousticEchoCanceler
import android.media.audiofx.AudioEffect
import android.media.audiofx.AutomaticGainControl
import android.media.audiofx.NoiseSuppressor
import android.os.Build
import android.util.Log
import java.io.File

/**
 * Offline, parent/ADB-only laboratory. No audio files, no new permissions, no global audio-mode
 * changes. Each profile changes one parameter versus V18 (communication is a source comparison).
 * Selecting a profile never changes when the application is allowed to open the microphone.
 */
internal enum class LiloAudioProfile(
    val key: String,
    val source: Int = MediaRecorder.AudioSource.MIC,
    val effect: String = "",
    val timingThreshold: Double = 0.008,
    val endpointSilence: Float = 0.85f
) {
    BASELINE("baseline"),
    SPEECH("speech", source = MediaRecorder.AudioSource.VOICE_RECOGNITION),
    COMMUNICATION("communication", source = MediaRecorder.AudioSource.VOICE_COMMUNICATION),
    NOISE("noise", effect = "ns"),
    GAIN("gain", effect = "agc"),
    ECHO("echo", effect = "aec"),
    SOFT("soft", timingThreshold = 0.004),
    FAST("fast", endpointSilence = 0.65f);

    companion object {
        // Only a whitelisted ID in private app storage; reading it does not require network.
        // Ignore invalid/missing/oversized files. The process must restart to change profiles.
        fun read(dir: File): LiloAudioProfile {
            val file = File(dir, "lilo-audio-lab-profile")
            val key = try {
                if (!file.isFile || file.length() !in 1L..64L) "" else
                    file.readText(Charsets.UTF_8).trim()
            } catch (_: Exception) { "" }
            return values().firstOrNull { it.key == key } ?: BASELINE
        }
    }
}

internal object LiloAudioLab {
    private const val TAG = "LiloAudioLab"
    data class Capture(val record: AudioRecord, val source: Int)

    @android.annotation.SuppressLint("MissingPermission")
    private fun open(source: Int, bufferBytes: Int): AudioRecord {
        val record = AudioRecord(source, 16000, AudioFormat.CHANNEL_IN_MONO,
            AudioFormat.ENCODING_PCM_16BIT, bufferBytes)
        if (record.state != AudioRecord.STATE_INITIALIZED) {
            record.release()
            error("audio-init")
        }
        return record
    }

    @android.annotation.SuppressLint("MissingPermission")
    fun open(profile: LiloAudioProfile, bufferBytes: Int): Capture {
        return try { Capture(open(profile.source, bufferBytes), profile.source) }
        catch (e: RuntimeException) {
            if (profile.source == MediaRecorder.AudioSource.MIC) throw e
            Log.w(TAG, "preferred source unavailable; fallback MIC")
            Capture(open(MediaRecorder.AudioSource.MIC, bufferBytes), MediaRecorder.AudioSource.MIC)
        }
    }

    private fun available(effect: String): Boolean = try {
        when (effect) {
            "ns" -> NoiseSuppressor.isAvailable()
            "agc" -> AutomaticGainControl.isAvailable()
            "aec" -> AcousticEchoCanceler.isAvailable()
            else -> false
        }
    } catch (_: RuntimeException) { false }

    // Only attach the one requested effect. Baseline does not instantiate any effects; source-
    // dependent preprocessing selected by the device may still exist.
    fun attach(profile: LiloAudioProfile, session: Int): AudioEffect? {
        Log.d(TAG, "profile=${profile.key} ns_available=${available("ns")} agc_available=${available("agc")} aec_available=${available("aec")}")
        if (profile.effect.isEmpty()) return null
        if (!available(profile.effect)) {
            Log.d(TAG, "requested=${profile.effect} unavailable")
            return null
        }
        var effect: AudioEffect? = null
        try {
            effect = when (profile.effect) {
                "ns" -> NoiseSuppressor.create(session)
                "agc" -> AutomaticGainControl.create(session)
                "aec" -> AcousticEchoCanceler.create(session)
                else -> null
            }
            val e = effect ?: run {
                Log.d(TAG, "requested=${profile.effect} create-null")
                return null
            }
            val wasEnabled = e.enabled
            val hasControl = e.hasControl()
            val status = if (wasEnabled) AudioEffect.SUCCESS else if (hasControl) e.setEnabled(true) else AudioEffect.ERROR_INVALID_OPERATION
            val enabled = e.enabled
            Log.d(TAG, "requested=${profile.effect} previously_enabled=$wasEnabled control=$hasControl status=$status enabled=$enabled")
            if (!enabled) { e.release(); return null }
            return e
        } catch (_: RuntimeException) {
            try { effect?.release() } catch (_: RuntimeException) {}
            Log.w(TAG, "requested=${profile.effect} unavailable at runtime")
            return null
        }
    }

    /** Hardware metadata (may be absent): no device IDs, addresses, voice or transcription. */
    fun reportRoute(capture: Capture) {
        try {
            val routeType = if (Build.VERSION.SDK_INT >= 23) capture.record.routedDevice?.type ?: -1 else -1
            if (Build.VERSION.SDK_INT >= 28) {
                val mics = capture.record.activeMicrophones
                val sensitivities = mics.map { it.sensitivity }
                    .filter { it.isFinite() && it != MicrophoneInfo.SENSITIVITY_UNKNOWN }
                Log.d(TAG, "source=${capture.source} route_type=$routeType microphones=${mics.size} sensitivity_dbfs=${sensitivities.joinToString(",").ifEmpty { "unknown" }}")
            } else Log.d(TAG, "source=${capture.source} route_type=$routeType")
        } catch (_: Exception) {
            Log.d(TAG, "source=${capture.source} route metadata unavailable")
        }
    }
}
