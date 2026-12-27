#!/usr/bin/env python3
"""Build a small offline PCM bank from the exact game catalogue and bundled Piper voices."""
import hashlib
import json
import math
import pathlib
import subprocess
import sys
import wave

import numpy as np
from piper import PiperVoice, SynthesisConfig

assets = pathlib.Path(sys.argv[1]).resolve()
source = pathlib.Path(__file__).with_name('game-audio-catalog.cjs')
rows = json.loads(subprocess.check_output(['node', str(source), str(assets)]))
assert len(rows) <= 1200, 'Catalogue inattendu : vérifier la taille'
dest = assets / 'lang-game-audio'
dest.mkdir(exist_ok=True)
manifest = {}
total = 0


def bounded(value, default, low, high):
    return min(high, max(low, value if isinstance(value, (int, float)) and math.isfinite(value) else default))


for locale in sorted({r['locale'] for r in rows}):
    root = assets / 'language-voices' / locale
    config_path = root / 'voice.json'
    config = json.loads(config_path.read_text())
    voice = PiperVoice.load(root / 'voice.onnx', config_path=config_path)
    sample_rate = config['audio']['sample_rate']
    inf = config.get('inference', {})
    sid = config.get('speaker_id_map', {}).get('F', 1) if locale == 'es-ES' else 0
    for row in (r for r in rows if r['locale'] == locale):
        text = row['text']
        length = bounded(inf.get('length_scale'), 1., .97, 1.10)
        length += .025 if text.endswith('?') else -.025 if text.endswith('!') else 0
        sc = SynthesisConfig(speaker_id=sid, length_scale=length * (1.24 if row['slow'] else 1),
                             noise_scale=bounded(inf.get('noise_scale'), .667, .55, .72),
                             noise_w_scale=bounded(inf.get('noise_w'), .8, .60, .83), normalize_audio=False)
        chunks = [np.asarray(c.audio_float_array, dtype=np.float32).reshape(-1)
                  for c in voice.synthesize(text, syn_config=sc)]
        assert chunks, row['key']
        pcm = np.concatenate(chunks)
        assert np.isfinite(pcm).all() and len(pcm) and len(pcm) <= sample_rate * 45, row['key']
        peak = float(np.max(np.abs(pcm)))
        assert peak > .0001, row['key']
        # Trim only low-energy lead-in; keep 35ms ahead of first detected sound.
        lead = np.flatnonzero(np.abs(pcm) >= max(.0001, peak * .008))
        if len(lead):
            pcm = pcm[max(0, int(lead[0]) - round(sample_rate * .035)):]
        pcm *= min(1.35, .86 / peak)
        pcm = np.concatenate([pcm, np.zeros(round(sample_rate * .075), dtype=np.float32)])
        name = hashlib.sha256(row['key'].encode()).hexdigest()[:24] + '.wav'
        with wave.open(str(dest / name), 'wb') as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(sample_rate)
            w.writeframes((np.clip(pcm, -1, 1) * 32767).astype('<i2').tobytes())
        manifest[row['key']] = name
        total += (dest / name).stat().st_size
    del voice
assert len(manifest) == len(rows) == len(set(manifest.values()))
assert total <= 64 * 1024 * 1024, f'Banque trop volumineuse : {total} octets'
(dest / 'manifest.json').write_text(json.dumps({'version': 1, 'clips': manifest}, ensure_ascii=False), encoding='utf-8')
(dest / 'NOTICE.txt').write_text('Speech generated at APK build time from the educational game catalogue with the same Piper models and speakers bundled in ../language-voices/ (see MODEL_CARD files). No personal data.\n')
print(f'Jeux langues : {len(manifest)} clips locaux, {total / 1024**2:.1f} MiB')
