# VeriVox: Real-Time Voice Security & Explainable Audio Forensics

<div align="center">

[![Live Platform](https://img.shields.io/badge/Live_Platform-verivox.studio-C82814?style=for-the-badge&logo=vercel&logoColor=white)](https://verivox.studio)
[![Hugging Face Space](https://img.shields.io/badge/Inference_Engine-HF_Space-FF6B4A?style=for-the-badge&logo=huggingface&logoColor=white)](https://huggingface.co/spaces/ahsankhizar/ASSIST-X-Backend)
[![Hugging Face Weights](https://img.shields.io/badge/HF_Model-0.497%25_EER-FBBF24?style=for-the-badge&logo=huggingface&logoColor=black)](https://huggingface.co/ahsankhizar/verivox-aasist-x)
[![Kaggle Weights](https://img.shields.io/badge/Kaggle_Model-AASIST_X-20BEFF?style=for-the-badge&logo=kaggle&logoColor=white)](https://www.kaggle.com/models/ahsankhizar1/verivox-aasist-x)
[![Android APK](https://img.shields.io/badge/Android_APK-v2.2_(2.39_MB)-4ADE80?style=for-the-badge&logo=android&logoColor=black)](https://verivox.studio/VeriVox-Native-v2.2.apk)

**Detect AI voice clones, neural TTS fraud, and loudspeaker replay attacks across live calls, WebRTC streams, REST APIs, Chrome Manifest V3, and Android.**

[Launch Live Scanner](https://verivox.studio/#live-scanner) | [REST API Sandbox](https://verivox.studio/enterprise) | [Acoustic Research](https://verivox.studio/research) | [Hugging Face Weights](https://huggingface.co/ahsankhizar/verivox-aasist-x) | [Kaggle Model](https://www.kaggle.com/models/ahsankhizar1/verivox-aasist-x)

</div>

![VeriVox Crimson Velocity Web Platform](docs/assets/verivox-web-crimson-bento.png)

## Why We Built VeriVox

Most voice anti-spoofing papers stop once they hit a low error rate on a clean studio dataset. We didn't want a model that only worked in a quiet lab.

We spent a year training and tuning raw-waveform countermeasures on the ASVspoof 2019 Logical Access (`LA`) corpus, eventually reaching **0.4974% Equal Error Rate (EER)** and **0.0164 min t-DCF** with our `AASIST-X` spectro-temporal graph attention checkpoint. Then we took the system onto a busy exhibition floor at the **Punjab HEC Honhaar PINTECH Expo 2026** (where VeriVox placed 4th statewide) and put real microphones in front of live judges.

Two things became obvious right away:

1. **Latency matters when someone's waiting on a call.** Running heavy heterogeneous graph-attention pooling across multiple windows on CPU takes too long when you're blocking fraud live.
2. **Real microphones aren't studio microphones.** Smartphone AGC, WhatsApp Opus compression, and room reflections distort raw spectral cues that lab-only models rely on, so real human callers get misflagged if you don't account for vocal-tract physics.

To solve both problems without throwing away our benchmark research, we've split VeriVox into a dual-mode system. When you're handling live production traffic (`PRIMARY_ENGINE_MODE=wav2vec2`), we score 16 kHz audio with self-supervised **Wav2Vec2** representations fused with physical vocal-tract DSP (glottal F0 micro-jitter, dynamic plosive crest factor, and syllable energy variance). When you're running offline forensic audits or reproducing our research (`PRIMARY_ENGINE_MODE=aasist` or `ensemble`), you can load our open **0.4974% EER AASIST-X** weights from Hugging Face or Kaggle.

Every scan explains itself, so your team isn't stuck guessing why a call got blocked. Instead of handing you an opaque probability, we run an **8-window LIME temporal perturbation** pass (`400 ms` resolution), isolate which frequency band (`80 to 320 Hz` F0, `320 to 3,200 Hz` formants, or `3.2 to 8.0 kHz` neural vocoder band) drove our verdict, and sign the audio's **SHA-256** digest into an exportable A4 PDF proof.

## Mobile & Edge Preview (Pixel 11 Pro)

<p align="center">
 <img src="docs/assets/verivox-play-01.jpg" width="19%" alt="Live Voice Shield" />
 <img src="docs/assets/verivox-play-02.jpg" width="19%" alt="8-Window LIME Forensics" />
 <img src="docs/assets/verivox-play-03.jpg" width="19%" alt="Vocal Biometrics" />
 <img src="docs/assets/verivox-play-04.jpg" width="19%" alt="Forensic Audit History" />
 <img src="docs/assets/verivox-play-05.jpg" width="19%" alt="Developer REST API" />
</p>

## 4-Stage Verification Pipeline

```mermaid
flowchart LR
 A["16 kHz Mono PCM Stream"] --> B["Stage 1: Glottal DSP (F0 Jitter, Crest, Energy)"]
 B --> C["Stage 2: Wav2Vec2 Self-Supervised Edge Scorer"]
 C --> D["Stage 3: AASIST-X Graph Benchmark (0.497% EER)"]
 D --> E["Stage 4: 8-Window LIME + SHA-256 PDF Certificate"]
```

| Stage | Module | What It Measures | Why You Need It |
|:--- |:--- |:--- |:--- |
| `01` | **16 kHz Glottal DSP** | Autocorrelation F0 jitter (`84 to 333 Hz`), crest factor, ZCR variance | Prevents false flags on real human mic callers |
| `02` | **Wav2Vec2 Edge Engine** | Contextual speech transformer embeddings (`MelodyMachine/Deepfake-audio-detection-V2`) | Fast CPU scoring on unseen zero-shot TTS & RVC clones |
| `03` | **AASIST-X Research Core** | Raw-waveform SincNet + heterogeneous graph attention (`64,600` samples) | `0.4974% EER` / `0.0164 min t-DCF` on ASVspoof 2019 LA |
| `04` | **LIME Attribution & Proof** | `8 x 400 ms` perturbation map + `3` spectral bands + SHA-256 hash | Gives compliance and fraud desks an auditable A4 PDF |

## Open Benchmark Results (ASVspoof 2019 LA)

You don't have to take our headline metric on faith. We've committed the raw evaluation output in [`verivox-api/benchmarks/ASVspoof2019_LA_t-DCF_EER.txt`](verivox-api/benchmarks/ASVspoof2019_LA_t-DCF_EER.txt) and published the `best.pth` weights on both [Hugging Face Models](https://huggingface.co/ahsankhizar/verivox-aasist-x) and [Kaggle Models](https://www.kaggle.com/models/ahsankhizar1/verivox-aasist-x).

| Metric / Attack Cohort | Result | Notes |
|:--- | ---: |:--- |
| **Overall Countermeasure EER** | **`0.4974%`** | Full ASVspoof 2019 LA evaluation partition (`A07` to `A19`) |
| **Minimum Tandem DCF (`min t-DCF`)** | **`0.0164`** | Official ASVspoof tandem operating point |
| `A09` / `A08` / `A13` Neural TTS & VC | `0.017%` / `0.058%` / `0.058%` | Sub-0.06% EER on neural vocoder attacks |
| `A16` / `A11` / `A14` / `A19` | `0.180%` / `0.261%` / `0.326%` / `0.424%` | Strong generalization across unseen conversion pipelines |

## Unified Monorepo Layout

```text
verivox-ai/
├── verivox-frontend/ # Next.js 14 SaaS storefront, live 16 kHz Web Audio scanner & REST API
│ ├── src/app/page.tsx # Crimson Velocity Dark Bento storefront & 1-click sample scanner
│ ├── src/app/enterprise/ # Interactive REST /api/v1/verify playground & SDK snippets
│ ├── src/app/research/ # 4-stage pipeline docs & ASVspoof 2019 LA breakdown
│ ├── src/app/api/live-scan/ # Wav2Vec2 cloud fusion + local glottal DSP + 8-window LIME
│ ├── src/app/api/v1/verify/ # Public REST verification endpoint (multipart file & JSON presets)
│ ├── public/ # Signed VeriVox-Native-v2.2.apk (2.39 MB) & VeriVox-Extension.zip
│ └── tests/ # 23 Node unit & security tests (SSRF, WAV chunking, config hardening)
├── verivox-api/ # FastAPI + PyTorch Docker service (Hugging Face Space backend)
│ ├── lime_inference.py # PRIMARY_ENGINE_MODE (wav2vec2 | ensemble | aasist) + LIME explainer
│ ├── verivox_api.py # /predict, /analyze, and /healthz endpoints with X-API-Key auth
│ ├── models/AASIST.py # SincNet + spectro-temporal graph attention network
│ ├── config/ # AASIST.conf & trained best.pth checkpoint
│ ├── benchmarks/ # Verified ASVspoof2019_LA_t-DCF_EER.txt evaluation log
│ └── tests/ # FastAPI & engine mode unit tests
├── android-app/ # Native Android Gradle client (tech.verivox.app, hardware 16 kHz mic)
├── chrome-extension/ # Chrome & Edge Manifest V3 toolbar voice shield
└── docs/assets/ # Product & Google Play Pixel 11 Pro show screenshots
```

## REST API Quickstart (`POST /api/v1/verify`)

Here's how you can verify any `.wav`, `.mp3`, `.flac`, `.m4a`, `.webm`, or `.ogg` clip with a single `multipart/form-data` request. You don't need custom framing on the client side because we resample incoming clips to `16,000 Hz` mono PCM automatically:

```bash
curl -X POST https://verivox.studio/api/v1/verify \
 -H "Authorization: Bearer vv_live_sandbox_demo" \
 -F "file=@recording.wav" \
 -F "captureMode=file_upload"
```

If you don't have an audio clip handy yet, ping our JSON preset sandbox right from your terminal and you'll get a full LIME payload back:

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

## Running Locally & Verifying Tests

### 1. Frontend Storefront & Node Test Suite (`verivox-frontend`)

```bash
cd verivox-frontend
npm ci
npm test
npm run dev
```

Create `verivox-frontend/.env.local` if you're connecting to a live `verivox-api` container. If `ASSISTX_API_KEY` isn't set, `/api/live-scan` won't crash with a `500`; it'll fall back cleanly to our local 16 kHz glottal DSP scorer so you can still test the UI offline:

```env
ASSISTX_API_URL=https://ahsankhizar-assist-x-backend.hf.space/predict
ASSISTX_API_KEY=your_space_api_secret
```

### 2. FastAPI Inference Service & Python Tests (`verivox-api`)

```bash
cd verivox-api
python -m venv .venv
.venv/Scripts/pip install --index-url https://download.pytorch.org/whl/cpu torch==2.3.1
.venv/Scripts/pip install -r requirements.txt httpx
.venv/Scripts/python -m unittest discover -s tests -p "test_*.py"
.venv/Scripts/uvicorn verivox_api:app --host 0.0.0.0 --port 7860
```

### 3. Browser Shield & Native Android Client

- **Chrome / Edge Extension:** Open `chrome://extensions`, toggle **Developer mode**, click **Load unpacked**, and pick `chrome-extension/`. Once you've pinned it, you can capture tab audio without leaving the page.
- **Android APK:** Grab [`VeriVox-Native-v2.2.apk`](https://verivox.studio/VeriVox-Native-v2.2.apk) (`2.39 MB`, v1/v2 signed) for your phone, or run `./gradlew assembleRelease` inside `android-app/` if you'd rather build it yourself.

## Author

Built and maintained by **Ahsan Khizar** ([GitHub](https://github.com/ahsankhizar5) | [Portfolio](https://ahsankhizar.me) | [Hugging Face](https://huggingface.co/ahsankhizar) | [Kaggle](https://www.kaggle.com/ahsankhizar1)).
