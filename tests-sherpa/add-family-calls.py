#!/usr/bin/env python3
"""Ciblé et réapplicable après l'assemblage. Aucun réseau pour le carnet."""
from pathlib import Path
import argparse

def once(source, old, new, marker):
    if marker in source:
        if new not in source:
            raise ValueError(f"Raccord déjà modifié : {marker}")
        return source
    if source.count(old)!=1:
        raise ValueError(f"Ancre absente ou ambiguë : {marker}")
    return source.replace(old,new,1)

def patch(root):
    native=root/"tests-sherpa/PilotActivity.kt"
    build=root/"tests-sherpa/build-android36.sh"
    n=native.read_text(); b=build.read_text()
    n=once(n,"    @Volatile private var foreground = false",
        "    @Volatile private var foreground = false\n    private var familyOpening = false // Lilo family-calls",
        "private var familyOpening")
    n=once(n,"""        frame.addView(web, android.widget.FrameLayout.LayoutParams(
            android.view.ViewGroup.LayoutParams.MATCH_PARENT,
            android.view.ViewGroup.LayoutParams.MATCH_PARENT))
        setContentView(frame)""","""        // Lilo family-calls: barre réservée, jamais au-dessus des contrôles pédagogiques.
        val familyLayout = android.widget.LinearLayout(this).apply {
            orientation = android.widget.LinearLayout.VERTICAL
        }
        val familyBar = android.widget.LinearLayout(this).apply {
            orientation = android.widget.LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.END or android.view.Gravity.CENTER_VERTICAL
            setBackgroundColor(android.graphics.Color.rgb(240,245,249))
        }
        val familyButton = android.widget.Button(this).apply {
            text = "Ma famille et SOS"
            isAllCaps = false
            contentDescription = "Ouvrir les contacts de ma famille et les informations de secours"
            minHeight = (48 * resources.displayMetrics.density).toInt()
            setOnClickListener { openFamilyCalls() }
        }
        familyBar.addView(familyButton)
        familyLayout.addView(familyBar, android.widget.LinearLayout.LayoutParams(-1,-2))
        familyLayout.addView(web, android.widget.LinearLayout.LayoutParams(-1,0,1f))
        frame.addView(familyLayout, android.widget.FrameLayout.LayoutParams(-1,-1))
        setContentView(frame)""","val familyLayout")
    n=once(n,"    override fun onResume() {\n        super.onResume()\n        foreground = true",
        """    private fun openFamilyCalls() {
        if (!foreground || familyOpening) return
        familyOpening = true
        cancelAll()
        aiCancelled=true; resident.cancel(); aiProcess?.destroyForcibly()
        var launched=false
        fun open() {
            if(launched)return
            launched=true
            if(!foreground){familyOpening=false;return}
            try{startActivity(Intent(this,LiloFamilyActivity::class.java))}
            catch(_:Exception){familyOpening=false}
        }
        // Pause explicit music and speech; the native onPause stops Sherpa.
        val js = "(function(){try{if(typeof leisure!=='undefined')leisure.pause()}catch(e){};" +
            "try{if(typeof silence==='function')silence()}catch(e){};" +
            "try{if(typeof stopVoice==='function')stopVoice()}catch(e){};" +
            "try{if(window.speechSynthesis)window.speechSynthesis.cancel()}catch(e){};" +
            "document.querySelectorAll('audio,video').forEach(function(m){try{m.pause()}catch(e){}})})()"
        web.evaluateJavascript(js){open()}
        web.postDelayed({open()}, 400)
    }

    override fun onResume() {
        super.onResume()
        foreground = true
        familyOpening = false""","private fun openFamilyCalls()")
    n=once(n,"if (!foreground) { send(s,\"error\",\"aborted\"); return }",
        "if (!foreground || familyOpening) { send(s,\"error\",\"aborted\"); return }",
        "if (!foreground || familyOpening) { send")
    anchor="shutil.copy2(root/'tests-sherpa/PilotActivity.kt',Path('app/src/main/java/com/k2fsa/sherpa/onnx/MainActivity.kt'))"
    b=once(b,anchor,anchor+"""
# Lilo family-calls : isolated OS call handoff, no INTERNET permission.
for name in ('LiloFamilyActivity.kt','LiloFamilyPolicy.java'):
    shutil.copy2(root/'tests-sherpa'/name,Path('app/src/main/java/com/k2fsa/sherpa/onnx')/name)
family_icon=Path('app/src/main/res/drawable/lilo_family_icon.xml')
family_icon.parent.mkdir(parents=True,exist_ok=True)
shutil.copy2(root/'tests-sherpa/LiloFamilyIcon.xml',family_icon)
p=Path('app/src/main/AndroidManifest.xml')
s=p.read_text()
assert 'android.permission.INTERNET' not in s
assert 'android.permission.CALL_PHONE' not in s
if 'android.permission.ACCESS_NETWORK_STATE' not in s:
    assert s.count('<application')==1
    s=s.replace('<application','<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />\\n    <application',1)
if 'org.linphone' not in s:
    if '<queries>' in s:
        s=s.replace('<queries>','<queries>\\n        <package android:name="org.linphone" />',1)
    else:
        assert s.count('<application')==1
        s=s.replace('<application','<queries><package android:name="org.linphone" /></queries>\\n    <application',1)
assert s.count('</application>')==1
s=s.replace('</application>','    <activity android:name="com.k2fsa.sherpa.onnx.LiloFamilyActivity" android:exported="false" android:taskAffinity="fr.carnet.elyne.family" />\\n    <activity-alias android:name="com.k2fsa.sherpa.onnx.LiloFamilyLauncher" android:targetActivity="com.k2fsa.sherpa.onnx.LiloFamilyActivity" android:label="Lilo - Famille et SOS" android:icon="@drawable/lilo_family_icon" android:exported="true"><intent-filter><action android:name="android.intent.action.MAIN" /><category android:name="android.intent.category.LAUNCHER" /></intent-filter></activity-alias>\\n    </application>',1)
p.write_text(s)""","Lilo family-calls : isolated OS call handoff")
    b=once(b,"# Voix pédagogiques intégrées : modèles Piper publics, version stable et fiches de licence.",
        'python3 "$ROOT/tests-sherpa/test-family-calls.py"\n# Voix pédagogiques intégrées : modèles Piper publics, version stable et fiches de licence.',
        'python3 "$ROOT/tests-sherpa/test-family-calls.py"')
    permission="if grep -q 'android.permission.INTERNET' \"$ROOT/out/permissions.txt\"; then echo 'Permission Internet interdite'; exit 1; fi"
    b=once(b,permission,permission+"""
if grep -q 'android.permission.CALL_PHONE' "$ROOT/out/permissions.txt"; then echo 'Permission CALL_PHONE interdite'; exit 1; fi
grep -q 'android.permission.ACCESS_NETWORK_STATE' "$ROOT/out/permissions.txt"
""","Permission CALL_PHONE interdite")
    native.write_text(n)
    build.write_text(b)

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("root",nargs="?",default=".")
    try:patch(Path(p.parse_args().root))
    except ValueError as exc:raise SystemExit(str(exc))
