#!/usr/bin/env bash
set -euo pipefail
ROOT="$(pwd)"
git clone --depth 1 --branch v2.0.4 https://github.com/k2-fsa/sherpa-onnx.git /tmp/tess-sherpa-source
cd /tmp/tess-sherpa-source/android/SherpaOnnx
curl --fail --location --retry 3 https://github.com/k2-fsa/sherpa-onnx/releases/download/v2.0.4/sherpa-onnx-2.0.4.aar -o /tmp/sherpa.aar
curl --fail --location --retry 3 https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-streaming-zipformer-fr-2023-04-14.tar.bz2 -o /tmp/sherpa-fr.tar.bz2
curl --fail --location --retry 3 https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-nemo-canary-180m-flash-en-es-de-fr-int8.tar.bz2 -o /tmp/canary.tar.bz2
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
lang_dir=Path('app/src/main/assets/sherpa-onnx-nemo-canary-180m-flash-en-es-de-fr-int8')
lang_dir.mkdir(parents=True,exist_ok=True)
lang_wanted={'encoder.int8.onnx','decoder.int8.onnx','tokens.txt'}
with tarfile.open('/tmp/canary.tar.bz2') as t:
    for m in t:
        if m.isfile() and Path(m.name).name in lang_wanted:
            with t.extractfile(m) as src, open(lang_dir/Path(m.name).name,'wb') as dest: shutil.copyfileobj(src,dest)
assert lang_wanted=={p.name for p in lang_dir.iterdir()}
(lang_dir/'NOTICE.txt').write_text('NVIDIA Canary 180M Flash — CC BY 4.0, model: https://huggingface.co/nvidia/canary-180m-flash ; ONNX int8 conversion by sherpa-onnx, https://github.com/k2-fsa/sherpa-onnx ; https://creativecommons.org/licenses/by/4.0/')
# L'application Android streaming d'origine n'embarque que les classes Online.
kotlin_dir=Path('app/src/main/java/com/k2fsa/sherpa/onnx')
for name in ['OfflineRecognizer.kt','OfflineStream.kt']:
    shutil.copy2(Path('../../sherpa-onnx/kotlin-api')/name,kotlin_dir/name)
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
replace(main,[('val type = 0','val type = 7'),('    private fun onclick() {','    override fun onPause() {\n        if (isRecording) onclick()\n        super.onPause()\n    }\n\n    private fun onclick() {'),('setContentView(R.layout.activity_main)','setContentView(R.layout.activity_main)\n        androidx.core.view.ViewCompat.setOnApplyWindowInsetsListener(findViewById(android.R.id.content)) { view, insets ->\n            val bars = insets.getInsets(androidx.core.view.WindowInsetsCompat.Type.systemBars())\n            view.setPadding(bars.left,bars.top,bars.right,bars.bottom)\n            insets\n        }')])
PY
# V18: generate verified, pre-tokenized wake phrases at build time only.
# No tokenizer download or network call from the APK.
python3 "$ROOT/tests-sherpa/test-wake-hotwords.py"
curl --fail --location --retry 3 --max-time 120 \
  'https://huggingface.co/shaojieli/icefall-asr-commonvoice-fr-pruned-transducer-stateless7-streaming-2023-04-02/resolve/fc345f5daa9e07fcf588e845b0d964b49dc11124/data/lang_bpe_500/bpe.model' \
  -o /tmp/lilo-wake-bpe.model
python3 -m venv /tmp/lilo-wake-tokenizer
/tmp/lilo-wake-tokenizer/bin/python -m pip install --disable-pip-version-check --only-binary=:all: sentencepiece==0.2.1
FR_ASSETS="app/src/main/assets/sherpa-onnx-streaming-zipformer-fr-2023-04-14"
/tmp/lilo-wake-tokenizer/bin/python "$ROOT/tests-sherpa/make-wake-hotwords.py" \
  --model /tmp/lilo-wake-bpe.model --tokens "$FR_ASSETS/tokens.txt" \
  --output "$FR_ASSETS/lilo-wake-hotwords.txt"
# The APK contains only the three static tokenized phrases (not the tokenizer).

