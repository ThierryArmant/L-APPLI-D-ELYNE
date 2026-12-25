#!/usr/bin/env python3
"""Prepare pinned upstream source for offline resident Linux/Android only."""
from pathlib import Path
import shutil, sys, re
upstream = Path(sys.argv[1]) / 'rust'
local = Path(__file__).parent
shutil.copyfile(local/'resident.rs', upstream/'src/main.rs')
shutil.copyfile(local/'offline-download.rs', upstream/'src/download.rs')
# French 24L uses tokenizer.json, not SentencePiece. Remove unused native C++ dependency.
p = upstream/'src/tokenizer.rs'
s = p.read_text()
s = s.replace('    SentencePiece(sentencepiece::SentencePieceProcessor),\n','')
start = s.index('            log::info!("Loading sentencepiece tokenizer')
end = s.index('\n        }\n    }',start)
s = s[:start]+'            bail!("only JSON tokenizer supported in Lilo")'+s[end:]
s = '\n'.join(line for line in s.split('\n') if 'Self::SentencePiece(sp)' not in line)
p.write_text(s)
# Remove unused CLI/server/network dependencies; ptts's hf feature is only JSON tokenizer support.
p = upstream/'Cargo.toml'
s = p.read_text()
s = '\n'.join(line for line in s.split('\n') if not re.match(r'^(axum|clap|hf-hub|reqwest|sentencepiece|tempfile|tokio|tokio-stream|tower-http)\s*=', line))
p.write_text(s)
