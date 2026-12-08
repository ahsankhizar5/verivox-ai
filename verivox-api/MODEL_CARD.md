---
license: mit
library_name: pytorch
pipeline_tag: audio-classification
tags:
 - audio
 - deepfake-detection
 - anti-spoofing
 - voice-security
 - asvspoof2019
 - aasist
datasets:
 - asvspoof2019
---

# VeriVox AASIST-X (0.497% EER Voice Anti-Spoofing Countermeasure)

`verivox-aasist-x` ships the trained PyTorch weights (`best.pth`), model architecture (`AASIST.py`), and hyperparameter config (`AASIST.conf`) we built during the research phase of [VeriVox](https://verivox.studio). We've open-sourced the exact checkpoint so you can verify our numbers directly.

We trained this checkpoint for 100 epochs (batch size 24) on raw 16 kHz waveforms (`64,600` samples, roughly `4.04` seconds per window) from the ASVspoof 2019 Logical Access (`LA`) training partition. A mel-spectrogram extractor doesn't sit in front of our network. Instead, we let a SincNet front-end learn band-pass filters directly from raw audio before passing features into spectro-temporal heterogeneous graph attention layers.

## Verified ASVspoof 2019 LA Evaluation Results

Here's what we measured on the official ASVspoof 2019 LA evaluation protocol (`A07` through `A19`):

- **Overall Equal Error Rate (EER):** `0.4974%`
- **Minimum Tandem DCF (min t-DCF):** `0.016415`

| Attack ID | Synthesis / Conversion System | EER (%) |
|:--- |:--- | ---: |
| `A07` | Neural vocoder TTS | `1.671%` |
| `A08` | Neural waveform TTS | `0.058%` |
| `A09` | Vocoder TTS | `0.017%` |
| `A10` | End-to-end neural TTS | `2.241%` |
| `A11` | Griffin-Lim neural TTS | `0.261%` |
| `A12` | WaveNet neural TTS | `0.879%` |
| `A13` | Neural VC + waveform filtering | `0.058%` |
| `A14` | Statistical VC + neural vocoder | `0.326%` |
| `A15` | WaveNet voice conversion | `2.078%` |
| `A16` | Concatenative waveform TTS | `0.180%` |
| `A17` | Waveform-filtering VC | `0.635%` |
| `A18` | Non-parallel i-vector VC | `2.241%` |
| `A19` | Spectral-filtering VC | `0.424%` |
| **Overall** | **All 13 unseen LA attacks** | **`0.497%`** |

You'll find the raw evaluation output in `ASVspoof2019_LA_t-DCF_EER.txt` so you don't have to take our summary table on faith.

## Studio Benchmark vs Live Edge Microphones

When we took VeriVox out of the lab and tested it on live microphones at the Punjab HEC Honhaar PINTECH Expo, pure AASIST inference hit two practical limits. First, graph-attention pooling over multiple windows adds noticeable CPU latency when you don't have a dedicated GPU. Second, models we trained strictly on clean studio corpora can over-react to room reverb, Opus voice-note compression, and phone microphone AGC.

That's why we run a split architecture in production:

1. **Live Production Edge (`PRIMARY_ENGINE_MODE=wav2vec2`):** We fuse self-supervised Wav2Vec2 representations with 16 kHz glottal F0 micro-jitter, dynamic crest factor, and 8-window LIME temporal perturbation so you get sub-second browser and mobile verdicts.
2. **Research & Offline Forensics (`verivox-aasist-x`):** You can load these AASIST-X weights whenever you're reproducing ASVspoof 2019 LA benchmarks, auditing uncompressed WAV recordings offline, or running our two-model ensemble (`PRIMARY_ENGINE_MODE=ensemble`).

## Quickstart (PyTorch)

Place `AASIST.py`, `AASIST.conf`, and `best.pth` in the same folder, then score any `16,000 Hz` mono clip. If your input isn't 16 kHz yet, resample it first so the SincNet filter cutoffs won't drift.

```python
import json
import torch
import soundfile as sf
import numpy as np
from AASIST import Model

with open("AASIST.conf", "r", encoding="utf-8") as f:
    cfg = json.load(f)

model = Model(cfg["model_config"])
state = torch.load("best.pth", map_location="cpu")
model.load_state_dict(state, strict=True)
model.eval()

wav, sr = sf.read("sample_16k.wav", dtype="float32")
assert sr == 16000, "Resample input audio to 16 kHz mono first"

target_len = cfg["model_config"]["nb_samp"]  # 64600 samples
if len(wav) < target_len:
    wav = np.tile(wav, int(target_len / len(wav)) + 1)[:target_len]
else:
    wav = wav[:target_len]

x = torch.tensor(wav[None, :], dtype=torch.float32)
with torch.no_grad():
    _, logits = model(x)
    cm_score = float(logits[0, 1].item())

# Calibrated ASVspoof threshold: 2.23899
verdict = "bonafide" if cm_score >= 2.238991 else "spoof"
print({"verdict": verdict, "cm_score": round(cm_score, 4)})
```

## Included Files

- `best.pth` (`1.19 MB`): Trained PyTorch `state_dict` checkpoint (`100` epochs, ASVspoof 2019 LA).
- `AASIST.conf`: Model architecture configuration (`SincNet` + heterogeneous graph attention, `64,600` samples).
- `AASIST.py`: Standalone PyTorch module definition.
- `ASVspoof2019_LA_t-DCF_EER.txt`: Official countermeasure EER and tandem `min-tDCF` evaluation output.

## Authors & Links

- **Engineering & Research:** Ahsan Khizar ([GitHub](https://github.com/ahsankhizar5/verivox-ai))
- **Live Platform:** [verivox.studio](https://verivox.studio)
