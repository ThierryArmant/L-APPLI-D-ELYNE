"""Opt-in handoff; do not run on the stable branch. Preserves the offline carnet."""
from pathlib import Path
import sys
root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[2]
src=Path(__file__).resolve().parent
kt=root/'tests-sherpa/LiloFamilyActivity.kt'; build=root/'tests-sherpa/build-android36.sh'
old=kt.read_text(); sh=build.read_text(); new=(src/'LiloFamilyActivity.kt').read_text()
if old==new and 'famille/integration/test-handoff.py' in sh:
    print('Handoff déjà appliqué.');sys.exit(0)
assert 'LiloFamilyPolicy' in old and 'ACTION_DIAL' in old, 'Activité différente : révision manuelle requise'
assert sh.count('org.linphone')==3, 'Manifest différent : révision manuelle requise'
test='python3 "$ROOT/tests-sherpa/test-family-calls.py"'
assert sh.count(test)==1, 'Test existant différent : révision manuelle requise'
updated=sh.replace('org.linphone','fr.carnet.famille').replace(test,'python3 "$ROOT/famille/integration/test-handoff.py" "$ROOT"')
kt.write_text(new);build.write_text(updated)
print('Handoff prêt, carnet toujours sans Internet. Signer les deux APK avec la même clé.')
