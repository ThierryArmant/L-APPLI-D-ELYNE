#!/usr/bin/env python3
"""Synthetic tests for the build-time validation, not acoustic ASR tests."""
import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location("wake_helper", Path(__file__).with_name("make-wake-hotwords.py"))
wake = importlib.util.module_from_spec(spec)
spec.loader.exec_module(wake)

class FakeTokenizer:
    def __init__(self):
        self.pieces = ["<blk>", "<sos/eos>", "<unk>", "▁L", "I", "LO", "U", "▁CO", "U", "CO", "▁"]
        # Use unique entries and synthetic extra pieces; the IDs below are fixtures, not the real model.
        self.pieces = list(dict.fromkeys(self.pieces))
        self.pieces.extend(f"FAKE{j}" for j in range(500 - len(self.pieces)))
        self.phrases = {"LILO":["▁L","I","LO"], "LILOU":["▁L","I","LO","U"], "COUCOU LILO":["▁CO","U","CO","U","▁L","I","LO"]}
    def get_piece_size(self): return len(self.pieces)
    def id_to_piece(self, idx): return self.pieces[idx]
    def encode(self, phrase, out_type=str): return self.phrases[phrase]

class TestWakeHotwords(unittest.TestCase):
    def setUp(self):
        self.tok = FakeTokenizer()
        self.symbols = wake.symbol_table("\n".join(f"{p} {i}" for i, p in enumerate(self.tok.pieces)) + "\n#0 500\n#1 501\n")
    def test_exact_three(self):
        self.assertEqual(wake.generate(self.tok, self.symbols), "▁L I LO\n▁L I LO U\n▁CO U CO U ▁L I LO\n")
    def test_wrong_table(self):
        self.symbols["LO"] = 222
        with self.assertRaises(ValueError): wake.generate(self.tok, self.symbols)
    def test_unknown(self):
        self.tok.phrases["LILO"] = ["▁L", "<unk>"]
        with self.assertRaises(ValueError): wake.generate(self.tok, self.symbols)
    def test_wrong_boundary(self):
        self.tok.phrases["LILO"] = ["I", "LO"]
        with self.assertRaises(ValueError): wake.generate(self.tok, self.symbols)
    def test_wrong_phrase(self):
        self.tok.phrases["LILO"] = ["▁L", "I", "LO", "U"]
        with self.assertRaises(ValueError): wake.generate(self.tok, self.symbols)
    def test_duplicate(self):
        with self.assertRaises(ValueError): wake.symbol_table("A 0\nB 0\n")
        with self.assertRaises(ValueError): wake.symbol_table("A 0\nA 1\n")

if __name__ == "__main__": unittest.main()

