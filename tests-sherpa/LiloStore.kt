package com.k2fsa.sherpa.onnx

import android.util.AtomicFile
import android.util.Base64
import android.webkit.WebResourceResponse
import org.json.JSONObject
import org.json.JSONArray
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream

/** Local private backup, outside the WebView cache, never a network service. */
class LiloStore(filesDir: File) {
    private val root=File(filesDir,"lilo-data-v1").apply { mkdirs() }
    private val states=File(root,"state").apply { mkdirs() }
    private val keyPattern=Regex("(?:carnetCM2[0-3]?|carnetCollege-v1\\.profile\\.[0-3]|cm2(?:Name|Avatar|Image)[0-3]?|themeCM[0-3]|airyReading[0-3]|voixMute|stitch:progress:v1|lilo:learning:v1:[0-3]|classic:[0-3]:[a-zA-Z0-9._-]{1,120}|bd:[0-3]:[a-zA-Z0-9._-]{1,120})")
    private val filePattern=Regex("[a-f0-9]{64}")
    private fun profile(o:JSONObject):File {
        val n=o.getInt("profile");require(n in 0..3)
        return File(root,"music-$n").apply { mkdirs() }
    }
    private fun musicFile(dir:File,id:String):File { require(filePattern.matches(id));return File(dir,"$id.audio") }
    private val videoRoot=File(root,"films-v1").apply { mkdirs() }
    private val topicPattern=Regex("(?:primary:.{1,120}|college:(?:[mc][0-9]{1,4}|(?:en|es)-[3-6]-[a-zA-Z0-9_-]{1,100}))")
    private fun filmDir(key:String):File {
        require(topicPattern.matches(key)&&key.none { it=='/'||it=='\\'||it.isISOControl() })
        val digest=java.security.MessageDigest.getInstance("SHA-256").digest(key.toByteArray(Charsets.UTF_8))
        val hash=digest.joinToString("") { "%02x".format(it.toInt() and 255) }
        return File(videoRoot,hash).apply { mkdirs() }
    }
    private fun filmFile(dir:File,id:String):File { require(filePattern.matches(id));return File(dir,"$id.video") }
    private fun stateFile(key:String):File {require(keyPattern.matches(key));return File(states,key)}
    private fun atomic(f:File,value:String) {
        val a=AtomicFile(f);val out=a.startWrite()
        try {out.write(value.toByteArray(Charsets.UTF_8));a.finishWrite(out)}
        catch(e:Exception){a.failWrite(out);throw e}
    }
    private fun read(f:File):String? = try{AtomicFile(f).openRead().use{it.readBytes().toString(Charsets.UTF_8)}}catch(_:java.io.FileNotFoundException){null}
    fun handle(o:JSONObject):JSONObject {
        val r=JSONObject().put("id",o.getString("id")).put("status","ok")
        when(o.getString("action")) {
            "stateKeys" -> r.put("keys",JSONArray(states.listFiles()?.map{it.name}?.filter{keyPattern.matches(it)}?:emptyList<String>()))
            "stateRead" -> r.put("value",read(stateFile(o.getString("key")))?:JSONObject.NULL)
            "stateWrite" -> { val v=o.getString("value");require(v.length<=2000000);atomic(stateFile(o.getString("key")),v) }
            "musicGet" -> r.put("value",read(File(profile(o),"manifest.json"))?:JSONObject.NULL)
            "musicPut" -> {
                val dir=profile(o);val v=o.getString("value");require(v.length<=1000000)
                val manifest=JSONObject(v);val files=manifest.getJSONArray("files")
                require(files.length()<=3000)
                for(i in 0 until files.length()){val f=files.getJSONObject(i);require(musicFile(dir,f.getString("id")).length()==f.getLong("size")&&f.getLong("size")>0)}
                atomic(File(dir,"manifest.json"),v)
            }
            "musicBegin" -> {
                val dir=profile(o);val id=o.getString("file");val f=musicFile(dir,id);val size=o.getLong("size")
                require(size in 1L..268435456L)
                if(f.length()==size) r.put("exists",true) else {
                    val tmp=File(dir,"$id.tmp");FileOutputStream(tmp,false).use{};r.put("exists",false)
                }
            }
            "musicChunk" -> {
                val dir=profile(o);val id=o.getString("file");musicFile(dir,id)
                val tmp=File(dir,"$id.tmp");val off=o.getLong("offset");val raw=o.getString("data")
                require(raw.length<=150000&&tmp.exists()&&tmp.length()==off)
                val bytes=Base64.decode(raw,Base64.NO_WRAP);require(bytes.size<=100000&&off+bytes.size<=268435456)
                FileOutputStream(tmp,true).use{it.write(bytes)}
            }
            "musicEnd" -> {
                val dir=profile(o);val id=o.getString("file");val f=musicFile(dir,id);val tmp=File(dir,"$id.tmp")
                require(tmp.exists()&&tmp.length()==o.getLong("size")&&tmp.length()>0)
                require(tmp.renameTo(f))
            }
            "filmGet" -> { val dir=filmDir(o.getString("key"));r.put("value",read(File(dir,"manifest.json"))?:JSONObject.NULL) }
            "filmKeys" -> {
                val keys=JSONArray()
                videoRoot.listFiles()?.filter { it.isDirectory&&filePattern.matches(it.name) }?.forEach { dir ->
                    try { val key=JSONObject(read(File(dir,"manifest.json"))?:return@forEach).getString("key")
                        if(topicPattern.matches(key))keys.put(key) }catch(_:Exception){}
                }
                r.put("keys",keys)
            }
            "filmBegin" -> {
                val dir=filmDir(o.getString("key"));val id=o.getString("file");val f=filmFile(dir,id);val size=o.getLong("size")
                require(size in 16L..536870912L)
                if(f.length()==size)r.put("exists",true)else{
                    require(dir.usableSpace>size+16777216L)
                    FileOutputStream(File(dir,"$id.tmp"),false).use{};r.put("exists",false)
                }
            }
            "filmChunk" -> {
                val dir=filmDir(o.getString("key"));val id=o.getString("file");filmFile(dir,id)
                val tmp=File(dir,"$id.tmp");val off=o.getLong("offset");val raw=o.getString("data")
                require(raw.length<=150000&&tmp.exists()&&tmp.length()==off)
                val bytes=Base64.decode(raw,Base64.NO_WRAP);require(bytes.isNotEmpty()&&bytes.size<=100000&&off+bytes.size<=536870912)
                FileOutputStream(tmp,true).use{it.write(bytes)}
            }
            "filmEnd" -> {
                val dir=filmDir(o.getString("key"));val id=o.getString("file");val f=filmFile(dir,id);val tmp=File(dir,"$id.tmp")
                require(tmp.exists()&&tmp.length()==o.getLong("size")&&tmp.length()>=16)
                require(tmp.renameTo(f))
            }
            "filmPut" -> {
                val key=o.getString("key");val dir=filmDir(key);val v=o.getString("value");require(v.length<=1000000)
                val manifest=JSONObject(v);require(manifest.getString("key")==key&&manifest.getInt("version")==1)
                val clips=manifest.getJSONArray("clips");require(clips.length()<=1000)
                for(i in 0 until clips.length()){val c=clips.getJSONObject(i);require(c.getString("type") in listOf("video/mp4","video/webm"));require(filmFile(dir,c.getString("id")).length()==c.getLong("size")&&c.getLong("size")>=16)}
                atomic(File(dir,"manifest.json"),v)
            }
            "filmDelete" -> { val dir=filmDir(o.getString("key"));require(dir.deleteRecursively()) }
            else -> throw IllegalArgumentException("action")
        }
        return r
    }
    fun response(path:String):WebResourceResponse? {
        val video=Regex("/assets/carnet/lilo-films/([a-f0-9]{64})/([a-f0-9]{64})").matchEntire(path)
        if(video!=null){
            val file=filmFile(File(videoRoot,video.groupValues[1]),video.groupValues[2])
            if(!file.isFile)return null
            return WebResourceResponse("application/octet-stream",null,200,"OK",mapOf("Cache-Control" to "no-store","Content-Length" to file.length().toString()),FileInputStream(file))
        }
        val m=Regex("/assets/carnet/lilo-vault/([0-3])/([a-f0-9]{64})").matchEntire(path)?:return null
        val file=musicFile(File(root,"music-"+m.groupValues[1]),m.groupValues[2])
        if(!file.isFile)return null
        return WebResourceResponse("application/octet-stream",null,200,"OK",mapOf("Cache-Control" to "no-store","Content-Length" to file.length().toString()),FileInputStream(file))
    }
}
