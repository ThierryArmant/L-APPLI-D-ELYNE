#!/usr/bin/env python3
"""Parent-only USB enrollment. Never put personal numbers/PINs in the repository."""
import argparse, getpass, hashlib, json, os, re, subprocess

def make_config(pin, salt=None):
    if not re.fullmatch(r"[0-9]{6}", pin):
        raise ValueError("Le code doit comporter six chiffres.")
    salt = salt if salt is not None else os.urandom(16)
    return {"version":1,"salt":salt.hex(),"hash":hashlib.pbkdf2_hmac("sha256",pin.encode(),salt,600000).hex(),"confirmed":False,"contacts":{}}

def main():
    parser=argparse.ArgumentParser(description="Initialiser le code parent du module Famille via ADB (ne configure aucun appel).")
    parser.add_argument("--adb", default="adb")
    parser.add_argument("--serial",required=True,help="Identifiant affiché par adb devices")
    args=parser.parse_args()
    base=[args.adb,"-s",args.serial]
    if subprocess.check_output(base+["get-state"],text=True).strip()!="device":
        raise SystemExit("Tablette non disponible.")
    pin=getpass.getpass("Nouveau code parent du module Famille (6 chiffres) : ")
    if pin != getpass.getpass("Confirmez : "):
        raise SystemExit("Les codes ne correspondent pas.")
    try: data=make_config(pin)
    except ValueError as exc: raise SystemExit(str(exc))
    del pin
    # run-as is deliberately restricted to the existing locally debuggable APK.
    # Do not replace an existing configuration; the parent can edit it in the activity.
    cmd="run-as fr.carnet.elyne sh -c 'umask 077; test ! -e files/lilo-family-v1.json && test ! -e files/lilo-family-v1.json.bak && test ! -e files/lilo-family-v1.json.new && cat > files/lilo-family-v1.tmp && mv files/lilo-family-v1.tmp files/lilo-family-v1.json'"
    subprocess.run(base+["shell","-T",cmd],input=json.dumps(data).encode(),check=True)
    print("Code initialisé. Les appels restent désactivés jusqu'à la configuration parent.")

if __name__=="__main__":
    main()
