#!/usr/bin/env python3
"""Offline, fixed-text Azelma reference/quantization benchmark (Linux CPU only).

Never accepts microphone input or personal text. Download is a separate phase.
"""
import argparse
import hashlib
import importlib.metadata
import json
import os
from pathlib import Path
import resource
import socket
import threading
import time

MODEL_REPO = "kyutai/pocket-tts-without-voice-cloning"
MODEL_REV = "1e08e6a23401048648a9fdcfde2f89348215c2a7"
TOKEN_REV = "8843db76457a91db32077edf8dfcd1c0e3e755fd"
VOICE_REV = "a7056f505a4a8ca72d8b5fb1440071d6f1a35739"
ASSETS = (
    ("model.safetensors", "languages/french/model.safetensors", MODEL_REV,
     "sha256", "56366cfed6c25bfcd3bf4c61e66e06efaf52e78a5d06e1dcade1c588495bc699", 219029196),
    ("tokenizer.json", "languages/french/tokenizer.json", TOKEN_REV,
     "git-blob-sha1", "1b1771e8304a781fef547c86026ad2528cd9ba30", 246403),
    ("azelma.safetensors", "languages/french/embeddings/azelma.safetensors", VOICE_REV,
     "sha256", "d5f6e1176878323101cecf7595c3a8fd998048a0a5eefb864dbfcc0e453065f8", 7178040),
)
TEXTS = {
    "reference": "Salut ! Je suis Lilo. Aujourd'hui, on va découvrir les fractions ensemble. Ne t'inquiète pas, je vais t'expliquer tranquillement. Tu es prête ? C'est parti !",
    "question": "Bravo ! Quel est le résultat de sept fois huit ?",
    "dictee": "Les enfants aperçoivent des écureuils au milieu de la forêt. Écris tranquillement la phrase.",
    "explication": "Imagine une pizza coupée en quatre parts égales. Si tu prends une part, tu as un quart de la pizza. Deux parts représentent deux quarts, c'est-à-dire la moitié. Regarde le dessin et compte les parts colorées. Maintenant, essaie de trouver trois quarts toute seule.",
}

def digest(path, kind):
    h = hashlib.sha256() if kind == "sha256" else hashlib.sha1()
    if kind == "git-blob-sha1":
        h.update(f"blob {path.stat().st_size}\0".encode())
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()

def verify(root):
    result = []
    for local, remote, rev, kind, expected, size in ASSETS:
        asset = root / local
        assert asset.stat().st_size == size, f"Size mismatch: {local}"
        assert digest(asset, kind) == expected, f"Digest mismatch: {local}"
        result.append(dict(file=local, repository=MODEL_REPO, revision=rev,
                           remote=remote, bytes=size, digest_type=kind, digest=expected))
    return result

def prepare(root):
    from huggingface_hub import hf_hub_download
    import shutil
    root.mkdir(parents=True, exist_ok=True)
    for local, remote, rev, _, _, _ in ASSETS:
        f = hf_hub_download(repo_id=MODEL_REPO, filename=remote, revision=rev,
                            token=False)
        shutil.copyfile(f, root / local)
    print(json.dumps(verify(root), indent=2))

def install_offline_guard():
    # Environment HF_HUB_OFFLINE is supplied before importing the runtime, and
    # internet sockets are independently blocked for the entire measured phase.
    attempts = []
    old_connect, old_connect_ex = socket.socket.connect, socket.socket.connect_ex
    old_lookup = socket.getaddrinfo
    def guard(old):
        def blocked(self, *args, **kwargs):
            if self.family in (socket.AF_INET, socket.AF_INET6):
                attempts.append("internet_socket")
                raise OSError("Network disabled for Azelma benchmark")
            return old(self, *args, **kwargs)
        return blocked
    def lookup(*args, **kwargs):
        attempts.append("dns")
        raise OSError("DNS disabled for Azelma benchmark")
    socket.socket.connect = guard(old_connect)
    socket.socket.connect_ex = guard(old_connect_ex)
    socket.getaddrinfo = lookup
    return attempts

def peak_mib():
    return round(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024, 2)

