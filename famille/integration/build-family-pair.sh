#!/usr/bin/env bash
# Run only in trusted CI or on the signing workstation. Do not log secrets.
set -euo pipefail
ROOT="$(pwd)"
APKSIGNER="$ANDROID_HOME/build-tools/35.0.0/apksigner"
test -x "$APKSIGNER"
test -f out/Mon-Carnet-Elyne-Natif.apk
umask 077
PRIVATE="$(mktemp -d)"
trap 'rm -rf "$PRIVATE"; rm -f "$ROOT/famille/android/app/google-services.json"' EXIT
cd famille/android
if [[ -n "${FAMILY_FIREBASE_CONFIG_B64:-}" ]]; then
  printf '%s' "$FAMILY_FIREBASE_CONFIG_B64" | base64 -d > app/google-services.json
  python3 - <<'PY'
import json
with open('app/google-services.json') as f: data=json.load(f)
assert any(c.get('client_info',{}).get('android_client_info',{}).get('package_name')=='fr.carnet.famille' for c in data.get('client',[]))
PY
fi
gradle --no-daemon --max-workers=2 :app:assembleDebug "-PFAMILY_SERVER_URL=${FAMILY_SERVER_URL:-}"
cd "$ROOT"
cp famille/android/app/build/outputs/apk/debug/app-debug.apk out/Lilo-Famille.apk
# If the original signing key is supplied privately, re-sign BOTH. Otherwise this is a non-installable lab candidate.
cert() { "$APKSIGNER" verify --print-certs "$1" | sed -n 's/^Signer #1 certificate SHA-256 digest: //p'; }
if [[ -n "${LILO_KEYSTORE_B64:-}" ]]; then
  : "${LILO_KEYSTORE_PASSWORD:?}" "${LILO_KEY_ALIAS:?}" "${LILO_KEY_PASSWORD:?}" "${LILO_EXPECTED_CERT_SHA256:?}"
  printf '%s' "$LILO_KEYSTORE_B64" | base64 -d > "$PRIVATE/key.jks"
  for apk in out/Mon-Carnet-Elyne-Natif.apk out/Lilo-Famille.apk; do
    "$APKSIGNER" sign --ks "$PRIVATE/key.jks" --ks-key-alias "$LILO_KEY_ALIAS" --ks-pass env:LILO_KEYSTORE_PASSWORD --key-pass env:LILO_KEY_PASSWORD "$apk"
  done
fi
A="$(cert out/Mon-Carnet-Elyne-Natif.apk)"
B="$(cert out/Lilo-Famille.apk)"
[[ -n "$A" && "$A" == "$B" ]] || { echo "Signatures différentes, ne pas installer"; exit 1; }
[[ -z "${LILO_EXPECTED_CERT_SHA256:-}" || "${A,,}" == "${LILO_EXPECTED_CERT_SHA256,,}" ]] || { echo 'Signature différente du carnet installé'; exit 1; }
"$ANDROID_HOME/build-tools/35.0.0/aapt" dump permissions out/Lilo-Famille.apk > out/permissions-famille.txt
grep -q 'android.permission.INTERNET' out/permissions-famille.txt
grep -q 'android.permission.RECORD_AUDIO' out/permissions-famille.txt
! grep -Eq 'android.permission.(CALL_PHONE|CAMERA|ACCESS_FINE_LOCATION|ACCESS_COARSE_LOCATION|READ_CONTACTS|SEND_SMS|READ_SMS)' out/permissions-famille.txt || exit 1
if [[ -z "${FAMILY_SERVER_URL:-}" || -z "${FAMILY_FIREBASE_CONFIG_B64:-}" || -z "${LILO_KEYSTORE_B64:-}" ]]; then
  printf 'CANDIDAT DE COMPILATION : serveur, notifications ou signature de production manquants. NE PAS INSTALLER SUR LA TABLETTE.\n' > out/STATUT-FAMILLE.txt
else
  printf 'CANDIDAT CONFIGURÉ, recette réelle obligatoire avant installation définitive.\n' > out/STATUT-FAMILLE.txt
fi
printf 'Certificat commun SHA-256 : %s\n' "$A" >> out/STATUT-FAMILLE.txt
(cd out && sha256sum Mon-Carnet-Elyne-Natif.apk Lilo-Famille.apk > SHA256.txt)
# Never upload detached signing files.
rm -f out/*.idsig
