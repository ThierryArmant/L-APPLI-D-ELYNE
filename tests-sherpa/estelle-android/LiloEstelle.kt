package com.k2fsa.sherpa.onnx

import android.app.ActivityManager
import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import android.media.PlaybackParams
import android.os.StatFs
import android.os.SystemClock
import android.util.Log
import org.json.JSONObject
import java.io.DataInputStream
import java.io.File
import java.io.OutputStream
import java.security.MessageDigest
import java.util.concurrent.CountDownLatch
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean

/** Optional, strictly local Estelle 24L FP32. No microphone, network, files of speech or prompt logs. */
internal class LiloEstelle(private val context: Context) {
    private data class Asset(val name: String, val size: Long, val hash: String, val git: Boolean = false)
    private val manifest = listOf(
        Asset("model.safetensors",672178676L,"f1d2ac7f063b54b08f8fef5a6c10cd38bc10c3768adaab8c56ab7f7d411ac6e4"),
        Asset("tokenizer.json",246403L,"1b1771e8304a781fef547c86026ad2528cd9ba30",true),
        Asset("estelle.safetensors",30285152L,"67e6a77965ff80c91755f29319521069ee3f41e70753afd1a64d7a35b54f48af")
    )
    private val root = File(context.filesDir,"lilo-estelle-v401-24l")
    private val binary = File(context.applicationInfo.nativeLibraryDir,"liblilo_estelle.so")
    private val worker = Executors.newSingleThreadExecutor()
    private val monitor = Executors.newSingleThreadScheduledExecutor()
    private val lock = Any()
    private val staging = AtomicBoolean(false)
    private var prepared = false // worker only; app-private hash-verified files, never user data
    @Volatile private var closed = false
    @Volatile private var active: Job? = null
    @Volatile private var child: Process? = null
    private var input: DataInputStream? = null // worker only
    private var output: OutputStream? = null // worker only
    @Volatile private var progress = 0L
    @Volatile private var idleSince = 0L
    private class Fault(val reason: String): Exception(reason)
    private class Job(val id: Long, val text: String, val slow: Boolean, val barrier: CountDownLatch,
                      val emit: (String,String) -> Unit) {
        @Volatile var abort: String? = null
        @Volatile var track: AudioTrack? = null
        var started = false
    }
    val busy: Boolean get() = active != null
    private fun now() = SystemClock.elapsedRealtime()
    private fun touch() { progress = now() }
    init {
        monitor.scheduleAtFixedRate({
            // Never wait on the synthesis thread to interrupt a blocked pipe.
            synchronized(lock) {
                val job = active
                if (job != null && job.abort == null && now()-progress > 25000L) abortLocked(job,"timeout")
                // Release the large resident model when it is not being used.
                if (job == null && idleSince > 0L && now()-idleSince > 45000L) killLocked()
            }
        },1,1,TimeUnit.SECONDS)
    }
    fun prepare(emit: (String) -> Unit) {
        if (closed) { emit("unavailable"); return }
        if (!staging.compareAndSet(false,true)) { emit("preparing"); return }
        emit("preparing")
        try {
            worker.execute {
                val result = try { stage(); "ready" } catch (e: Fault) { e.reason } catch (_: Throwable) { "assets" }
                staging.set(false)
                emit(result)
            }
        } catch (_: Exception) { staging.set(false); emit("unavailable") }
    }
    private fun stage() {
        if (closed || active?.abort!=null) throw Fault(active?.abort?:"cancelled")
        if (!binary.canExecute()) throw Fault("unavailable")
        if (prepared && manifest.all { File(root,it.name).length()==it.size }) return
        if (!root.isDirectory && !root.mkdirs()) throw Fault("storage")
        // Re-hash staged files once each activity lifetime. Copy only missing/invalid files.
        for (asset in manifest) {
            if (closed || active?.abort!=null) throw Fault(active?.abort?:"cancelled")
            val dest=File(root,asset.name)
            if (dest.length()==asset.size && hash(dest,asset)==asset.hash) continue
            val tmp=File(root,asset.name+".part")
            if (tmp.exists()) tmp.delete() // only this engine's own interrupted temporary file
            if (StatFs(root.absolutePath).availableBytes < asset.size+128L*1024*1024) throw Fault("storage")
            try {
                val digest=digester(asset)
                var total=0L
                context.assets.open("estelle-24l/${asset.name}").use { src ->
                    tmp.outputStream().use { out ->
                        val buf=ByteArray(1024*1024)
                        while (true) {
                            if (closed || active?.abort!=null) throw Fault(active?.abort?:"cancelled")
                            val n=src.read(buf); if(n<0)break
                            total+=n; if(total>asset.size)throw Fault("assets")
                            digest.update(buf,0,n);out.write(buf,0,n);touch()
                        }
                        out.fd.sync()
                    }
                }
                if(total!=asset.size || hex(digest.digest())!=asset.hash || !tmp.renameTo(dest)) throw Fault("assets")
            } finally { if(tmp.exists())tmp.delete() }
        }
        prepared=true
    }
    private fun digester(asset: Asset): MessageDigest = MessageDigest.getInstance(if(asset.git)"SHA-1" else "SHA-256").apply {
        if(asset.git)update("blob ${asset.size}\u0000".toByteArray(Charsets.UTF_8))
    }
    private fun hex(bytes: ByteArray)=bytes.joinToString(""){ "%02x".format(it.toInt() and 255) }
    private fun hash(file: File,asset: Asset): String {
        val digest=digester(asset)
        file.inputStream().use { src ->
            val buf=ByteArray(1024*1024)
            while(true){if(closed || active?.abort!=null)throw Fault(active?.abort?:"cancelled");val n=src.read(buf);if(n<0)break;digest.update(buf,0,n);touch()}
        }
        return hex(digest.digest())
    }
    private fun enoughMemory(): Boolean {
        val manager=context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
        val info=ActivityManager.MemoryInfo();manager.getMemoryInfo(info)
        // Linux peak ~1.90 GiB; reserve a margin in addition to Android's low-memory threshold.
        // This is a conservative safety gate, not a measured Lenovo capacity.
        return !info.lowMemory && info.availMem >= info.threshold + 2150L*1024*1024
    }
    fun say(id: Long,text: String,slow: Boolean,barrier: CountDownLatch,emit: (String,String)->Unit): Boolean {
        val job=Job(id,text,slow,barrier,emit)
        synchronized(lock) {
            if(closed || active!=null || id<=0 || text.isBlank() || text.length>2500) return false
            active=job; touch(); idleSince=0L
        }
        try { worker.execute { run(job) } } catch (_: Exception) {
            synchronized(lock){ if(active===job)active=null };return false
        }
        return true
    }
    fun stop(id: Long) = synchronized(lock) { active?.let { if(it.id==id)abortLocked(it,"cancelled") }; Unit }
    fun suspend() = synchronized(lock) {
        active?.let { abortLocked(it,"cancelled") };killLocked()
    }
    fun trim() = synchronized(lock) {
        active?.let { abortLocked(it,"memory") };killLocked()
    }
    fun close() {
        synchronized(lock){closed=true;active?.let{abortLocked(it,"cancelled")};killLocked()}
        monitor.shutdownNow();worker.shutdown()
    }
    private fun abortLocked(job: Job,reason: String) {
        if(job.abort!=null)return
        job.abort=reason
        // Pause + flush right away. Nonblocking write is checked every 10 ms.
        try { job.track?.pause();job.track?.flush() } catch (_: Exception) {}
        // A forced stop also unloads the process; no stale pipe data and no blocked read.
        killLocked()
    }
    private fun killLocked() {
        val old=child;child=null;idleSince=0L
        try { old?.destroyForcibly() } catch (_: Exception) {}
    }
    private fun ensure(job: Job) {
        job.abort?.let { throw Fault(it) }
        if(closed)throw Fault("cancelled")
    }
    private data class Frame(val tag:Int,val id:Long,val pcm:ByteArray)
    private fun frame(job: Job): Frame {
        ensure(job)
        val stream=input ?: throw Fault("engine")
        val size=Integer.reverseBytes(stream.readInt())
        if(size !in 9..9609)throw Fault("protocol")
        val tag=stream.readUnsignedByte();val id=java.lang.Long.reverseBytes(stream.readLong())
        val pcm=ByteArray(size-9);stream.readFully(pcm);touch();ensure(job)
        return Frame(tag,id,pcm)
    }
    private fun open(job: Job) {
        val existing=child
        if(existing!=null && existing.isAlive && input!=null && output!=null)return
        synchronized(lock){killLocked()}
        try{input?.close()}catch(_:Exception){};try{output?.close()}catch(_:Exception){};input=null;output=null
        if(!enoughMemory())throw Fault("memory")
        ensure(job)
        val process=ProcessBuilder(binary.absolutePath,root.absolutePath)
            .directory(root).redirectError(ProcessBuilder.Redirect.to(File("/dev/null"))).start()
        synchronized(lock){
            if(job.abort!=null || closed){process.destroyForcibly();throw Fault(job.abort?:"cancelled")}
            child=process
        }
        input=DataInputStream(process.inputStream.buffered());output=process.outputStream
        val hello=frame(job)
        if(hello.tag!=1 || hello.id!=0L || !hello.pcm.contentEquals(byteArrayOf(0xc0.toByte(),0x5d,0,0)))throw Fault("protocol")
    }
    private fun newTrack(job: Job): AudioTrack {
        val min=AudioTrack.getMinBufferSize(24000,AudioFormat.CHANNEL_OUT_MONO,AudioFormat.ENCODING_PCM_16BIT)
        if(min<=0)throw Fault("audio")
        val track=AudioTrack.Builder()
            .setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
            .setAudioFormat(AudioFormat.Builder().setSampleRate(24000).setEncoding(AudioFormat.ENCODING_PCM_16BIT).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build())
            .setTransferMode(AudioTrack.MODE_STREAM).setBufferSizeInBytes(maxOf(min*2,9600)).build()
        try {
            synchronized(lock) {
                ensure(job)
                if(track.state!=AudioTrack.STATE_INITIALIZED)throw Fault("audio")
                job.track=track
                track.setVolume(.8f);track.play()
                if(job.slow)track.playbackParams=PlaybackParams().setSpeed(.82f).setPitch(1f)
            }
            return track
        } catch(e: Throwable) { try{track.release()}catch(_:Exception){};job.track=null;throw e }
    }
    private fun run(job: Job) {
        var reason="ok";var track:AudioTrack?=null;var frames=0L;var firstMs=-1L;var underruns=0
        val startedAt=now()
        try {
            ensure(job)
            if(!job.barrier.await(6,TimeUnit.SECONDS))throw Fault("micro_busy")
            stage();ensure(job);touch();open(job)
            val command=JSONObject().put("action","say").put("id",job.id).put("text",job.text).toString()+"\n"
            val pipe=output?:throw Fault("engine")
            pipe.write(command.toByteArray(Charsets.UTF_8));pipe.flush()
            while(true) {
                val f=frame(job);if(f.id!=job.id)throw Fault("protocol")
                if(f.tag==3){if(f.pcm.isNotEmpty())throw Fault("protocol");break}
                if(f.tag!=2 || f.pcm.isEmpty() || f.pcm.size%2!=0)throw Fault("synthesis")
                val playback=track?:newTrack(job).also{track=it}
                var offset=0
                while(offset<f.pcm.size) {
                    ensure(job)
                    val count=playback.write(f.pcm,offset,f.pcm.size-offset,AudioTrack.WRITE_NON_BLOCKING)
                    if(count<0 || count%2!=0)throw Fault("audio")
                    if(count==0){Thread.sleep(10);continue}
                    offset+=count;frames+=count/2;touch()
                    if(!job.started){job.started=true;firstMs=now()-startedAt;job.emit("started","")}
                }
            }
            val playback=track?:throw Fault("synthesis")
            // DONE from Rust means synthesized, NOT heard. Wait until actual playback head reaches all samples.
            val deadline=now()+10000L;var last=-1L
            while(true){
                ensure(job)
                val head=playback.playbackHeadPosition.toLong() and 0xffffffffL
                if(head>=frames)break
                if(head!=last){last=head;touch()}
                if(now()>deadline)throw Fault("audio_timeout")
                Thread.sleep(15)
            }
            underruns=playback.underrunCount
        } catch(e: Fault){reason=job.abort?:e.reason}
        catch(_: Throwable){reason=job.abort?:"engine"}
        finally {
            synchronized(lock) {
                job.abort?.let{reason=it}
                try { track?.pause();track?.flush();track?.release() } catch(_: Exception){}
                job.track=null
                if(reason!="ok"){killLocked();try{input?.close()}catch(_:Exception){};try{output?.close()}catch(_:Exception){};input=null;output=null}
                if(active===job){active=null;idleSince=if(child!=null)now() else 0L}
            }
            // Metrics only; never text or samples. Tell JS whether speech had started to avoid repeating partial audio.
            Log.d("LiloEstelle","status=$reason first_ms=$firstMs elapsed_ms=${now()-startedAt} frames=$frames underruns=$underruns")
            job.emit(if(reason=="ok")"done" else if(reason=="cancelled")"cancelled" else "error",reason)
        }
    }
}
