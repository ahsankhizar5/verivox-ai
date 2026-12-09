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

# VeriVox AASIST-X (759K-Parameter Voice Anti-Spoofing Model, 0.497% EER)

`verivox-aasist-x` ships the exact trained PyTorch weights (`best.pth`, `3.13 MB`), modified model architecture (`AASIST.py`, `759,114` trainable parameters), and hyperparameter config (`AASIST.conf`) we built during the `v1.0` research phase of [VeriVox](https://verivox.studio). We've open-sourced the full checkpoint and training scripts so you can check every number yourself.

Starting from NAVER's `clovaai/aasist` baseline (`297K` parameters, `0.83%` EER), our UET Taxila research team didn't stop at tuning hyperparameters. We made three architectural changes:

1. **Max-Feature-Map (MFM) Residual Blocks:** We added competitive pairwise channel suppression (`2C -> C`) across all six 2D convolutional residual blocks.
2. **Attentive Statistics Pooling (ASP):** We replaced fixed max/mean pooling with weighted frame-level mean and standard deviation pooling in both our spectral (`asp_S`) and temporal (`asp_T`) branches before graph attention.
3. **5-Layer Deep MFM Classification Head:** We expanded the shallow baseline head into five stacked linear layers with MFM activations and `0.3` dropout.

We trained this checkpoint from scratch for `100` epochs (batch size `24`, Adam `lr=1e-4` with cosine annealing to `5e-6`, CCE loss, Stochastic Weight Averaging) on raw 16 kHz waveforms (`64,600` samples, roughly `4.04` seconds per window) from the ASVspoof 2019 Logical Access (`LA`) training partition. You won't find a mel-spectrogram extractor sitting in front of our network; our SincNet front-end learns band-pass filters directly from raw audio.

## Verified Benchmark Results

### 1. Baseline Comparison & Cross-Domain Generalization

| Evaluation Protocol | Model | Parameters | EER (%) | min t-DCF |
|:--- |:--- | ---: | ---: | ---: |
| ASVspoof 2019 LA Eval (`A07` to `A19`) | Vanilla `clovaai/aasist` | `297K` | `0.830%` | `0.0275` |
| **ASVspoof 2019 LA Eval (`A07` to `A19`)** | **VeriVox `AASIST-X` (Ours)** | **`759K`** | **`0.497%`** | **`0.0164`** |
| ASVspoof 2021 LA Eval (Zero-Shot Codec) | VeriVox `AASIST-X` | `759K` | `15.350%` | `0.3570` |
| ASVspoof 2019 PA Eval (Zero-Shot Replay) | VeriVox `AASIST-X` | `759K` | `15.942%` | `0.3850` |

### 2. Per-Attack ASVspoof 2019 LA Breakdown (`A07` to `A19`)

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

You'll find the raw evaluation log in `ASVspoof2019_LA_t-DCF_EER.txt`, and our full PyTorch training and evaluation scripts sit in [`verivox-research/`](https://github.com/ahsankhizar5/verivox-ai/tree/main/verivox-research) so you don't have to take our summary tables on faith.

## Studio Research (`v1.0`) vs Live Real-Device Platform (`v2.2`)

Raw-waveform graph networks trained strictly on clean ASVspoof 2019 studio audio hit practical limits once you leave the lab: higher CPU latency under multi-window inference and weaker accuracy on compressed telephony channels (`15.35%` on 2021 LA) and room replay (`15.94%` on 2019 PA).

That's why our live VeriVox platform lets you switch between both engines at runtime:

1. **v1.0 Paper Benchmark Mode (`engine_mode=aasist`):** You can run this exact `759K` `AASIST-X` checkpoint directly when you're auditing studio WAV recordings or reproducing our paper.
2. **v2.2 Real-Time Edge Mode (`engine_mode=wav2vec2`):** We integrate the pretrained `MelodyMachine/Deepfake-audio-detection-V2` Wav2Vec2 checkpoint (we didn't train Wav2Vec2 ourselves) with custom 16 kHz glottal DSP and sparse 8-window LIME so you get fast live-microphone scoring.

## Quickstart (PyTorch)

Place `AASIST.py`, `AASIST.conf`, and `best.pth` in the same folder, then score any `16,000 Hz` mono clip. If your audio isn't 16 kHz yet, resample it first so our SincNet filter cutoffs won't drift.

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

- `best.pth` (`3.13 MB`): Trained PyTorch `state_dict` checkpoint (`759,114` params, `100` epochs, ASVspoof 2019 LA).
- `AASIST.conf`: Model architecture configuration (`SincNet` + ASP + MFM heterogeneous graph attention, `64,600` samples).
- `AASIST.py`: Standalone PyTorch module definition (`759,114` trainable parameters).
- `ASVspoof2019_LA_t-DCF_EER.txt`: Official countermeasure EER and tandem `min-tDCF` evaluation output.

## Research Team & Links

- **v1.0 Research Team (UET Taxila):** Muhammad Sohaib, Ayeza Irfan, Ahsan Khizar, Basat Maqsood, supervised by Dr. Ali Javed, in collaboration with Muteb Aljasem (Bowling Green State University).
- **Monorepo & Training Suite:** [github.com/ahsankhizar5/verivox-ai](https://github.com/ahsankhizar5/verivox-ai)
- **Live Platform:** [verivox.studio](https://verivox.studio)
