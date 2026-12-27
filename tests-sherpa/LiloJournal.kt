package com.k2fsa.sherpa.onnx

import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.AtomicFile
import android.util.Base64
import org.json.JSONObject
import java.io.File
import java.security.Key
import java.security.KeyStore
import java.security.MessageDigest
import java.security.SecureRandom
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.Mac
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

/* No network, logs, generic export or profile-store mirror. Worker thread only.
   PIN wrapping key is derived with a non-exportable Android Keystore HMAC key;
   recovery is a separate high-entropy secret, displayed once, never stored in clear.
   V24 adds an optional parent PIN wrapping the same data key, with independent throttling. */
class LiloJournal internal constructor(private val files: File, private val hmacKey:()->Key, private val now:()->Long) {
    constructor(files:File):this(files,{androidJournalKey()},{System.currentTimeMillis()})
    companion object {
        private const val ALIAS="lilo-journal-pin-v1"
        private fun androidJournalKey():Key {
            val ks=KeyStore.getInstance("AndroidKeyStore").apply{load(null)}
            if(!ks.containsAlias(ALIAS)){
                val gen=KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_HMAC_SHA256,"AndroidKeyStore")
                gen.init(KeyGenParameterSpec.Builder(ALIAS,KeyProperties.PURPOSE_SIGN).setKeySize(256).build())
                gen.generateKey()
            }
            return ks.getKey(ALIAS,null)
        }
    }
    private val random=SecureRandom()
    private var unlocked=-1
    private var dataKey:ByteArray?=null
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
    private fun codeKey(p:Int,code:String,salt:String,parent:Boolean=false):ByteArray {
        require(code.matches(Regex(if(parent)"[0-9]{6}" else "[0-9]{4}")))
        val mac=Mac.getInstance("HmacSHA256")
        mac.init(hmacKey())
        // Preserve the exact V23 PIN derivation; parent keys have a distinct domain.
        val domain=if(parent)"journal-parent-v1:" else "journal-pin-v1:"
        return mac.doFinal((domain+p+":"+salt+":"+code).toByteArray(Charsets.UTF_8))
    }
    private fun pinKey(p:Int,pin:String,salt:String)=codeKey(p,pin,salt,false)
    private fun validParent(code:String):Boolean {
        if(!code.matches(Regex("[0-9]{6}")))return false
        if(code.toSet().size<3)return false
        if("0123456789012345".contains(code)||"9876543210987654".contains(code))return false
        if(code.substring(0,3)==code.substring(3,6))return false
        return true
    }
    private fun setParent(p:Int,m:JSONObject,k:ByteArray,code:String){
        require(validParent(code))
        val salt=enc(rnd(16));val pk=codeKey(p,code,salt,true)
        try{m.put("parentSalt",salt).put("parent",seal(pk,k,"parent:"+p))}
        finally{pk.fill(0)}
        resetFailures(m,"parent")
    }
    private fun parentKey(p:Int,m:JSONObject,code:String):ByteArray {
        require(m.has("parent")&&m.has("parentSalt"))
        val pk=codeKey(p,code,m.getString("parentSalt"),true)
        try{return open(pk,m.getJSONObject("parent"),"parent:"+p)}
        finally{pk.fill(0)}
    }
    private fun recoveryKey(p:Int,m:JSONObject,code:String):ByteArray {
        require(code.matches(Regex("[A-Za-z0-9_-]{43}")))
        val raw=dec(code)
        try{require(raw.size==32);return open(raw,m.getJSONObject("recovery"),"recovery:"+p)}
        finally{raw.fill(0)}
    }
    private fun resetPin(p:Int,m:JSONObject,k:ByteArray,pin:String){
        val salt=enc(rnd(16));val pk=pinKey(p,pin,salt)
        try{m.put("salt",salt).put("pin",seal(pk,k,"pin:"+p))}
        finally{pk.fill(0)}
        resetFailures(m,"pin")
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
    private fun counter(kind:String)=if(kind=="pin")"fail" else kind+"Fail"
    private fun until(kind:String)=if(kind=="pin")"until" else kind+"Until"
    private fun guard(m:JSONObject,kind:String="pin"):Boolean=now()>=m.optLong(until(kind),0)
    private fun denied(m:JSONObject,kind:String="pin")=JSONObject().put("status","denied")
        .put("wait",((m.optLong(until(kind),0)-now()+999)/1000).coerceAtLeast(1))
    private fun resetFailures(m:JSONObject,kind:String){m.put(counter(kind),0).put(until(kind),0)}
    private fun failure(p:Int,m:JSONObject,kind:String="pin"):JSONObject {
        val n=(m.optInt(counter(kind),0)+1).coerceAtMost(20)
        val delay=if(n<5)0L else (30_000L shl (n-5).coerceAtMost(6))
        m.put(counter(kind),n).put(until(kind),now()+delay);write(meta(p),m)
        return JSONObject().put("status","denied").put("wait",delay/1000)
    }
    private fun unlocked(p:Int,k:ByteArray){lock();unlocked=p;dataKey=k}
    fun handle(o:JSONObject):JSONObject {
        val p=o.getInt("profile");require(p in 0..3)
        val result=JSONObject().put("status","ok")
        val action=o.getString("action")
        if(action=="lock"){lock();return result}
        val mf=meta(p);val exists=mf.exists()||File(mf.path+".bak").exists()
        if(action=="status"){return result.put("exists",exists).put("parentConfigured",exists&&read(mf).has("parent"))}
        if(action=="create"){
            require(!exists)
            val pin=o.getString("pin");require(pin.matches(Regex("[0-9]{4}")))
            val salt=enc(rnd(16));val k=rnd(32);val recovery=rnd(32)
            val pk=pinKey(p,pin,salt)
            try{
                val m=JSONObject().put("version",1).put("salt",salt).put("fail",0).put("until",0)
                    .put("pin",seal(pk,k,"pin:"+p)).put("recovery",seal(recovery,k,"recovery:"+p))
                write(mf,m);unlocked(p,k)
                return result.put("recovery",enc(recovery)).put("parentConfigured",false)
            }finally{pk.fill(0);recovery.fill(0)}
        }
        require(exists)
        if(action=="unlock"||action=="recover"||action=="recover_parent"){
            lock();val m=read(mf)
            val kind=when(action){"recover"->"recovery";"recover_parent"->"parent";else->"pin"}
            if(!guard(m,kind))return denied(m,kind)
            // Validate new PIN before accessing the vault or incrementing credential failure counters.
            val pin=o.getString("pin");require(pin.matches(Regex("[0-9]{4}")))
            if(action=="recover_parent"&&!m.has("parent"))return JSONObject().put("status","unconfigured")
            val k=try{
                when(action){
                    "unlock"->{
                        val pk=pinKey(p,pin,m.getString("salt"))
                        try{open(pk,m.getJSONObject("pin"),"pin:"+p)}finally{pk.fill(0)}
                    }
                    "recover"->recoveryKey(p,m,o.getString("recovery"))
                    else->parentKey(p,m,o.getString("parentPin"))
                }
            }catch(_:Exception){return failure(p,m,kind)}
            var retained=false
            try{
                if(action!="unlock")resetPin(p,m,k,pin)
                resetFailures(m,kind);write(mf,m)
                // A parent recovery changes only the wrapping key; it does not open the pages.
                // Keep the legacy recovery session for initial parent enrolment / V23 compatibility.
                if(action!="recover_parent"){unlocked(p,k);retained=true}
                return result.put("parentConfigured",m.has("parent"))
            }finally{if(!retained)k.fill(0)}
        }
        if(action=="configure_parent"){
            // First registration requires the child PIN or legacy recovery to have opened this profile.
            // Replacing an existing parent credential additionally requires that credential or the long key.
            require(unlocked==p)
            val k=dataKey?:throw IllegalStateException()
            val m=read(mf);val newCode=o.getString("parentPin")
            if(!validParent(newCode))return JSONObject().put("status","weak")
            if(m.has("parent")){
                val old=o.optString("current");val kind=if(old.matches(Regex("[0-9]{6}")))"parent" else "recovery"
                if(!guard(m,kind))return denied(m,kind)
                val proof=try{if(kind=="parent")parentKey(p,m,old) else recoveryKey(p,m,old)}
                    catch(_:Exception){return failure(p,m,kind)}
                val same=try{MessageDigest.isEqual(k,proof)}finally{proof.fill(0)}
                if(!same)return failure(p,m,kind)
                resetFailures(m,kind)
            }
            setParent(p,m,k,newCode);write(mf,m)
            return result.put("parentConfigured",true)
        }
        require(unlocked==p)
        if(action=="change"){
            val m=read(mf)
            if(!guard(m))return denied(m)
            val pin=o.getString("pin");require(pin.matches(Regex("[0-9]{4}")))
            val k=try{
                val pk=pinKey(p,o.getString("oldPin"),m.getString("salt"))
                try{open(pk,m.getJSONObject("pin"),"pin:"+p)}finally{pk.fill(0)}
            }catch(_:Exception){return failure(p,m)}
            try{
                resetPin(p,m,k,pin);write(mf,m);lock();return result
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
