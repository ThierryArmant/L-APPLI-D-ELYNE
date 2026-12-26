#!/usr/bin/env python3
from pathlib import Path
import tempfile, hashlib, subprocess, shutil, importlib.util, re, xml.etree.ElementTree as ET
root=Path(__file__).resolve().parent
def module(path,name):
    spec=importlib.util.spec_from_file_location(name,path); m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
provision=module(root/"provision-family-calls.py","provision")
config=provision.make_config("123456",bytes(range(16)))
assert config["confirmed"] is False and not config["contacts"] and "123456" not in repr(config)
assert config["hash"]==hashlib.pbkdf2_hmac("sha256",b"123456",bytes(range(16)),600000).hex()
for wrong in ["", "abc", "1234", "1234567", "١٢٣٤٥٦"]:
    try: provision.make_config(wrong); raise AssertionError("Invalid PIN accepted")
    except ValueError: pass
with tempfile.TemporaryDirectory() as d:
    javac=[shutil.which("javac")] if shutil.which("javac") else ["java","-m","jdk.compiler/com.sun.tools.javac.Main"]
    subprocess.run(javac+["-d",d,str(root/"LiloFamilyPolicy.java"),str(root/"TestLiloFamilyPolicy.java")],check=True)
    subprocess.run(["java","-cp",d,"com.k2fsa.sherpa.onnx.TestLiloFamilyPolicy",config["salt"],config["hash"]],check=True)
    # Execute only the injected manifest/copy block on a tiny build fixture, never Gradle.
    d=Path(d); app=d/"app/src/main";(app/"java/com/k2fsa/sherpa/onnx").mkdir(parents=True)
    manifest=app/"AndroidManifest.xml"
    build=(root/"build-android36.sh").read_text()
    block=build.split("# Lilo family-calls : isolated OS call handoff, no INTERNET permission.\n")[1].split("\nPY\n")[0]
    import os
    old=Path.cwd()
    try:
        os.chdir(d)
        for queries in ["","<queries><package android:name=\"example.existing\" /></queries>"]:
            manifest.write_text('<manifest xmlns:android="http://schemas.android.com/apk/res/android"><uses-permission android:name="android.permission.RECORD_AUDIO"/>'+queries+'<application></application></manifest>')
            exec(block,{"Path":Path,"root":root.parent,"shutil":shutil})
            m=ET.parse(manifest).getroot(); a="{http://schemas.android.com/apk/res/android}"
            assert {x.get(a+"name") for x in m.findall("uses-permission")}=={"android.permission.RECORD_AUDIO","android.permission.ACCESS_NETWORK_STATE"}
            assert m.find("application/activity").get(a+"exported")=="false"
            assert any(x.get(a+"name")=="org.linphone" for x in m.findall("queries/package"))
            assert (app/"java/com/k2fsa/sherpa/onnx/LiloFamilyActivity.kt").exists()
            alias=m.find("application/activity-alias")
            assert alias is not None and alias.get(a+"exported")=="true"
            assert alias.get(a+"targetActivity")==m.find("application/activity").get(a+"name")
            assert alias.find("intent-filter/action").get(a+"name")=="android.intent.action.MAIN"
            assert alias.find("intent-filter/category").get(a+"name")=="android.intent.category.LAUNCHER"
            assert (app/"res/drawable/lilo_family_icon.xml").exists()
    finally: os.chdir(old)
# Contract checks for the uncompiled Android adapter.
native=(root/"LiloFamilyActivity.kt").read_text()
assert 'Intent.ACTION_DIAL' in native and '.setPackage(LiloFamilyPolicy.CLIENT)' in native
assert 'Intent.ACTION_CALL' not in native and 'Uri.fromParts("tel",number,null)' in native
assert 'NetworkCapabilities.NET_CAPABILITY_VALIDATED' in native and 'NetworkCapabilities.TRANSPORT_WIFI' in native
assert 'LiloFamilyPolicy.canDial(cfg?.confirmed==true,online(),clientPresent(),id,number)' in native
assert 'LiloFamilyPolicy.verifyPin(code,cfg.salt,cfg.hash)' in native
assert 'FLAG_SECURE' in native and 'android.util.Log' not in native
assert 'registerDefaultNetworkCallback' in native and 'unregisterNetworkCallback' in native
assert 'intent.data' not in native and 'getIntent()' not in native and 'intent.get' not in native
assert 'android.permission.INTERNET' in build and 'Permission Internet interdite' in build
print("Provisioning, pure JVM policy, manifest fixture, fail-closed Android adapter contract: OK")