def bench(root, out, quantized):
    assert os.environ.get("HF_HUB_OFFLINE") == "1"
    assert importlib.metadata.version("pocket-tts") == "4.0.1"
    assets = verify(root)
    attempts = install_offline_guard()
    import numpy as np
    from scipy.io import wavfile
    import pocket_tts
    from pocket_tts import TTSModel
    import torch
    import yaml
    torch.set_num_threads(2)
    torch.set_num_interop_threads(1)
    out.mkdir(parents=True, exist_ok=True)
    cfg = yaml.safe_load((Path(pocket_tts.__file__).parent / "config/french.yaml").read_text())
    # Remove all remote URIs and use only integrity-verified local weights.
    cfg["weights_path"] = str((root / "model.safetensors").resolve())
    cfg["weights_path_without_voice_cloning"] = cfg["weights_path"]
    cfg["flow_lm"]["lookup_table"]["tokenizer_path"] = str((root / "tokenizer.json").resolve())
    config = out / "local-french.yaml"
    config.write_text(yaml.safe_dump(cfg, allow_unicode=True))
    start = time.monotonic()
    model = TTSModel.load_model(config=str(config.resolve()), quantize=quantized)
    load_wall = time.monotonic() - start
    assert model.sample_rate == 24000
    start = time.monotonic()
    state = model.get_state_for_audio_prompt((root / "azelma.safetensors").resolve())
    state_wall = time.monotonic() - start

    def utterance(name, text, cancel=False, save=False):
        torch.manual_seed(42)
        stop = threading.Event()
        begin = time.monotonic()
        first = None
        cancel_at = None
        chunks = []
        extra = 0
        for chunk in model.generate_audio_stream(state, text, copy_state=True, stop=stop):
            audio = chunk.detach().cpu().numpy().reshape(-1).copy()
            assert np.isfinite(audio).all()
            if first is None:
                first = time.monotonic()
            elif cancel:
                extra += 1
            chunks.append(audio)
            if cancel and cancel_at is None:
                cancel_at = time.monotonic()
                stop.set()
        end = time.monotonic()
        assert first is not None, f"No audio for {name}"
        audio = np.concatenate(chunks)
        duration = len(audio) / model.sample_rate
        assert duration > 0
        if not cancel:
            assert duration >= 0.3
        if save and not cancel:
            pcm = np.clip(audio, -0.999, 0.999)
            wavfile.write(out / f"{name}.wav", model.sample_rate,
                          np.round(pcm * 32767).astype(np.int16))
        return dict(case=name, first_audio_ms=round((first-begin)*1000, 1),
                    total_ms=round((end-begin)*1000, 1), duration_s=round(duration, 3),
                    real_time_factor=round((end-begin)/duration, 3),
                    peak_rss_mib=peak_mib(), chunks=len(chunks),
                    cancel_ms=round((end-cancel_at)*1000,1) if cancel_at else None,
                    extra_chunks_after_cancel=extra if cancel else None)

    measurements = []
    for name, text in TEXTS.items():
        measurements.append(utterance(name, text, save=True))
    # Cancellation followed by another generation with the same preserved voice state.
    measurements.append(utterance("interruption", TEXTS["explication"], cancel=True))
    measurements.append(utterance("reprise", TEXTS["question"], save=True))
    report = {
        "runtime": "Pocket TTS 4.0.1", "quantized": quantized,
        "mode": "Linux x86_64 CPU; not Lenovo Android",
        "sample_rate": model.sample_rate, "torch_threads": torch.get_num_threads(),
        "load_ms": round(load_wall*1000, 1), "voice_state_ms": round(state_wall*1000, 1),
        "peak_rss_mib": peak_mib(), "network_attempts": len(attempts),
        "assets": assets, "measurements": measurements,
        "notes": ["first_audio_ms is model chunk availability, not first audible Android sample",
                  "cancellation is cooperative; no Android AudioTrack tested",
                  "no microphone input and no personal text",
                  "peak RSS includes Python/Torch and model, not Java/native Android"],
    }
    (out / "metrics.json").write_text(json.dumps(report, ensure_ascii=False, indent=2))
    print(json.dumps(report, ensure_ascii=False, indent=2))
    assert not attempts, "Unexpected network access attempted"

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("phase", choices=("prepare", "bench"))
    p.add_argument("--assets", type=Path, default=Path("azelma-assets"))
    p.add_argument("--out", type=Path, default=Path("azelma-results"))
    p.add_argument("--quantized", action="store_true")
    args = p.parse_args()
    if args.phase == "prepare":
        prepare(args.assets)
    else:
        bench(args.assets, args.out, args.quantized)
