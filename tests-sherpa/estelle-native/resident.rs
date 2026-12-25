// Lilo lab: resident Pocket TTS 4.0.1, French 24L FP32, fixed Estelle embedding.
// This replaces only the upstream CLI in the laboratory. No sockets, file output, or voice cloning.
mod audio;
mod config;
mod defaults;
mod download;
mod model;
mod rng;
mod text;
mod tokenizer;
mod weights;

use anyhow::{bail, Context, Result};
use serde::Deserialize;
use std::io::{BufRead, Write};
use std::path::PathBuf;
use std::sync::{Arc, Mutex, atomic::{AtomicBool, Ordering}, mpsc};
use model::{LoadOptions, TtsModel};

type Fp32 = xn::Unquantized<f32, xn::CpuDevice>;
const READY: u8 = 1;
const PCM: u8 = 2;
const DONE: u8 = 3;
const STOPPED: u8 = 4;
const ERROR: u8 = 5;

// u32 little-endian count (tag + id + payload), u8 tag, u64 request id, then payload.
fn frame(tag: u8, id: u64, payload: &[u8]) -> Result<()> {
    let mut out = std::io::stdout().lock();
    let count = u32::try_from(9usize + payload.len())?;
    out.write_all(&count.to_le_bytes())?;
    out.write_all(&[tag])?;
    out.write_all(&id.to_le_bytes())?;
    out.write_all(payload)?;
    out.flush()?;
    Ok(())
}

#[derive(Deserialize)]
#[serde(tag = "action", rename_all = "snake_case", deny_unknown_fields)]
enum Command {
    Say { id: u64, text: String },
    Stop { id: u64 },
    Quit,
}
struct Job { id: u64, text: String, stop: Arc<AtomicBool> }
type Active = Arc<Mutex<Option<(u64, Arc<AtomicBool>)>>>;

fn input(tx: mpsc::SyncSender<Job>, active: Active) {
    for line in std::io::stdin().lock().lines() {
        let Ok(line) = line else { break };
        if line.len() > 8192 { break; }
        let Ok(command) = serde_json::from_str::<Command>(&line) else { break };
        match command {
            Command::Quit => break,
            Command::Stop { id } => {
                if let Some((current, flag)) = &*active.lock().unwrap() {
                    if *current == id { flag.store(true, Ordering::Release); }
                }
            }
            Command::Say { id, text } => {
                let mut slot = active.lock().unwrap();
                if id == 0 || text.trim().is_empty() || text.chars().count() > 2500 || slot.is_some() {
                    // A host must await the terminal frame; never queue competing speech.
                    if frame(ERROR, id, b"busy_or_invalid").is_err() { break; }
                    continue;
                }
                let stop = Arc::new(AtomicBool::new(false));
                *slot = Some((id, stop.clone()));
                if tx.send(Job { id, text, stop }).is_err() { break; }
            }
        }
    }
    if let Some((_, flag)) = &*active.lock().unwrap() { flag.store(true, Ordering::Release); }
}

fn main() -> Result<()> {
    let root = PathBuf::from(std::env::args_os().nth(1).context("local asset directory required")?).canonicalize()?;
    if std::env::args_os().count() != 2 { bail!("expected one local asset directory"); }
    let local = |name: &str| root.join(name).to_str().unwrap().to_string();
    // Embedded upstream config and exact non-cloning release weights, prepared and hashed separately.
    let (mut cfg, origin) = config::Config::load(Some("french_24l"), None)?;
    cfg.weights_path = Some(local("cloning-disabled"));
    cfg.weights_path_without_voice_cloning = Some(local("model.safetensors"));
    cfg.flow_lm.lookup_table.tokenizer_path = local("tokenizer.json");
    if root.join("cloning-disabled").exists() { bail!("unexpected cloning asset"); }
    xn::set_num_threads(2);
    let model: TtsModel<Fp32> = TtsModel::load(cfg, origin, &LoadOptions::default())?;
    let voice = model.get_state_for_audio_prompt(&local("estelle.safetensors"), false)?;
    if model.sample_rate() != 24000 { bail!("unexpected sample rate"); }
    frame(READY, 0, &(24000u32).to_le_bytes())?;
    let active: Active = Arc::new(Mutex::new(None));
    let (tx, rx) = mpsc::sync_channel::<Job>(1);
    let reader = active.clone();
    std::thread::spawn(move || input(tx, reader));
    while let Ok(job) = rx.recv() {
        let stop = job.stop.clone();
        let id = job.id;
        let mut on_chunk = |samples: &[f32]| -> Result<()> {
            if stop.load(Ordering::Acquire) { return Ok(()); }
            // Bounded PCM blocks, no audio written to disk. Host drops any stale request id.
            for block in samples.chunks(4800) {
                if stop.load(Ordering::Acquire) { break; }
                let mut bytes = Vec::with_capacity(block.len() * 2);
                for &sample in block {
                    if !sample.is_finite() { bail!("nonfinite pcm"); }
                    bytes.extend_from_slice(&((sample.clamp(-1.0, 1.0) * 32767.0).round() as i16).to_le_bytes());
                }
                frame(PCM, id, &bytes)?;
            }
            Ok(())
        };
        let result = model.generate_audio_stream(&voice, &job.text, defaults::MAX_TOKEN_PER_CHUNK, None, &stop, &mut on_chunk);
        let mut slot = active.lock().unwrap();
        *slot = None;
        // Clear ownership and publish terminal atomically with respect to the input reader.
        if stop.load(Ordering::Acquire) { frame(STOPPED, id, b"")?; }
        else if result.is_err() { frame(ERROR, id, b"synthesis_failed")?; }
        else { frame(DONE, id, b"")?; }
    }
    Ok(())
}
