#!/usr/bin/env bash
set -euo pipefail
ROOT="$(pwd)"
git clone --depth 1 --branch v2.0.4 https://github.com/k2-fsa/sherpa-onnx.git /tmp/tess-sherpa-source
cd /tmp/tess-sherpa-source/android/SherpaOnnx
curl --fail --location --retry 3 https://github.com/k2-fsa/sherpa-onnx/releases/download/v2.0.4/sherpa-onnx-2.0.4.aar -o /tmp/sherpa.aar
curl --fail --location --retry 3 https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-streaming-zipformer-fr-2023-04-14.tar.bz2 -o /tmp/sherpa-fr.tar.bz2
python3 - <<'PY'
from pathlib import Path
import zipfile, tarfile, shutil
libdir=Path("app/src/main/jniLibs/arm64-v8a")
libdir.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile('/tmp/sherpa.aar') as z:
    for name in z.namelist():
        if name.startswith('jni/arm64-v8a/') and name.endswith('.so'):
            (libdir/Path(name).name).write_bytes(z.read(name))
assert any(libdir.glob('*sherpa*')), list(libdir.iterdir())
model='sherpa-onnx-streaming-zipformer-fr-2023-04-14'
assets=Path('app/src/main/assets')/model
assets.mkdir(parents=True,exist_ok=True)
wanted={'encoder-epoch-29-avg-9-with-averaged-model.int8.onnx','decoder-epoch-29-avg-9-with-averaged-model.onnx','joiner-epoch-29-avg-9-with-averaged-model.onnx','tokens.txt'}
with tarfile.open('/tmp/sherpa-fr.tar.bz2') as t:
    for m in t:
        if m.isfile() and Path(m.name).name in wanted:
            with t.extractfile(m) as src, open(assets/Path(m.name).name,'wb') as dest: shutil.copyfileobj(src,dest)
assert wanted=={p.name for p in assets.iterdir()}
def replace(path, changes):
    p=Path(path);s=p.read_text()
    for a,b in changes:
        assert a in s,(path,a)
        s=s.replace(a,b)
    p.write_text(s)
replace('build.gradle',[("version '7.3.1'","version '8.10.1'"),("version '1.7.20'","version '1.9.24'")])
replace('app/build.gradle',[('compileSdk 32','compileSdk 36'),('targetSdk 32','targetSdk 36'),('applicationId "com.k2fsa.sherpa.onnx"','applicationId "fr.carnet.test.sherpa"'),("implementation 'androidx.core:core-ktx:1.7.0'","implementation 'androidx.core:core-ktx:1.13.1'"),("implementation 'androidx.appcompat:appcompat:1.5.1'","implementation 'androidx.appcompat:appcompat:1.7.0'"),("implementation 'com.google.android.material:material:1.7.0'","implementation 'com.google.android.material:material:1.12.0'")])
p=Path('gradle/wrapper/gradle-wrapper.properties')
s=p.read_text()
import re
s=re.sub(r'gradle-[0-9.]+-(?:bin|all)\.zip','gradle-8.11.1-bin.zip',s)
s=re.sub(r'^distributionSha256Sum=.*\n','',s,flags=re.M)
p.write_text(s)
p=Path('app/src/main/AndroidManifest.xml');s=p.read_text().replace('android:allowBackup="true"','android:allowBackup="false"').replace('android:dataExtractionRules="@xml/data_extraction_rules"','').replace('android:fullBackupContent="@xml/backup_rules"','').replace('android:label="@string/app_name"','android:label="Tess - Essai Sherpa"').replace('android:label="ASR: Next-gen Kaldi"','android:label="Tess - Essai Sherpa"')
assert 'android.permission.INTERNET' not in s
p.write_text(s)
main='app/src/main/java/com/k2fsa/sherpa/onnx/MainActivity.kt'
replace(main,[('val type = 0','val type = 7'),('private var isRecording: Boolean','@Volatile private var isRecording: Boolean'),('    private fun onclick() {','    override fun onPause() {\n        if (isRecording) onclick()\n        super.onPause()\n    }\n\n    private fun onclick() {'),('setContentView(R.layout.activity_main)','setContentView(R.layout.activity_main)\n        androidx.core.view.ViewCompat.setOnApplyWindowInsetsListener(findViewById(android.R.id.content)) { view, insets ->\n            val bars = insets.getInsets(androidx.core.view.WindowInsetsCompat.Type.systemBars())\n            view.setPadding(bars.left,bars.top,bars.right,bars.bottom)\n            insets\n        }')])
PY
chmod +x gradlew
./gradlew --no-daemon :app:assembleDebug
mkdir -p "$ROOT/out"
APK="$ROOT/out/Tess-Sherpa-Test-Android36.apk"
cp app/build/outputs/apk/debug/app-debug.apk "$APK"
AAPT="$ANDROID_HOME/build-tools/35.0.0/aapt"
"$AAPT" dump permissions "$APK" | tee "$ROOT/out/permissions.txt"
"$AAPT" dump badging "$APK" | tee "$ROOT/out/manifest.txt"
if grep -q 'android.permission.INTERNET' "$ROOT/out/permissions.txt"; then echo 'Permission Internet interdite'; exit 1; fi
grep -q "targetSdkVersion:'36'" "$ROOT/out/manifest.txt"
"$ANDROID_HOME/build-tools/35.0.0/apksigner" verify --verbose "$APK"
cd "$ROOT/out"
sha256sum Tess-Sherpa-Test-Android36.apk > SHA256.txt
