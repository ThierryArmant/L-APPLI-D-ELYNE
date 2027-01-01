package com.k2fsa.sherpa.onnx

// Native operations run on the activity's AI worker, never on the main thread.
internal class LiloResident {
    companion object {
        val supported: Boolean = try { System.loadLibrary("lilo_resident"); true } catch (e: Throwable) { android.util.Log.e("StitchAI", "resident JNI load failed: "+e.javaClass.simpleName+" "+(e.message ?: "")); false }
        private val nativeLock = Any()
        @Volatile private var generating: LiloResident? = null
    }
    private var handle = 0L
    @Volatile private var stopped = false
    val loaded: Boolean get() = handle != 0L
    fun load(path: String, libdir: String): Boolean = synchronized(nativeLock) {
        if (!supported) return@synchronized false
        if (handle == 0L) handle = nativeLoad(path.toByteArray(Charsets.UTF_8), libdir.toByteArray(Charsets.UTF_8))
        loaded
    }
    fun reset() { stopped = false }
    fun cancel() {
        stopped = true
        if (supported && generating === this) nativeCancel()
    }
    fun generate(system: String, input: String, maxTokens: Int, onDelta: (String) -> Unit): Int = synchronized(nativeLock) {
        if (!loaded || stopped) return@synchronized 1
        generating = this
        try {
            nativeResetCancel()
            if (stopped) return@synchronized 1
            nativeGenerate(handle, system.toByteArray(Charsets.UTF_8), input.toByteArray(Charsets.UTF_8), maxTokens,
                object : Callback {
                    override fun onBytes(bytes: ByteArray) {
                        if (!stopped) onDelta(String(bytes, Charsets.UTF_8))
                    }
                })
        } finally { generating = null }
    }
    fun close() = synchronized(nativeLock) {
        if (handle != 0L) { nativeClose(handle); handle = 0L }
    }
    interface Callback { fun onBytes(bytes: ByteArray) }
    private external fun nativeLoad(path: ByteArray, libdir: ByteArray): Long
    private external fun nativeGenerate(handle: Long, system: ByteArray, input: ByteArray, maxTokens: Int, callback: Callback): Int
    private external fun nativeCancel()
    private external fun nativeResetCancel()
    private external fun nativeClose(handle: Long)
}
