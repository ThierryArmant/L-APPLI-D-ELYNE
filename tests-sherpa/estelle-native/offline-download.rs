// Local-only replacement for upstream download helper in the Lilo laboratory.
use anyhow::{bail, Result};
use std::path::PathBuf;
pub fn download_if_necessary(path: &str) -> Result<PathBuf> {
    if path.contains("://") { bail!("network sources disabled"); }
    let p = PathBuf::from(path);
    if !p.is_absolute() || !p.is_file() { bail!("missing local asset"); }
    Ok(p)
}
