#!/usr/bin/env bash
# Called from the assembled SherpaOnnx Android project, before Gradle and Node tests.
set -euo pipefail
ROOT="${1:?repository root required}"
SRC="$(mktemp -d /tmp/lilo-estelle-src.XXXXXX)"
trap 'rm -rf "$SRC"' EXIT
LAB="$ROOT/tests-sherpa/estelle-native"
PORT="$ROOT/tests-sherpa/estelle-android"
APP="$(pwd)/app"
NDK="${ANDROID_HOME:?}/ndk/27.2.12479018"
TOOL="$NDK/toolchains/llvm/prebuilt/linux-x86_64/bin"
test -x "$TOOL/aarch64-linux-android28-clang"
git clone --depth 1 --branch v4.0.1 https://github.com/kyutai-labs/pocket-tts.git "$SRC/pocket"
test "$(git -C "$SRC/pocket" rev-parse HEAD)" = a922b912dfa366975294afb568d815b305acde5d
python3 "$LAB/prepare.py" "$SRC/pocket"
# Exact compiler used by the already validated native port.
rustup toolchain install 1.101.0 --profile minimal --target aarch64-linux-android
(
 cd "$SRC/pocket/rust"
 export CARGO_TARGET_AARCH64_LINUX_ANDROID_LINKER="$TOOL/aarch64-linux-android28-clang"
 export CC_aarch64_linux_android="$TOOL/aarch64-linux-android28-clang" CXX_aarch64_linux_android="$TOOL/aarch64-linux-android28-clang++" AR_aarch64_linux_android="$TOOL/llvm-ar"
 export CARGO_TARGET_AARCH64_LINUX_ANDROID_RUSTFLAGS='-C link-arg=-Wl,-z,max-page-size=16384'
 cargo +1.101.0 build --release --target aarch64-linux-android
 target="$APP/src/main/jniLibs/arm64-v8a/liblilo_estelle.so"
 cp target/aarch64-linux-android/release/pocket-tts "$target"
 "$TOOL/llvm-readelf" -W -h -l -d "$target" > "$SRC/elf.txt"
 grep -q AArch64 "$SRC/elf.txt"
 # All PT_LOAD segments must have at least 16 KiB alignment (Android 16+).
 python3 - "$SRC/elf.txt" <<'PY'
import sys
lines=[x.split() for x in open(sys.argv[1]) if x.lstrip().startswith('LOAD ')]
assert lines and all(int(x[-1],16)>=16384 for x in lines),lines
PY
 cargo +1.101.0 metadata --format-version 1 --locked --filter-platform aarch64-linux-android > "$SRC/cargo.json"
)
ASSETS="$APP/src/main/assets/estelle-24l"
python3 "$LAB/verify_assets.py" "$ASSETS"
python3 "$PORT/collect_notices.py" "$SRC/pocket" "$SRC/cargo.json" "$ASSETS/notices"
KOTLIN="$APP/src/main/java/com/k2fsa/sherpa/onnx"
cp "$PORT/LiloEstelle.kt" "$KOTLIN/"
python3 "$PORT/patch_activity.py" "$KOTLIN/MainActivity.kt"
python3 "$PORT/patch_sound.py" "$APP/src/main/assets/carnet/tess-sound.js"
# Keep the PIE executable intact; Android extracts it under nativeLibraryDir.
python3 - "$APP/build.gradle" <<'PY'
import sys
from pathlib import Path
p=Path(sys.argv[1]);s=p.read_text();needle="keepDebugSymbols += ['**/libstitch_llama_cli.so']"
assert s.count(needle)==1
s=s.replace(needle,"keepDebugSymbols += ['**/libstitch_llama_cli.so', '**/liblilo_estelle.so']")
s += "\nandroid { androidResources { noCompress += ['safetensors'] } }\n"
p.write_text(s)
# The model is already a binary tensor file: avoid the AGP compression worker
# loading hundreds of megabytes into heap, and limit parallel tasks.
props=p.parent.parent/'gradle.properties'
data=props.read_text() if props.exists() else ''
settings={'org.gradle.jvmargs':'-Xmx4g -Dfile.encoding=UTF-8','org.gradle.workers.max':'2','kotlin.daemon.jvmargs':'-Xmx1g'}
lines=[line for line in data.splitlines() if not any(line.strip().startswith(k+'=') for k in settings)]
lines.extend(k+'='+v for k,v in settings.items())
props.write_text('\n'.join(lines)+'\n')
PY
node "$PORT/test-native-sound.cjs" "$APP/src/main/assets/carnet/tess-sound.js"
