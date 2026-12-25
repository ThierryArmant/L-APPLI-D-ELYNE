#!/usr/bin/env python3
"""Audition Piper, local CPU only after the models have been fetched.
No microphone, no child data, no network in this program. Not an APK build.
"""
import argparse
import csv
import hashlib
import json
import math
import random
import time
import wave
from pathlib import Path

import numpy as np
import parselmouth
from piper import PiperVoice, SynthesisConfig

PHRASES = [
    "Salut ! Tu es prête ? On va découvrir quelque chose de génial.",
    "Les anneaux de Saturne contiennent surtout des morceaux de glace et de roche.",
    "Trois quarts, c'est trois parts sur quatre. Imagine une pizza partagée en quatre.",
    "Ce n'est pas grave si tu hésites. Tu veux un petit indice ?",
    "Bravo ! Tu as trouvé toute seule. On continue ?",
]
SCREEN_TEXT = "Salut ! Tu veux découvrir pourquoi les anneaux de Saturne brillent ?"
MODELS = {
    "siwis-v17": ("siwis", "v1.0.0", None),
    "upmc-b3": ("upmc", "03b8afc6a42ab34599a268d00c874e0024f4345c", "5fb1f33170653efe62f5d209d7c89743c5402e24e6010cb0b66cd39ec836e315"),
    "mls": ("mls", "v1.0.0", "0ed223f78466917f2bae05ee90096ce69ab1fdeb251f55590d0e7422d234e162"),
}
def digest(path):
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()

def bounded(n, default, lo, hi):
    return min(hi, max(lo, n if isinstance(n, (int, float)) and math.isfinite(n) else default))

def settings(config, sentence, style):
    inf = config.get("inference", {})
    q, emph = sentence.endswith("?"), sentence.endswith("!")
    if style == "v17":
        # Reproduces parameter ranges in tess-engine-worker.js (not a bit-perfect
        # emulation: newer desktop eSpeak/Piper and playback differ).
        noise = bounded(inf.get("noise_scale"), .667, .55, .72)
        length = bounded(inf.get("length_scale"), 1., .97, 1.10)
        width = bounded(inf.get("noise_w"), .8, .60, .83)
        length += .025 if q else -.025 if emph else 0
        pause = .18 if q else .14 if emph else .13 if sentence.endswith(".") else .08
    else:
        # Keep each model's intended variance; modest phrasing only. No pitch shifting.
        noise = bounded(inf.get("noise_scale"), .667, .25, .75)
        width = bounded(inf.get("noise_w"), .8, .25, .85)
        default_length = bounded(inf.get("length_scale"), 1., .85, 1.20)
        if style == "naturel":
            length = default_length
            pause = .20 if q else .15 if emph else .17
        elif style == "dynamique":
            length = bounded(default_length * (.99 if q else .94 if emph else .97), 1., .88, 1.12)
            pause = .18 if q else .12 if emph else .15
        else:
            raise ValueError("Unknown style")
    return noise, length, width, pause

def render(voice, config, speaker_id, sentences, style):
    sr = config["audio"]["sample_rate"]
    blocks, first_ms = [], None
    t0 = time.perf_counter()
    for sentence in sentences:
        noise, length, width, pause = settings(config, sentence, style)
        sc = SynthesisConfig(speaker_id=speaker_id, length_scale=length,
            noise_scale=noise, noise_w_scale=width, normalize_audio=False)
        signal = [np.asarray(c.audio_float_array, dtype=np.float32).reshape(-1)
                  for c in voice.synthesize(sentence, syn_config=sc)]
        if not signal:
            raise RuntimeError("Empty synthesis")
        if first_ms is None:
            first_ms = round((time.perf_counter() - t0) * 1000)
        blocks.extend(signal)
        blocks.append(np.zeros(round(sr * pause), dtype=np.float32))
    pcm = np.concatenate(blocks)
    if not np.isfinite(pcm).all() or pcm.size < sr or float(np.max(np.abs(pcm))) < .0001:
        raise RuntimeError("Invalid audio")
    # Match broad RMS level for audition; no shift of pitch, rate of playback, or formants.
    rms = float(np.sqrt(np.mean(pcm.astype(np.float64) ** 2)))
    peak = float(np.max(np.abs(pcm)))
    pcm *= min(.075 / max(rms, .0001), .86 / max(peak, .0001))
    elapsed = time.perf_counter() - t0
    return pcm, sr, first_ms, elapsed / (len(pcm) / sr)

def write_audio(path, pcm, sr):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((np.clip(pcm, -1, 1) * 32767).astype("<i2").tobytes())

def pitch_summary(pcm, sr):
    pitch = parselmouth.Sound(pcm.astype(np.float64), sampling_frequency=sr).to_pitch_ac(
        time_step=.01, pitch_floor=90, pitch_ceiling=500)
    f = pitch.selected_array["frequency"]
    voiced = f[f > 0]
    return (round(float(np.median(voiced)), 1) if voiced.size else 0.0,
            round(voiced.size / max(1, f.size), 3))

def shortlist(rows):
    # Acoustic triage ONLY. F0 cannot identify age, sex, youth or quality.
    # Preserve diversity across bins. Full screening is available separately.
    picked = []
    for lo, hi, count in [(175, 205, 2), (205, 235, 2), (235, 270, 2), (270, 315, 2)]:
        choices = [r for r in rows if lo <= r["f0_median_hz"] < hi and r["voiced_fraction"] >= .2]
        choices.sort(key=lambda r: (abs(r["f0_median_hz"] - (lo + hi) / 2), -r["voiced_fraction"], r["speaker_id"]))
        picked.extend(choices[:count])
    if len(picked) < 6:
        other = [r for r in rows if r not in picked and r["voiced_fraction"] >= .2 and r["f0_median_hz"] > 0]
        other.sort(key=lambda r: (abs(r["f0_median_hz"] - 225), -r["voiced_fraction"], r["speaker_id"]))
        picked.extend(other[:6 - len(picked)])
    return picked[:8]

