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
activity=(root/'tests-sherpa/PilotActivity.kt').read_text()
lock=(root/'profile-lock.js').read_text()
assert 'startActivityForResult(Intent(this,LiloFamilyActivity::class.java), FAMILY_CALLS)' in activity
assert 'startActivityForResult(intent, companionRequest)' in kt
assert 'callingActivity?.packageName == packageName' in kt
assert 'familyReturnPending && familyReturnAuthorized' in activity
assert 'resultCode == Activity.RESULT_OK' in activity
assert 'SystemClock.elapsedRealtime() <= familyReturnDeadline' in activity
assert 'Intent.ACTION_SCREEN_OFF' in activity and '!deviceLocked()' in activity
assert 'closeJournal()' in activity and 'window.journalLock?.()' in activity
assert "trip.profile===active" in lock and "epoch===trip.lockEpoch" in lock
assert 'function lock(){familyTrip=null;lockCore()}' in lock
print('OK: retour authentifié borné, verrou écran/hors parcours, coffre privé conservé.')
print('OK: relais explicite même signature; protections Internet du carnet conservées.')
