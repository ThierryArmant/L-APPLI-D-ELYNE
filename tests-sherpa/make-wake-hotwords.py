#!/usr/bin/env python3
"""Build-time only: derive the three wake hotwords from the exact French tokenizer."""
import argparse
import hashlib
from pathlib import Path

MODEL_SHA256 = "787932caf5c0adf93e850c18742279142ab33cdff5a6bd1234ad3aca2fc0b998"
PHRASES = ("LILO", "LILOU", "COUCOU LILO")

def symbol_table(text):
    symbols = {}
    indices = set()
    for line in text.splitlines():
        if not line.strip():
            continue
        piece, index = line.rsplit(maxsplit=1)
        index = int(index)
        if piece in symbols or index in indices:
            raise ValueError("Duplicate symbol or index")
        symbols[piece] = index
        indices.add(index)
    return symbols

def generate(tokenizer, symbols):
    # The exported Zipformer token table may append disambiguation symbols.
    # All actual tokenizer pieces must match the ONNX IDs, not just the hotwords.
    if tokenizer.get_piece_size() != 500:
        raise ValueError("Unexpected tokenizer size")
    for idx in range(tokenizer.get_piece_size()):
        if symbols.get(tokenizer.id_to_piece(idx)) != idx:
            raise ValueError("Tokenizer does not match the embedded Zipformer symbol IDs")
    lines = []
    for phrase in PHRASES:
        pieces = tokenizer.encode(phrase, out_type=str)
        if not pieces or not pieces[0].startswith("▁"):
            raise ValueError("Missing word-boundary piece")
        if any(p not in symbols or p.startswith("<") or p.startswith("#") or "/" in p
               or ":" in p or any(c.isspace() for c in p) for p in pieces):
            raise ValueError("Unknown or unsafe symbol")
        if "".join(pieces).replace("▁", " ").strip() != phrase:
            raise ValueError("Hotword tokenization does not round-trip")
        lines.append(" ".join(pieces))
    return "\n".join(lines) + "\n"

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--model", type=Path, required=True)
    parser.add_argument("--tokens", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    if args.output.exists():
        args.output.unlink()
    if hashlib.sha256(args.model.read_bytes()).hexdigest() != MODEL_SHA256:
        raise SystemExit("Original French tokenizer checksum mismatch")
    import sentencepiece as spm
    tokenizer = spm.SentencePieceProcessor(model_file=str(args.model))
    result = generate(tokenizer, symbol_table(args.tokens.read_text(encoding="utf-8")))
    args.output.write_text(result, encoding="utf-8")
    print("French wake hotwords: tokenizer verified against every exported token ID; three phrases generated")

if __name__ == "__main__":
    main()