def write_csv(path, rows):
    if not rows:
        raise RuntimeError("No results")
    with path.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]))
        w.writeheader(); w.writerows(rows)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--models", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    out = args.out
    screening, audition, notices = out/"screening", out/"audition", out/"notices"
    for folder in (screening, audition, notices):
        folder.mkdir(parents=True, exist_ok=True)
    records, candidates, model_records = [], [], []
    rng = random.Random(261225)
    # Reserve blind labels, randomized independent of generation order.
    labels = list("ABCDEFGHIJKLMNOPQRSTUVWXYZ")
    rng.shuffle(labels)
    for name, (family, revision, expected_sha) in MODELS.items():
        folder = args.models/name
        model, config_path = folder/"voice.onnx", folder/"voice.onnx.json"
        sha = digest(model)
        if expected_sha and sha != expected_sha:
            raise RuntimeError("Model checksum mismatch: " + name)
        config = json.loads(config_path.read_text(encoding="utf-8"))
        if name == "upmc-b3" and digest(config_path) != "ee6df9a4ee72b042c0f8dc666bf3045c8a0c126c71b7bc5e45d2c61bcbdf8954":
            raise RuntimeError("B3 config checksum mismatch")
        if config["audio"]["sample_rate"] != 22050 or config.get("phoneme_type", "espeak") != "espeak":
            raise RuntimeError("Unexpected voice configuration")
        card = (folder/"MODEL_CARD").read_text(encoding="utf-8")
        (notices/(name+"-MODEL_CARD.txt")).write_text(card, encoding="utf-8")
        model_records.append(dict(model=name, revision=revision, bytes=model.stat().st_size,
            sha256=sha, config_sha256=digest(config_path), speakers=config["num_speakers"],
            source=f"https://huggingface.co/rhasspy/piper-voices/tree/{revision}/fr/fr_FR/{family}/medium"))
        voice = PiperVoice.load(model, config_path=config_path)
        ids = config.get("speaker_id_map", {})
        if name == "siwis-v17":
            if config["num_speakers"] != 1: raise RuntimeError("SIWIS speaker count")
            speakers = [(0,"v17"), (0,"naturel"), (0,"dynamique")]
        elif name == "upmc-b3":
            if "jessica" not in ids or ids["jessica"] != 0: raise RuntimeError("No verified Jessica speaker")
            speakers = [(0,"v17"), (0,"naturel"), (0,"dynamique")]
        else:
            if config["num_speakers"] != 125: raise RuntimeError("Unexpected MLS speaker count")
            inverse = {int(v): str(k) for k,v in ids.items()}
            rows = []
            for sid in range(125):
                pcm,sr,first,rtf = render(voice,config,sid,[SCREEN_TEXT], "naturel")
                filename = f"MLS-id{sid:03}.wav"
                write_audio(screening/filename,pcm,sr)
                f0, fraction = pitch_summary(pcm,sr)
                rows.append(dict(speaker_id=sid, source_key=inverse.get(sid, ""), file=filename,
                    f0_median_hz=f0, voiced_fraction=fraction, first_render_ms=first, desktop_rtf=round(rtf,3)))
            write_csv(screening/"index.csv",rows)
            selected = shortlist(rows)
            if not selected: raise RuntimeError("No MLS acoustic candidates; inspect screening")
            speakers = [(r["speaker_id"],"naturel") for r in selected]
            speakers += [(r["speaker_id"],"dynamique") for r in selected[:3]]
        for sid,style in speakers:
            label = labels.pop()
            pcm,sr,first,rtf = render(voice,config,sid,PHRASES,style)
            filename = f"Voix-{label}.wav"
            write_audio(audition/filename,pcm,sr)
            f0, fraction = pitch_summary(pcm,sr)
            candidates.append(dict(label=label,file=filename,model=name,speaker_id=sid,style=style,
                f0_median_hz=f0,voiced_fraction=fraction,first_render_ms=first,desktop_rtf=round(rtf,3)))
        del voice
    write_csv(out/"modeles-et-sources.csv", model_records)
    write_csv(out/"CORRESPONDANCE-apres-ecoute.csv", sorted(candidates,key=lambda x:x["label"]))
    score = [{"Voix":c["label"],"Naturel /5":"","Timbre jeune /5":"","Chaleur /5":"","Diction /5":"","Rythme /5":"","Préférence":""}
             for c in sorted(candidates,key=lambda x:x["label"])]
    write_csv(audition/"Ecoute-a-l-aveugle.csv",score)
    (audition/"Texte-identique.txt").write_text("\n".join(PHRASES)+"\n",encoding="utf-8")
    (out/"LISEZ-MOI.txt").write_text(
        "Écoutez les WAV du dossier audition dans l'ordre des lettres, sans ouvrir la correspondance. "
        "Notez les voix sur le CSV. Le dossier screening contient les 125 voix MLS (triage F0 seulement, "
        "ni âge ni sexe déterminés). Les réglages de synthèse ne modifient pas la hauteur. "
        "Les temps de génération sont sur CPU de CI, pas sur Lenovo. "
        "La référence SIWIS utilise le même modèle et les paramètres de la V17 mais le phonémiseur "
        "desktop diffère de la version WebView. Aucune voix ni donnée d'enfant utilisée. "
        "Les fiches de licence et sources sont dans notices et modeles-et-sources.csv.\n",encoding="utf-8")
    print(f"Audition generated: {len(candidates)} blind candidates; 125 MLS screening excerpts.")
if __name__ == "__main__":
    main()
