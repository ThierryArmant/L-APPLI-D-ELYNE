package com.k2fsa.sherpa.onnx

import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.AtomicFile
import android.util.Base64
import org.json.JSONObject
import java.io.File
import java.security.KeyStore
import java.security.SecureRandom
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.Mac
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

/* No network, logs, generic export or profile-store mirror. Worker thread only.
   PIN wrapping key is derived with a non-exportable Android Keystore HMAC key;
   recovery is a separate high-entropy secret, displayed once, never stored in clear. */
class LiloJournal(private val files: File) {
    private val random=SecureRandom()
    private var unlocked=-1
    private var dataKey:ByteArray?=null
    private val alias="lilo-journal-pin-v1"
    fun lock(){ dataKey?.fill(0);dataKey=null;unlocked=-1 }
    private fun rnd(n:Int)=ByteArray(n).also{random.nextBytes(it)}
    private fun enc(b:ByteArray)=Base64.encodeToString(b,Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING)
    private fun dec(s:String)=Base64.decode(s,Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING)
    private fun dir(p:Int)=File(files,"journal-private-v1/p"+p).apply{mkdirs()}
    private fun meta(p:Int)=File(dir(p),"vault.json")
    private fun read(f:File)=JSONObject(String(AtomicFile(f).readFully(),Charsets.UTF_8))
    private fun write(f:File,o:JSONObject){
        val a=AtomicFile(f);val out=a.startWrite()
        try{out.write(o.toString().toByteArray(Charsets.UTF_8));a.finishWrite(out)}
        catch(e:Exception){a.failWrite(out);throw e}
    }
    private fun pinKey(p:Int,pin:String,salt:String):ByteArray {
        require(pin.matches(Regex("[0-9]{4}")))
        val ks=KeyStore.getInstance("AndroidKeyStore").apply{load(null)}
        if(!ks.containsAlias(alias)){
            val gen=KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_HMAC_SHA256,"AndroidKeyStore")
            gen.init(KeyGenParameterSpec.Builder(alias,KeyProperties.PURPOSE_SIGN).setKeySize(256).build())
            gen.generateKey()
        }
        val mac=Mac.getInstance("HmacSHA256")
        mac.init(ks.getKey(alias,null))
        return mac.doFinal(("journal-pin-v1:"+p+":"+salt+":"+pin).toByteArray(Charsets.UTF_8))
    }
    private fun seal(key:ByteArray,plain:ByteArray,aad:String):JSONObject {
        val iv=rnd(12);val c=Cipher.getInstance("AES/GCM/NoPadding")
        c.init(Cipher.ENCRYPT_MODE,SecretKeySpec(key,"AES"),GCMParameterSpec(128,iv))
        c.updateAAD(aad.toByteArray(Charsets.UTF_8))
        return JSONObject().put("iv",enc(iv)).put("ct",enc(c.doFinal(plain)))
    }
    private fun open(key:ByteArray,box:JSONObject,aad:String):ByteArray {
        val c=Cipher.getInstance("AES/GCM/NoPadding")
        c.init(Cipher.DECRYPT_MODE,SecretKeySpec(key,"AES"),GCMParameterSpec(128,dec(box.getString("iv"))))
        c.updateAAD(aad.toByteArray(Charsets.UTF_8))
        return c.doFinal(dec(box.getString("ct")))
    }
    private fun guard(m:JSONObject):Boolean=System.currentTimeMillis()>=m.optLong("until",0)
    private fun failure(p:Int,m:JSONObject):JSONObject {
        val n=(m.optInt("fail",0)+1).coerceAtMost(20)
        val delay=if(n<5)0L else (30_000L shl (n-5).coerceAtMost(6))
        m.put("fail",n).put("until",System.currentTimeMillis()+delay);write(meta(p),m)
        return JSONObject().put("status","denied").put("wait",delay/1000)
    }
    private fun unlocked(p:Int,k:ByteArray){lock();unlocked=p;dataKey=k}
    fun handle(o:JSONObject):JSONObject {
        val p=o.getInt("profile");require(p in 0..3)
        val result=JSONObject().put("status","ok")
        val action=o.getString("action")
        if(action=="lock"){lock();return result}
        val mf=meta(p);val exists=mf.exists()||File(mf.path+".bak").exists()
        if(action=="status"){return result.put("exists",exists)}
        if(action=="create"){
            require(!exists)
            val pin=o.getString("pin");require(pin.matches(Regex("[0-9]{4}")))
            val salt=enc(rnd(16));val k=rnd(32);val recovery=rnd(32)
            val pk=pinKey(p,pin,salt)
            try{
                val m=JSONObject().put("version",1).put("salt",salt).put("fail",0).put("until",0)
                    .put("pin",seal(pk,k,"pin:"+p)).put("recovery",seal(recovery,k,"recovery:"+p))
                write(mf,m);unlocked(p,k)
                return result.put("recovery",enc(recovery))
            }finally{pk.fill(0);recovery.fill(0)}
        }
        require(exists)
        if(action=="unlock"||action=="recover"){
            lock();val m=read(mf)
            if(!guard(m))return JSONObject().put("status","denied").put("wait",((m.optLong("until")-System.currentTimeMillis())/1000).coerceAtLeast(1))
            val k=try{
                if(action=="unlock"){
                    val pk=pinKey(p,o.getString("pin"),m.getString("salt"))
                    try{open(pk,m.getJSONObject("pin"),"pin:"+p)}finally{pk.fill(0)}
                }else{
                    val rk=dec(o.getString("recovery").trim());require(rk.size==32)
                    try{open(rk,m.getJSONObject("recovery"),"recovery:"+p)}finally{rk.fill(0)}
                }
            }catch(_:Exception){return failure(p,m)}
            if(action=="recover"){
                val pin=o.getString("pin");require(pin.matches(Regex("[0-9]{4}")))
                val salt=enc(rnd(16));val pk=pinKey(p,pin,salt)
                try{m.put("salt",salt).put("pin",seal(pk,k,"pin:"+p))}finally{pk.fill(0)}
            }
            m.put("fail",0).put("until",0);write(mf,m);unlocked(p,k)
            return result
        }
        require(unlocked==p)
        if(action=="change"){
            val m=read(mf)
            if(!guard(m))return JSONObject().put("status","denied").put("wait",((m.optLong("until")-System.currentTimeMillis())/1000).coerceAtLeast(1))
            val pin=o.getString("pin");require(pin.matches(Regex("[0-9]{4}")))
            val k=try{
                val pk=pinKey(p,o.getString("oldPin"),m.getString("salt"))
                try{open(pk,m.getJSONObject("pin"),"pin:"+p)}finally{pk.fill(0)}
            }catch(_:Exception){return failure(p,m)}
            try{
                val salt=enc(rnd(16));val pk=pinKey(p,pin,salt)
                try{m.put("salt",salt).put("pin",seal(pk,k,"pin:"+p))}finally{pk.fill(0)}
                m.put("fail",0).put("until",0);write(mf,m);lock();return result
            }finally{k.fill(0)}
        }
        val key=dataKey?:throw IllegalStateException()
        val page=o.getInt("page");require(page in 0..4999)
        val f=File(dir(p),"page-"+page+".json")
        val aad="page-v1:"+p+":"+page
        if(action=="get"){
            val data=if(f.exists()||File(f.path+".bak").exists())String(open(key,read(f),aad),Charsets.UTF_8) else """{"date":"","strokes":[]}"""
            return result.put("value",data)
        }
        if(action=="put"){
            val value=o.getString("value");require(value.length in 2..1500000)
            val obj=JSONObject(value);require(obj.optJSONArray("strokes")!=null&&obj.optString("date").length<=32&&obj.optString("text").length<=12000)
            write(f,seal(key,value.toByteArray(Charsets.UTF_8),aad));return result
        }
        throw IllegalArgumentException()
    }
}
