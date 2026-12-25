#!/usr/bin/env python3
"""Apply voice-only integration to the assembled Android Activity, not to the other branches.
Strict anchors fail rather than silently overwrite another participant's code.
"""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def replace(old,new):
    global s
    if s.count(old)!=1: raise RuntimeError(f'Activity anchor count {s.count(old)}: {old[:100]}')
    s=s.replace(old,new,1)
replace('    private lateinit var web: WebView', '''    private lateinit var web: WebView
    private val estelle by lazy { LiloEstelle(applicationContext) }
    private var voiceDeferredMic: Session? = null // UI only; never record while native speech is active''')
replace('                cancelAll()\n                aiCancelled=true;', '''                cancelAll()
                estelle.suspend()
                aiCancelled=true;''')
replace('                            if (pending?.id == id) pending = null', '''                            if (pending?.id == id) pending = null
                            if (voiceDeferredMic?.id == id) voiceDeferredMic = null''')
replace('        web.loadUrl(HOME)', '''        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(web, "StitchVoice", setOf("https://$HOST")) { _, message, origin, main, reply ->
                if (!main || origin.host != HOST) return@addWebMessageListener
                val raw=message.data ?: return@addWebMessageListener
                if(raw.length>8192) return@addWebMessageListener
                val obj=try{JSONObject(raw)}catch(_:Exception){return@addWebMessageListener}
                val id=obj.optLong("id",-1L)
                if(id<=0L || id>9007199254740991L)return@addWebMessageListener
                fun event(type:String,reason:String="") {
                    val payload=JSONObject().put("id",id).put("type",type).put("reason",reason).toString()
                    runOnUiThread {
                        try{reply.postMessage(payload)}catch(_:Exception){}
                        if(type=="done" || type=="cancelled" || type=="error") resumeDeferredMic()
                    }
                }
                when(obj.optString("action")) {
                    "prepare" -> if(foreground) estelle.prepare{status->event("status",status)} else event("status","unavailable")
                    "say" -> {
                        val text=obj.optString("text")
                        if(!foreground || text.isBlank() || text.length>2500 || estelle.busy){event("error","unavailable");return@addWebMessageListener}
                        // Release queued/running ASR before first PCM. All record work shares worker.
                        val interrupted=current
                        cancelAll()
                        if(interrupted!=null)try{interrupted.reply.postMessage(JSONObject().put("id",interrupted.id).put("type","error").put("text","aborted").toString())}catch(_:Exception){}
                        val barrier=java.util.concurrent.CountDownLatch(1)
                        try {worker.execute{barrier.countDown()}}catch(_:Exception){event("error","unavailable");return@addWebMessageListener}
                        if(!estelle.say(id,text,obj.optBoolean("slow",false),barrier){type,reason->event(type,reason)})event("error","unavailable")
                    }
                    "stop" -> estelle.stop(id)
                }
            }
        }
        web.loadUrl(HOME)''')
replace('    override fun onPause() {\n        foreground = false', '''    override fun onPause() {
        foreground = false
        voiceDeferredMic=null; estelle.suspend()''')
replace('    override fun onDestroy() {\n        cancelAll()', '''    override fun onDestroy() {
        cancelAll()
        estelle.close()''')
replace('    private fun cancelAll() {\n        pending = null', '''    override fun onTrimMemory(level:Int) {
        super.onTrimMemory(level)
        if(level>=android.content.ComponentCallbacks2.TRIM_MEMORY_RUNNING_LOW)estelle.trim()
    }
    private fun resumeDeferredMic() {
        if(estelle.busy)return
        val session=voiceDeferredMic ?: return
        voiceDeferredMic=null
        if(foreground && current===session && !session.stop && !session.abort)launch(session)
    }
    private fun cancelAll() {
        voiceDeferredMic=null
        pending = null''')
replace('    private fun launch(s: Session) {\n        if (s.language != "fr")', '''    private fun launch(s: Session) {
        if(estelle.busy){voiceDeferredMic=s;return}
        if (s.language != "fr")''')
p.write_text(s)
