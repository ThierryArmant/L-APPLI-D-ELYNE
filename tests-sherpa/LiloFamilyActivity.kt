package com.k2fsa.sherpa.onnx

import android.app.Activity
import android.app.AlertDialog
import android.content.Intent
import android.graphics.Color
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Network
import android.net.Uri
import android.os.Bundle
import android.text.InputFilter
import android.text.InputType
import android.util.AtomicFile
import android.view.View
import android.view.WindowManager
import android.widget.*
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import org.json.JSONObject
import java.io.File
import java.util.concurrent.Executors

/**
 * Native, local family directory. The dedicated client, not the carnet WebView,
 * owns the SIP account and network. No CALL_PHONE, INTERNET or location permission.
 * Experimental until the provider's whitelist and incoming calls are verified.
 */
class LiloFamilyActivity : Activity() {
    private val slots = linkedMapOf("papa" to "Papa", "maman" to "Maman", "mamie" to "Mamie")
    private val executor = Executors.newSingleThreadExecutor()
    private val file by lazy { AtomicFile(File(filesDir, "lilo-family-v1.json")) }
    private val tries by lazy { getSharedPreferences("lilo-family-attempts", MODE_PRIVATE) }
    private var dialog: AlertDialog? = null
    private var generation = 0
    private var screenActive = false
    private var lastNet: Boolean? = null
    private var networkRegistered=false
    private val networkCallback=object:ConnectivityManager.NetworkCallback(){
        override fun onAvailable(network:Network){refreshNetwork()}
        override fun onLost(network:Network){refreshNetwork()}
        override fun onCapabilitiesChanged(network:Network,caps:NetworkCapabilities){refreshNetwork()}
    }
    private fun refreshNetwork(){
        runOnUiThread{
            if(screenActive && dialog?.isShowing!=true && lastNet!=online())render()
        }
    }
    private companion object { val checking = java.util.concurrent.atomic.AtomicBoolean(false) }
    private data class Config(val salt: String, val hash: String, val confirmed: Boolean, val numbers: Map<String, String>)

    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        WindowCompat.setDecorFitsSystemWindows(window, false)
    }
    override fun onResume() {
        super.onResume(); screenActive = true; render()
        if(android.os.Build.VERSION.SDK_INT>=24 && !networkRegistered)try{
            val manager=getSystemService(ConnectivityManager::class.java)
            if(manager!=null){
                manager.registerDefaultNetworkCallback(networkCallback)
                networkRegistered=true
            }
        }catch(_:Exception){}
    }
    override fun onPause() {
        screenActive = false; generation++; dialog?.dismiss(); dialog = null
        if(networkRegistered){
            try{getSystemService(ConnectivityManager::class.java)?.unregisterNetworkCallback(networkCallback)}catch(_:Exception){}
            networkRegistered=false
        }
        super.onPause()
    }
    override fun onDestroy() { executor.shutdown(); super.onDestroy() }

    private fun loadConfig(): Config? = try {
        val raw = file.openRead().use {
            val bytes = ByteArray(8193)
            var size=0
            while(size<bytes.size){
                val n=it.read(bytes,size,bytes.size-size)
                if(n<0)break
                if(n==0)throw java.io.IOException()
                size+=n
            }
            require(size<=8192)
            String(bytes,0,size,Charsets.UTF_8)
        }
        val obj = JSONObject(raw)
        require(obj.getInt("version") == 1)
        val salt=obj.getString("salt"); val hash=obj.getString("hash")
        require(LiloFamilyPolicy.validSecret(salt,hash))
        val contacts=obj.getJSONObject("contacts")
        val numbers=mutableMapOf<String,String>()
        for(id in contacts.keys()) {
            require(LiloFamilyPolicy.validId(id))
            val n=LiloFamilyPolicy.normalize(contacts.getString(id)) ?: error("invalid number")
            numbers[id]=n
        }
        Config(salt,hash,obj.getBoolean("confirmed"),numbers)
    } catch(_:Exception){ null }

    private fun saveConfig(config: Config) {
        val json=JSONObject().put("version",1).put("salt",config.salt).put("hash",config.hash)
            .put("confirmed",config.confirmed).put("contacts",JSONObject(config.numbers))
        val stream=file.startWrite()
        try {stream.write(json.toString().toByteArray(Charsets.UTF_8)); file.finishWrite(stream)}
        catch(e:Exception){file.failWrite(stream);throw e}
    }

    private fun online(): Boolean {
        return try {
            val cm=getSystemService(ConnectivityManager::class.java) ?: return false
            val caps=cm.getNetworkCapabilities(cm.activeNetwork)
            caps != null && caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) &&
                caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) &&
                caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
        } catch(_:Exception){ false }
    }

    private fun callIntent(number: String) = Intent(Intent.ACTION_DIAL, Uri.fromParts("tel",number,null))
        .setPackage(LiloFamilyPolicy.CLIENT)
    private fun clientPresent(): Boolean = try {
        callIntent("+33600000000").resolveActivity(packageManager) != null
    } catch(_:Exception){false}

    private fun dp(value:Int)=(value*resources.displayMetrics.density+0.5f).toInt()
    private fun column()=LinearLayout(this).apply { orientation=LinearLayout.VERTICAL }
    private fun label(text:String, size:Float=16f, color:Int=Color.rgb(31,53,70))=TextView(this).apply {
        this.text=text; textSize=size; setTextColor(color); setPadding(0,dp(8),0,dp(8))
    }
    private fun button(text:String, action:()->Unit)=Button(this).apply {
        this.text=text; isAllCaps=false; textSize=18f; minHeight=dp(52); setOnClickListener{action()}
    }
    private fun message(text:String) {
        if(!screenActive)return
        dialog?.dismiss()
        dialog=AlertDialog.Builder(this).setMessage(text).setPositiveButton("Compris",null).show()
    }

    private fun render() {
        val config=loadConfig()
        val net=online(); lastNet=net; val client=clientPresent()
        val page=column().apply { setBackgroundColor(Color.rgb(245,248,251));setPadding(dp(18),dp(10),dp(18),dp(16)) }
        val scroll=ScrollView(this).apply { isFillViewport=true;addView(page) }
        setContentView(scroll)
        ViewCompat.setOnApplyWindowInsetsListener(scroll){v,insets->
            val bars=insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout() or WindowInsetsCompat.Type.ime())
            v.setPadding(bars.left,bars.top,bars.right,bars.bottom);insets
        }
        ViewCompat.requestApplyInsets(scroll)
        page.addView(button("← Mon carnet"){finish()})
        page.addView(label("Ma famille et SOS",28f))
        page.addView(label(when{
            !net -> "Pas de Wi-Fi avec accès Internet. Les appels ne peuvent pas partir."
            config?.confirmed!=true -> "Wi-Fi détecté · appels non configurés."
            !client -> "Wi-Fi détecté · client téléphonique indisponible."
            else -> "Wi-Fi détecté · disponibilité de la ligne à confirmer dans le client."
        }))
        for((id,name) in slots){
            val available=LiloFamilyPolicy.canDial(config?.confirmed==true,net,client,id,config?.numbers?.get(id))
            page.addView(button(if(available) "Appeler $name" else "$name · indisponible"){
                if(available) confirmCall(id,name)
                else message("L’appel vers $name n’est pas disponible. Demande à un adulte de vérifier le Wi-Fi et la configuration.")
            })
        }
        page.addView(label("Besoin de secours ?",23f,Color.rgb(164,39,39)))
        page.addView(label("112 — urgences • 15 — SAMU",19f))
        page.addView(label("Cette tablette Wi-Fi ne peut pas garantir un appel aux secours. Demande immédiatement à un adulte d’appeler le 112 ou le 15 depuis un téléphone. Si tu peux, indique où tu es."))
        page.addView(button("Vérifier la connexion"){render()})
        page.addView(button("Réglages parents"){parentGate()})
    }

    private fun confirmCall(id:String,name:String){
        dialog?.dismiss()
        dialog=AlertDialog.Builder(this).setTitle("Appeler $name ?")
            .setMessage("La communication s’ouvrira dans le client téléphonique. Vérifie que le numéro est prêt, puis touche Appeler.")
            .setNegativeButton("Annuler",null).setPositiveButton("Continuer"){_,_->dial(id)}.show()
    }
    private fun dial(id:String) {
        if(!screenActive)return
        val cfg=loadConfig();val number=cfg?.numbers?.get(id)
        if(!LiloFamilyPolicy.canDial(cfg?.confirmed==true,online(),clientPresent(),id,number)){
            message("Appel indisponible. Demande à un adulte de t’aider.");return
        }
        val safe=LiloFamilyPolicy.normalize(number) ?: return
        try {startActivity(callIntent(safe))}
        catch(_:Exception){message("Impossible d’ouvrir le client téléphonique. Aucun appel n’a été confirmé.")}
    }

    private fun parentGate(){
        val cfg=loadConfig()
        if(cfg==null){message("Le parent doit initialiser le code via le PC. Aucune communication n’est activée.");return}
        if(checking.get()){message("Vérification en cours.");return}
        if(tries.getLong("blockedUntil",0)>System.currentTimeMillis()){message("Patiente avant de réessayer.");return}
        val pin=EditText(this).apply{
            inputType=InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_VARIATION_PASSWORD
            filters=arrayOf(InputFilter.LengthFilter(6));hint="Code parent à six chiffres"
        }
        dialog?.dismiss()
        val gate=AlertDialog.Builder(this).setTitle("Réglages parents").setView(pin)
            .setNegativeButton("Annuler",null).setPositiveButton("Vérifier",null).create()
        dialog=gate;gate.show()
        gate.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener{
            if(pin.text.length!=6){pin.error="Six chiffres";return@setOnClickListener}
            if(!checking.compareAndSet(false,true)){pin.error="Vérification en cours.";return@setOnClickListener}
            gate.getButton(AlertDialog.BUTTON_POSITIVE).isEnabled=false
            val epoch=++generation
            val code=CharArray(pin.text.length){pin.text[it]};pin.text.clear()
            executor.execute{
                val ok=try{LiloFamilyPolicy.verifyPin(code,cfg.salt,cfg.hash)}finally{code.fill('\u0000')}
                // Count failed attempts even if the screen was left during verification.
                if(ok) tries.edit().clear().commit()
                else {
                    val count=tries.getInt("count",0)+1
                    val edit=tries.edit()
                    if(count>=5)edit.putInt("count",0).putLong("blockedUntil",System.currentTimeMillis()+30000)
                    else edit.putInt("count",count)
                    edit.commit()
                }
                checking.set(false)
                runOnUiThread{
                    if(!screenActive||epoch!=generation||!gate.isShowing)return@runOnUiThread
                    gate.dismiss()
                    if(ok && loadConfig()==cfg) parentSettings(cfg)
                    else message("Code incorrect ou configuration modifiée.")
                }
            }
        }
        gate.setOnDismissListener{ generation++ }
    }
    private fun parentSettings(cfg:Config) {
        val body=column().apply{setPadding(dp(16),dp(6),dp(16),dp(6))}
        val fields=slots.mapValues{(id,name)->
            body.addView(label(name))
            EditText(this).apply{
                inputType=InputType.TYPE_CLASS_PHONE; filters=arrayOf(InputFilter.LengthFilter(40))
                setText(cfg.numbers[id].orEmpty());hint="Numéro français (facultatif)"
                body.addView(this)
            }
        }
        val verified=CheckBox(this).apply {
            text="J’ai vérifié le filtrage des appels entrants ET sortants par le fournisseur et les restrictions du client, ainsi que les appels réels avec ces numéros. Je confirme que le 112 et le 15 ne sont pas activés."
            isChecked=false
        }
        body.addView(verified)
        body.addView(label("Décoché : appels bloqués. Ne confirmer qu’après les essais avec un adulte. Le compte SIP est configuré séparément ; aucun mot de passe SIP n’est stocké dans Lilo.",14f))
        val scroll=ScrollView(this).apply{addView(body)}
        val settings=AlertDialog.Builder(this).setTitle("Contacts autorisés").setView(scroll)
            .setNegativeButton("Annuler",null).setPositiveButton("Enregistrer",null).create()
        dialog=settings;settings.show()
        settings.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
            val numbers=mutableMapOf<String,String>()
            for((id,field) in fields){
                val raw=field.text.toString().trim()
                if(raw.isEmpty()) continue
                val normalized=LiloFamilyPolicy.normalize(raw)
                if(normalized==null){field.error="Numéro français fixe ou mobile valide (hors 08 et numéros courts).";return@setOnClickListener}
                numbers[id]=normalized
            }
            if(verified.isChecked && numbers.isEmpty()){verified.error="Ajoute au moins un contact.";return@setOnClickListener}
            try{saveConfig(cfg.copy(confirmed=verified.isChecked,numbers=numbers));settings.dismiss();render()}
            catch(_:Exception){message("Enregistrement impossible. Configuration précédente conservée.")}
        }
    }
}
