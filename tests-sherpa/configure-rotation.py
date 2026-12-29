"""Keep the already-open carnet WebView during a physical screen rotation.
Do not alter other activity declarations, PIN handling or screen-lock policy.
"""
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ANDROID = "{http://schemas.android.com/apk/res/android}"
MAIN = {".MainActivity", "MainActivity", "com.k2fsa.sherpa.onnx.MainActivity"}
FLAGS = ("orientation", "screenSize", "screenLayout", "smallestScreenSize", "keyboardHidden")


def configure(manifest: str) -> str:
    root = ET.fromstring(manifest)
    activities = [a for a in root.findall("./application/activity") if a.get(ANDROID + "name") in MAIN]
    if len(activities) != 1:
        raise ValueError(f"Expected exactly one carnet MainActivity, found {len(activities)}")
    name = activities[0].get(ANDROID + "name")
    existing = activities[0].get(ANDROID + "configChanges", "")
    merged = "|".join(dict.fromkeys([*(flag for flag in existing.split("|") if flag), *FLAGS]))

    def patch(match):
        tag = match.group()
        if not re.search(r'\bandroid:name\s*=\s*(["\'])' + re.escape(name) + r'\1', tag):
            return tag
        if re.search(r'\bandroid:configChanges\s*=', tag):
            return re.sub(r'(\bandroid:configChanges\s*=\s*)(["\'])(.*?)\2',
                          lambda m: m[1] + m[2] + merged + m[2], tag)
        return re.sub(r'(/?>)$', f' android:configChanges="{merged}"\\1', tag)

    result = re.sub(r'<activity\b[^>]*>', patch, manifest)
    check = ET.fromstring(result)
    target = next(a for a in check.findall("./application/activity") if a.get(ANDROID + "name") == name)
    assert target.get(ANDROID + "configChanges") == merged
    return result


if __name__ == "__main__":
    path = Path(sys.argv[1])
    path.write_text(configure(path.read_text(encoding="utf-8")), encoding="utf-8")