# Build a single JNI resident engine with the CPU backend statically linked.
# No external native executable and no dynamic backend search on Android.
git clone --depth 1 --branch b13709 https://github.com/ggml-org/llama.cpp.git /tmp/lilo-llama-source
NDK="${ANDROID_HOME}/ndk/27.2.12479018"
test -f "$NDK/build/cmake/android.toolchain.cmake"
LIBDIR="$(pwd)/app/src/main/jniLibs/arm64-v8a"
mkdir -p /tmp/lilo-resident-cmake
cp "$ROOT/tests-sherpa/lilo-resident.cpp" /tmp/lilo-resident-cmake/
cat > /tmp/lilo-resident-cmake/CMakeLists.txt <<'CMAKE'
cmake_minimum_required(VERSION 3.18)
project(lilo_resident LANGUAGES C CXX)
set(CMAKE_POSITION_INDEPENDENT_CODE ON)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_EXPORT_COMPILE_COMMANDS ON)
set(BUILD_SHARED_LIBS OFF CACHE BOOL "" FORCE)
set(GGML_BACKEND_DL OFF CACHE BOOL "" FORCE)
set(GGML_CPU ON CACHE BOOL "" FORCE)
set(GGML_NATIVE OFF CACHE BOOL "" FORCE)
set(GGML_CPU_ALL_VARIANTS OFF CACHE BOOL "" FORCE)
set(GGML_CPU_ARM_ARCH "armv8-a+dotprod" CACHE STRING "" FORCE)
set(GGML_OPENMP OFF CACHE BOOL "" FORCE)
set(GGML_BLAS OFF CACHE BOOL "" FORCE)
set(GGML_RPC OFF CACHE BOOL "" FORCE)
set(GGML_VULKAN OFF CACHE BOOL "" FORCE)
set(GGML_OPENCL OFF CACHE BOOL "" FORCE)
set(LLAMA_BUILD_COMMON OFF CACHE BOOL "" FORCE)
set(LLAMA_BUILD_TESTS OFF CACHE BOOL "" FORCE)
set(LLAMA_BUILD_TOOLS OFF CACHE BOOL "" FORCE)
set(LLAMA_BUILD_EXAMPLES OFF CACHE BOOL "" FORCE)
set(LLAMA_BUILD_SERVER OFF CACHE BOOL "" FORCE)
set(LLAMA_CURL OFF CACHE BOOL "" FORCE)
add_subdirectory(/tmp/lilo-llama-source llama-build EXCLUDE_FROM_ALL)
add_library(lilo_resident SHARED lilo-resident.cpp)
target_link_libraries(lilo_resident PRIVATE llama log android)
target_link_options(lilo_resident PRIVATE "-Wl,--no-undefined" "-Wl,--exclude-libs,ALL" "-Wl,-z,max-page-size=16384")
set_target_properties(lilo_resident PROPERTIES CXX_VISIBILITY_PRESET hidden VISIBILITY_INLINES_HIDDEN YES LIBRARY_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/native")
CMAKE
cmake -S /tmp/lilo-resident-cmake -B /tmp/lilo-resident-build -G Ninja \
  -DCMAKE_TOOLCHAIN_FILE="$NDK/build/cmake/android.toolchain.cmake" \
  -DANDROID_ABI=arm64-v8a -DANDROID_PLATFORM=android-28 -DANDROID_STL=c++_static \
  -DCMAKE_BUILD_TYPE=Release
# Verify the actual CPU target is present in the compiled GGML sources.
grep -Fq -- '-march=armv8-a+dotprod' /tmp/lilo-resident-build/compile_commands.json
cmake --build /tmp/lilo-resident-build --target lilo_resident --parallel 2
cp /tmp/lilo-resident-build/native/liblilo_resident.so "$LIBDIR/"
READELF="$NDK/toolchains/llvm/prebuilt/linux-x86_64/bin/llvm-readelf"
"$READELF" -d "$LIBDIR/liblilo_resident.so"
if "$READELF" -d "$LIBDIR/liblilo_resident.so" | grep -E 'NEEDED.*lib(llama|ggml|c\+\+_shared)'; then
  echo "Unexpected dynamic dependency in resident engine" >&2
  exit 1
fi
cp "$ROOT/tests-sherpa/LiloPcmFrame.java" app/src/main/java/com/k2fsa/sherpa/onnx/
cp "$ROOT/tests-sherpa/LiloAudioLab.kt" app/src/main/java/com/k2fsa/sherpa/onnx/
cp "$ROOT/tests-sherpa/LiloJournal.kt" app/src/main/java/com/k2fsa/sherpa/onnx/
cp "$ROOT/tests-sherpa/LiloStore.kt" app/src/main/java/com/k2fsa/sherpa/onnx/
cp "$ROOT/tests-sherpa/LiloResident.kt" app/src/main/java/com/k2fsa/sherpa/onnx/
# Le carnet et son moteur natif sont embarqués dans le même APK.
export ROOT
python3 - <<'PY'
from pathlib import Path
import os, re, shutil
root=Path(os.environ['ROOT'])
assets=Path('app/src/main/assets/carnet')
assets.mkdir(parents=True,exist_ok=True)
for p in root.iterdir():
    if p.is_file() and p.suffix in ('.html','.js','.webp','.png','.webmanifest'):
        shutil.copy2(p,assets/p.name)
for name in ('vikidia-fiches.json','vikidia-LICENCE.txt'):
    shutil.copy2(root/name,assets/name)
for folder in ('audio','bd','classics','cartes'):
    shutil.copytree(root/folder,assets/folder,dirs_exist_ok=True)
# Les packs sont un format de stockage du dépôt ; le carnet natif reçoit uniquement les WebP.
import subprocess, sys
subprocess.run([sys.executable,str(root/'outils/deployer-packs-album.py'),str(assets/'cartes')],check=True)
# Le nom visible change, mais pas les identifiants de données ni les noms de packs.
for p in assets.iterdir():
    if p.suffix in ('.js','.html') and p.name!='sw.js':
        s=p.read_text()
        s=re.sub(r'\b(?:Tess|Stitch)\b(?![-\w])','Lilo',s)
        p.write_text(s)
shutil.copy2(root/'tests-sherpa/pilot-asr.js',assets/'tess-local-asr.js')
shutil.copy2(root/'tests-sherpa/native-start-v14.html',assets.parent/'lilo-start-v14.html')
p=assets/'tess-wake.js';s=p.read_text()
s=s.replace("const name='(?:tess+e?", "const name='(?:stitch|stich|stitche|stiche|stick|stik|tess+e?")
s=s.replace('(?:tess+e?|tesse|thess+e?)','(?:stitch|stich|stitche|stiche|stick|stik|tess+e?|tesse|thess+e?)')
s=s.replace('const local=tessRecognition.isVosk()','const local=tessRecognition.hasSpeechTiming()')
assert 'lilou|lilo|stitch|stich|' in s, 'Les variantes de réveil Stitch et Lilou doivent rester présentes'
p.write_text(s)
p=assets/'music-voice.js';s=p.read_text()
assert 'if(!tessRecognition.isVosk())' in s
s=s.replace('if(!tessRecognition.isVosk())','if(!tessRecognition.hasSpeechTiming())')
p.write_text(s)
p=assets/'tess-indicator.js';s=p.read_text()
s=s.replace('@keyframes stitchPulse',"   /* Pilot Android: petit contrôle latéral, sans recouvrir les boutons. */\n   #stitchFloat{right:6px;top:50%;bottom:auto;transform:translateY(-50%);width:68px;max-width:68px}\n   #stitchBell{display:grid;justify-items:center;gap:4px;width:68px;padding:5px;border-radius:20px;text-align:center}\n   #stitchPortrait{width:44px;height:44px}\n   #stitchBell strong{font-size:11px}\n   #stitchPhase{font-size:10px;overflow-wrap:anywhere;line-height:1.15}\n   #stitchMenu{position:absolute;right:76px;top:50%;transform:translateY(-50%);margin:0;max-width:calc(100vw - 90px)}\n   @media (max-width:1100px){body{padding-right:82px!important}}\n"+'@keyframes stitchPulse')
p.write_text(s)
# Le code HTML conserve ses ressources et contrôles locaux.
# Interdiction réseau au niveau du manifeste et de la WebView.
p=Path('app/build.gradle');s=p.read_text().replace('fr.carnet.test.sherpa','fr.carnet.elyne')
s=s.replace('versionCode 20261209','versionCode 20261256').replace('versionName "2.0.4"','versionName "2.1.6-natif31-famille"')
s=s.replace('dependencies {',"dependencies {\n    implementation 'androidx.webkit:webkit:1.12.1'")
s=s.replace('android {', "android {\n    packagingOptions { jniLibs { useLegacyPackaging = true } }\n",1)
p.write_text(s)
p=Path('app/src/main/AndroidManifest.xml');s=p.read_text().replace('Tess - Essai Sherpa','Lilo - Mon carnet').replace('@mipmap/ic_launcher_round','@drawable/carnet_icon').replace('@mipmap/ic_launcher','@drawable/carnet_icon')
p.write_text(s)
icon=Path('app/src/main/res/drawable-nodpi')
icon.mkdir(parents=True,exist_ok=True)
shutil.copy2(root/'lilo-launcher-stitch.png',icon/'carnet_icon.png')
shutil.copy2(root/'tests-sherpa/PilotActivity.kt',Path('app/src/main/java/com/k2fsa/sherpa/onnx/MainActivity.kt'))
# Lilo family-calls : isolated OS call handoff, no INTERNET permission.
for name in ('LiloFamilyActivity.kt',):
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
    s=s.replace('<application','<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />\n    <application',1)
# WebView demande aussi ce droit (sans fenêtre d'autorisation) pour ouvrir le micro : atelier « Mon vrai piano ».
if 'android.permission.MODIFY_AUDIO_SETTINGS' not in s:
    s=s.replace('<application','<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />\n    <application',1)
if 'fr.carnet.famille' not in s:
    if '<queries>' in s:
        s=s.replace('<queries>','<queries>\n        <package android:name="fr.carnet.famille" />',1)
    else:
        assert s.count('<application')==1
        s=s.replace('<application','<queries><package android:name="fr.carnet.famille" /></queries>\n    <application',1)
assert s.count('</application>')==1
s=s.replace('</application>','    <activity android:name="com.k2fsa.sherpa.onnx.LiloFamilyActivity" android:exported="false" android:taskAffinity="fr.carnet.elyne.family" />\n    <activity-alias android:name="com.k2fsa.sherpa.onnx.LiloFamilyLauncher" android:targetActivity="com.k2fsa.sherpa.onnx.LiloFamilyActivity" android:label="Lilo - Famille" android:icon="@drawable/lilo_family_icon" android:exported="true"><intent-filter><action android:name="android.intent.action.MAIN" /><category android:name="android.intent.category.LAUNCHER" /></intent-filter></activity-alias>\n    </application>',1)
p.write_text(s)
PY
python3 "$ROOT/tests-sherpa/configure-rotation.py" app/src/main/AndroidManifest.xml
python3 "$ROOT/famille/integration/test-handoff.py" "$ROOT"
# Voix pédagogiques intégrées : modèles Piper publics, version stable et fiches de licence.
VOICE_ROOT=app/src/main/assets/carnet/language-voices
download_voice() {
  local locale="$1" model="$2" tag="$3"
  local dest="$VOICE_ROOT/$locale" base="https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/$model"
  mkdir -p "$dest"
  curl --fail --location --retry 3 "$base/$tag.onnx" -o "$dest/voice.onnx"
  curl --fail --location --retry 3 "$base/$tag.onnx.json" -o "$dest/voice.json"
  curl --fail --location --retry 3 "$base/MODEL_CARD" -o "$dest/MODEL_CARD"
  test "$(wc -c < "$dest/voice.onnx")" -gt 10000000
  python -m json.tool "$dest/voice.json" >/dev/null
}
download_voice fr-FR fr/fr_FR/siwis/medium fr_FR-siwis-medium
download_voice en-GB en/en_GB/alba/medium en_GB-alba-medium
download_voice en-US en/en_US/amy/medium en_US-amy-medium
download_voice es-ES es/es_ES/sharvard/medium es_ES-sharvard-medium
download_voice es-MX es/es_MX/ald/medium es_MX-ald-medium
printf '%s\n' 'Piper voice models: https://huggingface.co/rhasspy/piper-voices (v1.0.0), model cards in each locale directory. SIWIS French candidate (dataset CC-BY 4.0, model card included); female speaker F selected for sharvard.' > "$VOICE_ROOT/NOTICE.txt"
# Fixed game pronunciations: pre-render on the build machine, never on a child's tap.
python3 -m venv /tmp/lilo-game-voice
/tmp/lilo-game-voice/bin/python -m pip install --disable-pip-version-check --only-binary=:all: piper-tts==1.6.1
/tmp/lilo-game-voice/bin/python "$ROOT/tests-sherpa/make-game-audio.py" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-game-audio.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-fluence-bilan.cjs" "$(pwd)/app/src/main/assets/carnet"
for file in app/src/main/assets/carnet/*.js; do node --check "$file"; done
node "$ROOT/tests-sherpa/test-remediation.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-lilo-visuals.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-savoirs.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-cartes.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-album-images.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-jeux.cjs"
node "$ROOT/tests-sherpa/test-vikidia.cjs"
node "$ROOT/tests-sherpa/test-piano.cjs"
node "$ROOT/tests-sherpa/test-lilo-v19.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-lilo-home-v20.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-v30-univers.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-karaoke.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-outils.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-dialogue.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-lilo-guided.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-music-multi-import.cjs" "$ROOT"
node "$ROOT/tests-sherpa/test-music-wake-v25.cjs" "$ROOT"
node "$ROOT/tests-sherpa/test-music-volume-v25.cjs" "$ROOT"
node "$ROOT/tests-sherpa/test-journal-static.cjs" "$ROOT"
node "$ROOT/tests-sherpa/test-native-update.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-lilo-persistence.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-lilo-films.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-lilo-learning.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-lilo-classroom.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-lilo-math-catalog.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-lilo-series.cjs" "$(pwd)/app/src/main/assets/carnet"
node "$ROOT/tests-sherpa/test-pilot.cjs" "$(pwd)/app/src/main/assets/carnet"
if [[ -f "$ROOT/tests-sherpa/test-lilo-conversation.cjs" ]]; then
  node "$ROOT/tests-sherpa/test-lilo-conversation.cjs" "$(pwd)/app/src/main/assets/carnet"
fi
chmod +x gradlew
# Limiter aussi la concurrence Gradle pour éviter les pics mémoire du runner.
./gradlew --no-daemon --max-workers=2 '-Dorg.gradle.jvmargs=-Xmx4g -Dfile.encoding=UTF-8' :app:assembleDebug
mkdir -p "$ROOT/out"
APK="$ROOT/out/Mon-Carnet-Elyne-Natif.apk"
cp app/build/outputs/apk/debug/app-debug.apk "$APK"
python3 - "$APK" <<'PY'
import sys, zipfile
with zipfile.ZipFile(sys.argv[1]) as apk:
    assert "assets/sherpa-onnx-streaming-zipformer-fr-2023-04-14/lilo-wake-hotwords.txt" in apk.namelist(), "Missing wake hotwords in APK"
    assert not any(n.startswith('assets/estelle-') or 'liblilo_estelle.so' in n for n in apk.namelist()), 'Unexpected Estelle assets'
    assert apk.getinfo('assets/carnet/language-voices/fr-FR/voice.onnx').file_size > 10000000
    import json
    manifest=json.loads(apk.read('assets/carnet/lang-game-audio/manifest.json'))
    assert manifest['version']==1 and len(manifest['clips'])>=200
    assert all(apk.getinfo('assets/carnet/lang-game-audio/'+name).file_size>44 for name in manifest['clips'].values())

    assert apk.getinfo('assets/carnet/vikidia-fiches.json').file_size > 500000
    assert apk.getinfo('assets/carnet/vikidia-LICENCE.txt').file_size > 0
    assert apk.getinfo('assets/carnet/lilo-saisie.js').file_size > 0
    for name in ('karaoke.js','karaoke-core.js','karaoke-catalog.js','lilo-univers-v30.webp'):
        assert apk.getinfo('assets/carnet/'+name).file_size > 0
    assert b'liloPianoPartie' in apk.read('assets/carnet/stitch-knowledge.js')
    assert apk.getinfo('assets/carnet/audio/piano/LICENCE.txt').file_size > 0
    assert all(apk.getinfo(f'assets/carnet/audio/piano/p{m}.mp3').file_size > 8000 for m in range(36,97,3))
    assert b'globalThis.StitchVoice' not in apk.read('assets/carnet/tess-sound.js')
PY
AAPT="$ANDROID_HOME/build-tools/35.0.0/aapt"
"$AAPT" dump permissions "$APK" | tee "$ROOT/out/permissions.txt"
"$AAPT" dump badging "$APK" | tee "$ROOT/out/manifest.txt"
if grep -q 'android.permission.INTERNET' "$ROOT/out/permissions.txt"; then echo 'Permission Internet interdite'; exit 1; fi
if grep -q 'android.permission.CALL_PHONE' "$ROOT/out/permissions.txt"; then echo 'Permission CALL_PHONE interdite'; exit 1; fi
grep -q 'android.permission.ACCESS_NETWORK_STATE' "$ROOT/out/permissions.txt"
grep -q 'android.permission.MODIFY_AUDIO_SETTINGS' "$ROOT/out/permissions.txt"

grep -q "targetSdkVersion:'36'" "$ROOT/out/manifest.txt"
grep -Fq "application-label:'Lilo - Mon carnet'" "$ROOT/out/manifest.txt"
grep -Fq "name='fr.carnet.elyne'" "$ROOT/out/manifest.txt"
grep -Fq "versionCode='20261256'" "$ROOT/out/manifest.txt"
"$ANDROID_HOME/build-tools/35.0.0/apksigner" verify --verbose "$APK"
cd "$ROOT/out"
sha256sum Mon-Carnet-Elyne-Natif.apk > SHA256.txt

