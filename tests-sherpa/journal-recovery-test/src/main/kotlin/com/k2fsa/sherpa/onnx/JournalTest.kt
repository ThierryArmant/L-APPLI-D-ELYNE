package com.k2fsa.sherpa.onnx

import org.json.JSONObject
import java.io.File
import java.nio.file.Files
import java.security.SecureRandom
import java.util.Base64
import javax.crypto.Cipher
import javax.crypto.Mac
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

private val rng=SecureRandom()
private fun random(n:Int)=ByteArray(n).also{rng.nextBytes(it)}
private fun enc(b:ByteArray)=Base64.getUrlEncoder().withoutPadding().encodeToString(b)
private val syntheticKey=SecretKeySpec(random(32),"HmacSHA256")
private fun seal(key:ByteArray,plain:ByteArray,aad:String):JSONObject {
    val iv=random(12);val c=Cipher.getInstance("AES/GCM/NoPadding")
    c.init(Cipher.ENCRYPT_MODE,SecretKeySpec(key,"AES"),GCMParameterSpec(128,iv))
    c.updateAAD(aad.toByteArray(Charsets.UTF_8))
    return JSONObject().put("iv",enc(iv)).put("ct",enc(c.doFinal(plain)))
}
private val page="""{"date":"test","strokes":[{"color":"#4b2c70","points":[[0.1,0.2]],"erase":false}],"text":"Souvenir fictif"}"""
// Independent fixture using the on-disk V23 format and original PIN derivation.
private fun legacy(root:File,p:Int,pin:String):String {
    val k=random(32);val rec=random(32);val salt=enc(random(16))
    val mac=Mac.getInstance("HmacSHA256");mac.init(syntheticKey)
    val pk=mac.doFinal(("journal-pin-v1:"+p+":"+salt+":"+pin).toByteArray(Charsets.UTF_8))
    val folder=File(root,"journal-private-v1/p"+p).apply{mkdirs()}
    val meta=JSONObject().put("version",1).put("salt",salt).put("fail",0).put("until",0)
        .put("pin",seal(pk,k,"pin:"+p)).put("recovery",seal(rec,k,"recovery:"+p))
    File(folder,"vault.json").writeText(meta.toString())
    File(folder,"page-0.json").writeText(seal(k,page.toByteArray(Charsets.UTF_8),"page-v1:"+p+":0").toString())
    return enc(rec)
}
private fun call(v:LiloJournal,p:Int,action:String,vararg fields:Pair<String,Any>):JSONObject {
    val o=JSONObject().put("profile",p).put("action",action)
    for((k,value) in fields)o.put(k,value)
    return try{v.handle(o)}catch(e:Exception){JSONObject().put("status","error")}
}
private fun ok(o:JSONObject){check(o.getString("status")=="ok"){"unexpected status "+o.getString("status")}}
private fun denied(o:JSONObject){check(o.getString("status")=="denied")}
private fun blocked(o:JSONObject){check(o.getString("status")=="error")}
fun main(){
    val temp=Files.createTempDirectory("lilo-journal-test").toFile()
    try{
        val rec=legacy(temp,0,"1357");val rec2=legacy(temp,1,"8642")
        val pageFile=File(temp,"journal-private-v1/p0/page-0.json")
        val unchanged=pageFile.readBytes()
        val meta=File(temp,"journal-private-v1/p0/vault.json")
        val before=JSONObject(meta.readText())
        var clock=1_000_000L
        fun make()=LiloJournal(temp,{syntheticKey},{clock})
        var v=make()
        check(!call(v,0,"status").getBoolean("parentConfigured"))
        blocked(call(v,0,"configure_parent","parentPin" to "629413"))
        blocked(call(v,0,"get","page" to 0))
        ok(call(v,0,"unlock","pin" to "1357"))
        check(call(v,0,"get","page" to 0).getString("value")==page)
        check(call(v,0,"configure_parent","parentPin" to "123456").getString("status")=="weak")
        ok(call(v,0,"configure_parent","parentPin" to "629413"))
        val after=JSONObject(meta.readText())
        check(before.getJSONObject("pin").similar(after.getJSONObject("pin")))
        check(before.getJSONObject("recovery").similar(after.getJSONObject("recovery")))
        check(after.has("parent")&&after.has("parentSalt"))
        check(!meta.readText().contains("629413")&&!meta.readText().contains(rec))
        denied(call(v,0,"configure_parent","parentPin" to "837195"))
        denied(call(v,0,"configure_parent","parentPin" to "837195","current" to "111111"))
        blocked(call(v,1,"configure_parent","parentPin" to "837195"))
        ok(call(v,0,"configure_parent","parentPin" to "837195","current" to "629413"))
        v.lock()
        denied(call(v,0,"recover_parent","parentPin" to "629413","pin" to "2468"))
        repeat(4){denied(call(v,0,"recover_parent","parentPin" to "444444","pin" to "2468"))}
        v=make() // lockout persists through process restart.
        val wait=call(v,0,"recover_parent","parentPin" to "837195","pin" to "2468")
        denied(wait);check(wait.getLong("wait")>0)
        ok(call(v,0,"unlock","pin" to "1357")) // parent throttle independent.
        v.lock()
        repeat(5){denied(call(v,0,"unlock","pin" to "0000"))}
        // Allow parent throttle to expire, then immediately establish a fresh child throttle.
        clock+=31_000
        denied(call(v,0,"unlock","pin" to "0000"))
        ok(call(v,0,"recover_parent","parentPin" to "837195","pin" to "2468"))
        blocked(call(v,0,"get","page" to 0))
        check(call(v,1,"recover_parent","parentPin" to "837195","pin" to "2468").getString("status")=="unconfigured")
        denied(call(v,0,"unlock","pin" to "1357"))
        ok(call(v,0,"unlock","pin" to "2468"))
        check(call(v,0,"get","page" to 0).getString("value")==page)
        check(pageFile.readBytes().contentEquals(unchanged))
        v.lock()
        ok(call(v,1,"recover","recovery" to rec2,"pin" to "9753"))
        ok(call(v,1,"configure_parent","parentPin" to "174529"))
        v.lock()
        ok(call(v,1,"unlock","pin" to "9753"))
        check(call(v,1,"get","page" to 0).getString("value")==page)
        v.lock()
        ok(call(v,0,"recover","recovery" to rec,"pin" to "7482")) // long key still works.
        ok(call(v,0,"configure_parent","parentPin" to "285914","current" to rec))
        v.lock()
        ok(call(v,0,"recover_parent","parentPin" to "285914","pin" to "6491"))
        blocked(call(v,0,"get","page" to 0))
        ok(call(v,0,"unlock","pin" to "6491"))
        check(pageFile.readBytes().contentEquals(unchanged))
        check(call(v,0,"get","page" to 0).getString("value")==page)
        v.lock()
        val created=call(v,2,"create","pin" to "1234");ok(created)
        check(created.getString("recovery").matches(Regex("[A-Za-z0-9_-]{43}")))
        ok(call(v,2,"configure_parent","parentPin" to "218463"))
        v.lock()
        ok(call(v,2,"recover_parent","parentPin" to "218463","pin" to "9876"))
        blocked(call(v,2,"get","page" to 0))
        ok(call(v,2,"unlock","pin" to "9876"))
        println("OK : vrai AES-GCM/HMAC sur coffre V23 fictif, migration sans modifier les pages, 3 profils, throttles persistants, ancien secours, changement parent protégé, récupération sans ouverture.")
    }finally{temp.deleteRecursively()}
}
