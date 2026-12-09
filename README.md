# VeriVox: Open Voice Anti-Spoofing Research & Real-Time Forensic Platform

<div align="center">

[![Live Platform](https://img.shields.io/badge/Live_Platform-verivox.studio-C82814?style=for-the-badge&logo=vercel&logoColor=white)](https://verivox.studio)
[![Hugging Face Space](https://img.shields.io/badge/Inference_Engine-HF_Space-FF6B4A?style=for-the-badge&logo=huggingface&logoColor=white)](https://huggingface.co/spaces/ahsankhizar/ASSIST-X-Backend)
[![Hugging Face Weights](https://img.shields.io/badge/HF_Model-0.497%25_EER_(759K)-FBBF24?style=for-the-badge&logo=huggingface&logoColor=black)](https://huggingface.co/ahsankhizar/verivox-aasist-x)
[![Kaggle Weights](https://img.shields.io/badge/Kaggle_Model-AASIST_X-20BEFF?style=for-the-badge&logo=kaggle&logoColor=white)](https://www.kaggle.com/models/ahsankhizar1/verivox-aasist-x)
[![Android APK](https://img.shields.io/badge/Android_APK-v2.2_(2.39_MB)-4ADE80?style=for-the-badge&logo=android&logoColor=black)](https://verivox.studio/VeriVox-Native-v2.2.apk)

**From a `759K`-parameter `0.497%` EER *Journal of Voice* research model (`v1.0`) to a live real-device voice forensics platform across Web, REST API, Chrome Manifest V3, and Android (`v2.2`).**

[Launch Live Scanner](https://verivox.studio/#live-scanner) | [Training Suite (`verivox-research`)](verivox-research/README.md) | [REST API Sandbox](https://verivox.studio/enterprise) | [Acoustic Research](https://verivox.studio/research) | [Hugging Face Weights](https://huggingface.co/ahsankhizar/verivox-aasist-x)

</div>

![VeriVox Crimson Velocity Web Platform](docs/assets/verivox-web-crimson-bento.png)

## Project Evolution: `v1.0` Research Core vs `v2.2` Real-Time Platform

VeriVox grew in two distinct phases, and we've kept both versions intact in this repo so you can see exactly what we trained from scratch and what we integrated for live devices:

1. **`v1.0` Research Core (`verivox-research/` + `verivox-api/models/AASIST.py`):**
   Our 4-member UET Taxila FYP research team (**Muhammad Sohaib**, **Ayeza Irfan**, **Ahsan Khizar**, and **Basat Maqsood**, supervised by **Dr. Ali Javed** with **Muteb Aljasem**) built this model from NAVER's `clovaai/aasist` baseline (`297K` params, `0.83%` EER). We didn't just re-run the baseline. We added **Max-Feature-Map (MFM) residual blocks**, **Attentive Statistics Pooling (ASP)** on both spectral and temporal branches, and a **5-layer MFM classification head**, then trained our `759,114`-parameter **`AASIST-X`** network from scratch on ASVspoof 2019 LA. That cut our Equal Error Rate by **40.1%** down to **`0.4974%` EER** and **`0.0164` min t-DCF** (manuscript submitted to *Journal of Voice*).
2. **`v2.2` Real-Time Platform (`verivox-frontend/`, `verivox-api/`, `chrome-extension/`, `android-app/`):**
   When I brought VeriVox onto a live floor for the **Punjab HEC Honhaar PINTECH Expo 2026** (where we placed 4th statewide), I built the `v2.2` platform solo to handle real microphones. As we reported in our paper, raw-waveform studio models struggle on compressed telephone codecs (`15.35%` EER on ASVspoof 2021 LA) and room replay (`15.94%` on 2019 PA), and 50-chunk LIME takes `~18.5 s` per clip. I didn't want to throw away our `759K` model, so I wired up a dual-engine setup. For fast live scoring, `v2.2` integrates the **pretrained** `MelodyMachine/Deepfake-audio-detection-V2` Wav2Vec2 checkpoint (we didn't train Wav2Vec2 ourselves) with custom `16 kHz` glottal DSP and sparse `8-window` LIME (`400 ms` resolution). Right inside the browser scanner, you can switch between **`v2.2 Real-Time (Wav2Vec2 + DSP)`**, **`v1.0 Paper Model (AASIST-X 759K)`**, and **`Dual Ensemble`** whenever you want.

Every scan explains itself so you're not stuck guessing why a clip got flagged. You'll get an **8-window LIME temporal perturbation map**, a **3-band spectral impact breakdown** (`80 to 320 Hz` F0, `320 to 3,200 Hz` formants, `3.2 to 8.0 kHz` vocoder band), and a **SHA-256** signed A4 PDF proof.

## Mobile & Edge Preview (Pixel 11 Pro)

<p align="center">
 <img src="docs/assets/verivox-play-01.jpg" width="19%" alt="Live Voice Shield" />
 <img src="docs/assets/verivox-play-02.jpg" width="19%" alt="8-Window LIME Forensics" />
 <img src="docs/assets/verivox-play-03.jpg" width="19%" alt="Vocal Biometrics" />
 <img src="docs/assets/verivox-play-04.jpg" width="19%" alt="Forensic Audit History" />
 <img src="docs/assets/verivox-play-05.jpg" width="19%" alt="Developer REST API" />
</p>

## Dual-Engine Verification Pipeline

```mermaid
flowchart LR
 A["16 kHz Mono PCM Stream"] --> B["Engine Selector (wav2vec2 | aasist | ensemble)"]
 B --> C["v1.0 Trained AASIST-X (759K, ASP + MFM)"]
 B --> D["v2.2 Pretrained Wav2Vec2 + 16 kHz Glottal DSP"]
 C --> E["8-Window LIME + 3-Band Spectrum + SHA-256 PDF"]
 D --> E
```

| Module | Version & Origin | What It Measures | Why You Need It |
|:--- |:--- |:--- |:--- |
| **`AASIST-X` (`759K`)** | `v1.0` Trained from scratch (our 4-member team) | Raw `64,600`-sample waveform SincNet + MFM + ASP graph attention | Gives you `0.4974%` EER / `0.0164` min t-DCF on ASVspoof 2019 LA |
| **Wav2Vec2 + Glottal DSP** | `v2.2` Pretrained Wav2Vec2 + my solo DSP | Self-supervised embeddings + F0 jitter (`84 to 333 Hz`), crest factor, ZCR variance | Gives you fast CPU turnaround and fewer false flags on live phone mics |
| **1D LIME Attribution** | `v1.0` `50`-chunk paper / `v2.2` `8`-window sparse | Temporal waveform masking + 3 spectral frequency bands | Shows you which exact timestamps and bands triggered the verdict |
| **Multi-Surface Clients** | `v2.2` Solo full-stack build | Next.js web app, REST `/api/v1/verify`, Chrome V3, Android APK | Lets you verify live mics, tab calls, files, and API payloads |

## Open Benchmark Results (ASVspoof 2019 LA, 2021 LA, and 2019 PA)

You don't have to take our headline numbers on faith. We've committed the raw evaluation log in [`verivox-api/benchmarks/ASVspoof2019_LA_t-DCF_EER.txt`](verivox-api/benchmarks/ASVspoof2019_LA_t-DCF_EER.txt), placed our full PyTorch training scripts in [`verivox-research/`](verivox-research/), and uploaded the `3.13 MB` `best.pth` checkpoint to both [Hugging Face Models](https://huggingface.co/ahsankhizar/verivox-aasist-x) and [Kaggle Models](https://www.kaggle.com/models/ahsankhizar1/verivox-aasist-x) so you can verify everything locally.

| Evaluation Protocol | Model | Parameters | EER (%) | min t-DCF |
|:--- |:--- | ---: | ---: | ---: |
| ASVspoof 2019 LA Eval (`A07` to `A19`) | Vanilla `clovaai/aasist` (Baseline) | `297K` | `0.830%` | `0.0275` |
| **ASVspoof 2019 LA Eval (`A07` to `A19`)** | **VeriVox `AASIST-X` (ASP + 5-Layer MFM)** | **`759K`** | **`0.497%`** | **`0.0164`** |
| ASVspoof 2021 LA Eval (Zero-Shot Codec) | VeriVox `AASIST-X` (Untuned Cross-Domain) | `759K` | `15.350%` | `0.3570` |
| ASVspoof 2019 PA Eval (Zero-Shot Replay) | VeriVox `AASIST-X` (Untuned Cross-Domain) | `759K` | `15.942%` | `0.3850` |

## Unified Monorepo Layout

```text
verivox-ai/
├── verivox-research/ # v1.0 reproducible PyTorch training, SWA & ASVspoof evaluation suite
│ ├── main.py # Full training, validation, SWA & ASVspoof LA/PA/DF evaluation runner
│ ├── models/AASIST.py # Exact 759,114-parameter ASP + MFM AASIST-X paper architecture
│ ├── config/ # AASIST.conf (pre-linked to best.pth) + RawNet2 & RawGAT-ST baselines
│ └── evaluation.py # Official countermeasure EER and tandem min t-DCF computation
├── verivox-frontend/ # v2.2 Next.js 14 platform, live 16 kHz scanner & REST API sandbox
│ ├── src/app/page.tsx # Crimson Velocity Dark Bento UI & open deployment tiers
│ ├── src/components/ScannerStudio.tsx # Live mic/tab/file scanner + engine mode toggle
│ ├── src/app/research/ # Full Journal of Voice architecture & cross-domain benchmark matrix
│ ├── src/app/enterprise/ # Interactive REST /api/v1/verify playground & SDK snippets
│ ├── src/app/api/live-scan/ # Routes engineMode (wav2vec2 | aasist | ensemble) + glottal DSP
│ ├── public/ # Signed VeriVox-Native-v2.2.apk (2.39 MB) & VeriVox-Extension.zip
│ └── tests/ # Node unit & security regression tests
├── verivox-api/ # FastAPI + PyTorch Docker service (Hugging Face Space backend)
│ ├── lime_inference.py # Per-request engine_mode (wav2vec2 | aasist | ensemble) + LIME
│ ├── verivox_api.py # /predict, /analyze, and /healthz endpoints with X-API-Key guard
│ ├── models/AASIST.py # 759,114-parameter ASP + MFM runtime module
│ ├── config/ # AASIST.conf & trained best.pth (3.13 MB) checkpoint
│ ├── benchmarks/ # Verified ASVspoof2019_LA_t-DCF_EER.txt evaluation log
│ └── tests/ # FastAPI, engine override & 759K strict checkpoint unit tests
├── android-app/ # Native Android Gradle client (tech.verivox.app, 16 kHz mic)
├── chrome-extension/ # Chrome & Edge Manifest V3 toolbar voice shield
└── docs/assets/ # Product & Google Play Pixel 11 Pro screenshots
```

## REST API Quickstart (`POST /api/v1/verify` & `POST /predict`)

You can verify any `.wav`, `.mp3`, `.flac`, `.m4a`, `.webm`, or `.ogg` clip with one `multipart/form-data` request. You don't need custom framing on the client side because we resample your clip to `16,000 Hz` mono PCM automatically:

```bash
curl -X POST https://verivox.studio/api/v1/verify \
 -H "Authorization: Bearer vv_live_sandbox_demo" \
 -F "file=@recording.wav" \
 -F "captureMode=file_upload"
```

If you're calling our self-hosted FastAPI backend (`verivox-api`), you can pick your inference engine per request with `engine_mode` (`wav2vec2`, `aasist`, or `ensemble`):

```bash
curl -X POST https://ahsankhizar-assist-x-backend.hf.space/predict \
 -H "X-API-Key: your_space_api_secret" \
 -F "file=@recording.wav" \
 -F "engine_mode=aasist"
```

If you don't have an audio clip handy yet, ping our JSON preset sandbox from your terminal and you'll get a full LIME payload right back:

```bash
curl -X POST https://verivox.studio/api/v1/verify \
 -H "Content-Type: application/json" \
 -d '{"preset": "ai_clone"}'
```

```json
{
  "success": true,
  "requestId": "vv_req_mxf3huay",
  "apiVersion": "2026-11-v2.1",
  "latencyMs": 42,
  "data": {
    "verdict": "spoofed",
    "predictedLabel": "spoof",
    "confidence": 0.991,
    "spoofScore": 0.991,
    "bonafideScore": 0.009,
    "audioCategory": "AI Voice Clone / Neural TTS (Zero-Shot Profile)"
  }
}
```

## Running Locally & Reproducing Results

### 1. Reproduce Our `v1.0` Paper Evaluation (`verivox-research`)

We've already pointed `config/AASIST.conf` to `../verivox-api/config/best.pth`, so you can run our ASVspoof evaluation script right away:

```bash
cd verivox-research
pip install -r requirements.txt
python main.py --eval --config ./config/AASIST.conf
```

### 2. Frontend Platform & Node Test Suite (`verivox-frontend`)

If you'd like to run the Next.js storefront and our 27 Node regression tests locally:

```bash
cd verivox-frontend
npm ci
npm test
npm run dev
```

Create `verivox-frontend/.env.local` if you're connecting to a live `verivox-api` container. If `ASSISTX_API_KEY` isn't set, `/api/live-scan` won't crash; it'll fall back cleanly to our local 16 kHz glottal DSP scorer so you can still test the UI offline:

```env
ASSISTX_API_URL=https://ahsankhizar-assist-x-backend.hf.space/predict
ASSISTX_API_KEY=your_space_api_secret
```

### 3. FastAPI Inference Service & Python Tests (`verivox-api`)

```bash
cd verivox-api
python -m venv .venv
.venv/Scripts/pip install --index-url https://download.pytorch.org/whl/cpu torch==2.3.1
.venv/Scripts/pip install -r requirements.txt httpx
.venv/Scripts/python -m unittest discover -s tests -p "test_*.py"
.venv/Scripts/uvicorn verivox_api:app --host 0.0.0.0 --port 7860
```

### 4. Browser Shield & Native Android Client

- **Chrome / Edge Extension:** Open `chrome://extensions`, toggle **Developer mode**, click **Load unpacked**, and pick `chrome-extension/`. Once you've pinned it, you can scan tab audio without leaving the page.
- **Android APK:** Grab [`VeriVox-Native-v2.2.apk`](https://verivox.studio/VeriVox-Native-v2.2.apk) (`2.39 MB`, v1/v2 signed) for your phone, or run `./gradlew assembleRelease` inside `android-app/` if you'd rather build it yourself.

## Maintainer & Research Credits

- **Repository Maintainer & `v2.2` Full-Stack Platform:** **Ahsan Khizar** ([GitHub](https://github.com/ahsankhizar5) | [Portfolio](https://ahsankhizar.me) | [Hugging Face](https://huggingface.co/ahsankhizar) | [Kaggle](https://www.kaggle.com/ahsankhizar1))
- **`v1.0` `AASIST-X` Research Team (UET Taxila & BGSU):** Muhammad Sohaib, Ayeza Irfan, Ahsan Khizar, Basat Maqsood, Dr. Ali Javed, and Muteb Aljasem
