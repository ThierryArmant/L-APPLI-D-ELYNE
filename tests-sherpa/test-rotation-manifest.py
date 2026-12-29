"""Manifest regression: preserve existing flags and leave family activity unchanged."""
from pathlib import Path
import runpy
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parent
m = runpy.run_path(str(root / "configure-rotation.py"))
configure, flags, ns = m["configure"], m["FLAGS"], m["ANDROID"]
for name in (".MainActivity", "MainActivity", "com.k2fsa.sherpa.onnx.MainActivity"):
    for existing in ("", ' android:configChanges="uiMode|orientation"'):
        manifest = '<manifest xmlns:android="http://schemas.android.com/apk/res/android"><application>' + \
            f'<activity android:name="{name}"{existing} android:exported="true"/>' + \
            '<activity android:name=".LiloFamilyActivity" android:exported="false"/>' + \
            '</application></manifest>'
        changed = configure(manifest)
        a, b = ET.fromstring(changed).findall("./application/activity")
        assert set(flags) <= set(a.get(ns + "configChanges").split("|"))
        assert a.get(ns + "exported") == "true"
        assert b.get(ns + "configChanges") is None
        if existing:
            assert "uiMode" in a.get(ns + "configChanges").split("|")
        assert configure(changed) == changed
try:
    configure('<manifest><application/></manifest>')
except ValueError:
    pass
else:
    raise AssertionError("Missing MainActivity must fail")
native = (root / "PilotActivity.kt").read_text()
assert "override fun onConfigurationChanged" in native
block = native.split("override fun onConfigurationChanged", 1)[1].split("override fun onResume", 1)[0]
assert "super.onConfigurationChanged(newConfig)" in block and "requestApplyInsets" in block
assert not any(x in block for x in ("loadUrl", "setContentView", "profileLock", "closeJournal"))
build = (root / "build-android36.sh").read_text()
assert 'configure-rotation.py" app/src/main/AndroidManifest.xml' in build
print("OK: MainActivity conserve la WebView lors d'une rotation, autres activités et verrouillages inchangés (contrôle statique).")
