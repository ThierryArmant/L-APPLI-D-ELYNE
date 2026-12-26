from pathlib import Path
import sys
root=Path(sys.argv[1]).resolve()
kt=(root/'tests-sherpa/LiloFamilyActivity.kt').read_text()
sh=(root/'tests-sherpa/build-android36.sh').read_text()
assert kt==(root/'famille/integration/LiloFamilyActivity.kt').read_text()
assert 'checkSignatures(packageName, companionId)' in kt
assert 'SIGNATURE_MATCH' in kt and 'setClassName(companionId, "fr.carnet.famille.FamilyActivity")' in kt
assert 'ACTION_DIAL' not in kt and 'org.linphone' not in sh
assert sh.count('fr.carnet.famille')==3
assert 'android.permission.INTERNET' not in kt
assert "assert 'android.permission.INTERNET' not in s" in sh
assert "grep -q 'android.permission.INTERNET'" in sh
print('OK: relais explicite même signature; protections Internet du carnet conservées.')
