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
            else -> throw IllegalArgumentException("action")
        }
        return r
    }
    fun response(path:String):WebResourceResponse? {
        val m=Regex("/assets/carnet/lilo-vault/([0-3])/([a-f0-9]{64})").matchEntire(path)?:return null
        val file=musicFile(File(root,"music-"+m.groupValues[1]),m.groupValues[2])
        if(!file.isFile)return null
        return WebResourceResponse("application/octet-stream",null,200,"OK",mapOf("Cache-Control" to "no-store","Content-Length" to file.length().toString()),FileInputStream(file))
    }
}
