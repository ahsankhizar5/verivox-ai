'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Navbar, Footer } from '@/components/layout';
import { ScannerStudio } from '@/components/ScannerStudio';
import {
  AcousticOscilloscopeCanvas,
  type SignalProfile,
} from '@/components/kinetic/AcousticOscilloscopeCanvas';
import { ScrollPipelineSection } from '@/components/kinetic/ScrollPipelineSection';
import { SpotlightCard } from '@/components/kinetic/SpotlightCard';
import {
  Play,
  Check,
  Terminal,
  ExternalLink,
  Smartphone,
  Puzzle,
  Copy,
} from 'lucide-react';

const HERO_PROFILES: Record<
  SignalProfile,
  {
    label: string;
    verdict: string;
    confidence: string;
    peakWindow: string;
    bars: number[];
    isSpoof: boolean;
  }
> = {
  ai_clone: {
    label: 'AI Voice Clone',
    verdict: 'AI_VOICE_CLONE',
    confidence: '0.9916',
    peakWindow: '0.8s to 1.6s (3.2-8 kHz)',
    bars: [28, 54, 88, 96, 62, 36, 74, 40],
    isSpoof: true,
  },
  human_live: {
    label: 'Human Speech',
    verdict: 'BONA_FIDE_HUMAN',
    confidence: '0.9640',
    peakWindow: '0.0s to 3.2s (80-320 Hz F0)',
    bars: [20, 26, 18, 24, 16, 22, 19, 21],
    isSpoof: false,
  },
  speaker_replay: {
    label: 'Speaker Replay',
    verdict: 'REPLAY_SPOOF',
    confidence: '0.8920',
    peakWindow: '1.2s to 2.0s (Room Reverb)',
    bars: [34, 62, 76, 84, 70, 56, 68, 44],
    isSpoof: true,
  },
};

const SDK_SNIPPETS = {
  curl: `curl -X POST https://verivox.studio/api/v1/verify \\
  -H "Authorization: Bearer vv_live_sandbox_demo" \\
  -F "file=@recording.wav" \\
  -F "captureMode=file_upload"`,
  python: `import requests

res = requests.post(
    "https://ahsankhizar-assist-x-backend.hf.space/predict",
    headers={"X-API-Key": "your_space_api_secret"},
    files={"file": open("recording.wav", "rb")},
    data={"engine_mode": "aasist"},
)
print(res.json())`,
  typescript: `const form = new FormData();
form.append('file', wavFile);
form.append('engineMode', 'wav2vec2');

const res = await fetch('/api/live-scan', {
  method: 'POST',
  body: form,
});
const { data } = await res.json();`,
} as const;

export default function HomePage() {
  const [heroProfile, setHeroProfile] = useState<SignalProfile>('ai_clone');
  const [heroEngine, setHeroEngine] = useState<'wav2vec2' | 'aasist' | 'ensemble'>('wav2vec2');
  const [sdkTab, setSdkTab] = useState<keyof typeof SDK_SNIPPETS>('curl');
  const [copiedSdk, setCopiedSdk] = useState(false);

  const [livePingPayload, setLivePingPayload] = useState<{
    classification: string;
    confidence: number;
    jitterPct: number;
    vocoderBand: string;
    requestId?: string;
  }>({
    classification: 'AI_VOICE_CLONE',
    confidence: 99.1,
    jitterPct: 0.31,
    vocoderBand: '3.2 to 8.0 kHz HiFi-GAN lock',
  });
  const [pingLoading, setPingLoading] = useState(false);

  const activeHero = HERO_PROFILES[heroProfile];

  const handlePingVerifyApi = async (preset: 'ai_clone' | 'human_mic') => {
    setPingLoading(true);
    try {
      const res = await fetch('/api/v1/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preset }),
      });
      const json = await res.json();
      if (res.ok && json?.data) {
        setLivePingPayload({
          classification:
            json.data.verdict === 'spoofed' ? 'AI_VOICE_CLONE' : 'BONA_FIDE_HUMAN',
          confidence: Number((json.data.confidence * 100).toFixed(1)),
          jitterPct: Number(
            ((json.data.metrics?.pitchJitterEstimate ?? 0.0031) * 100).toFixed(2)
          ),
          vocoderBand:
            json.data.verdict === 'spoofed'
              ? '3.2 to 8.0 kHz vocoder phase lock'
              : '80 to 320 Hz natural glottal F0',
          requestId: json.requestId,
        });
      }
    } catch {
      // Keep default sample visible if offline
    } finally {
      setPingLoading(false);
    }
  };

  const handleCopySnippet = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(SDK_SNIPPETS[sdkTab]).catch(() => {});
      setCopiedSdk(true);
      setTimeout(() => setCopiedSdk(false), 1800);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--vvx-bg)] text-[var(--vvx-text)]">
      <Navbar />

      <main className="flex-1">
        {/* Concept 1: Resend Editorial Noir Split Hero + Live Acoustic Stage */}
        <section className="vvx-crimson-horizon border-b border-[var(--vvx-border)] pt-14 pb-20 sm:pt-20 sm:pb-24">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
              {/* Left Editorial Serif Column */}
              <motion.div
                initial={{ opacity: 0.96, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6 space-y-6"
              >
                <h1 className="font-editorial text-6xl sm:text-7xl lg:text-[86px] leading-[0.95] text-white text-balance">
                  Verify every voice in real time.
                </h1>

                <p className="text-base sm:text-lg text-[var(--vvx-muted)] leading-relaxed max-w-xl">
                  We paired our trained 759K-parameter 0.497% EER research model with a fast pretrained Wav2Vec2 plus 16 kHz glottal DSP engine. Switch engines live with 8-window LIME waveform proof.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <a
                    href="#live-scanner"
                    className="inline-flex items-center justify-center px-6 py-3 rounded-xl vvx-keycap text-white font-semibold text-sm"
                  >
                    Launch Live Scanner
                  </a>
                  <Link
                    href="/research"
                    className="inline-flex items-center gap-2 px-4 py-3 font-mono text-xs sm:text-sm text-[var(--vvx-muted)] hover:text-white transition-colors"
                  >
                    <span>Read Paper &amp; Weights (0.497% EER)</span>
                  </Link>
                </div>

                {/* Verified Proof Telemetry Strip */}
                <div className="grid grid-cols-3 gap-4 sm:gap-6 pt-7 border-t border-[var(--vvx-border)] max-w-lg">
                  <div>
                    <div className="font-mono-tabular text-xl sm:text-3xl font-semibold text-white whitespace-nowrap">
                      0.497%
                    </div>
                    <div className="text-[11px] sm:text-xs text-[var(--vvx-subtle)] mt-1">
                      ASVspoof 19 LA EER
                    </div>
                  </div>
                  <div>
                    <div className="font-mono-tabular text-xl sm:text-3xl font-semibold text-white whitespace-nowrap">
                      759K
                    </div>
                    <div className="text-[11px] sm:text-xs text-[var(--vvx-subtle)] mt-1">
                      ASP + MFM Params
                    </div>
                  </div>
                  <div>
                    <div className="font-mono-tabular text-xl sm:text-3xl font-semibold text-[var(--vvx-green)] whitespace-nowrap">
                      &lt; 800 ms
                    </div>
                    <div className="text-[11px] sm:text-xs text-[var(--vvx-subtle)] mt-1">
                      Live Edge Verdict
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Right Interactive Hero Forensic Stage (Live Oscilloscope + LIME + JSON) */}
              <motion.div
                initial={{ opacity: 0.96, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6"
              >
                <div className="rounded-2xl vvx-bento-card p-5 sm:p-6 space-y-5 shadow-[0_28px_80px_rgba(0,0,0,0.85)]">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--vvx-border)]">
                    <span className="font-mono text-xs text-[var(--vvx-ice)]">
                      POST /api/live-scan
                    </span>
                    <span className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-[var(--vvx-green-soft)] text-[var(--vvx-green)]">
                      200 OK · cloud_ensemble
                    </span>
                  </div>

                  {/* Interactive Engine Mode Switcher (Spring layoutId) */}
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'wav2vec2', shortLabel: 'v2.2 Edge', label: 'v2.2 Real-Time' },
                        { id: 'aasist', shortLabel: 'v1.0 759K', label: 'v1.0 AASIST-X 759K' },
                        { id: 'ensemble', shortLabel: 'Ensemble', label: 'Dual Ensemble' },
                      ] as const
                    ).map((eng) => {
                      const active = heroEngine === eng.id;
                      return (
                        <button
                          key={eng.id}
                          type="button"
                          onClick={() => setHeroEngine(eng.id)}
                          className={`relative py-2 px-1.5 sm:px-2 rounded-lg font-mono text-[11px] text-center whitespace-nowrap border transition-colors vvx-press ${
                            active
                              ? 'border-[var(--vvx-coral)]/70 text-white'
                              : 'bg-[var(--vvx-raised)] border-[var(--vvx-border)] text-[var(--vvx-subtle)] hover:text-white'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="hero-engine-pill"
                              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                              className="absolute inset-0 rounded-lg bg-[var(--vvx-keycap)]"
                            />
                          )}
                          <span className="relative z-10 sm:hidden">{eng.shortLabel}</span>
                          <span className="relative z-10 hidden sm:inline">{eng.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Live 60fps Acoustic Oscilloscope Canvas + Profile Toggle */}
                  <div className="rounded-xl bg-[#050608] border border-[var(--vvx-border)] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-[var(--vvx-subtle)]">
                        16 kHz Signal Oscilloscope
                      </span>
                      <div className="flex items-center gap-1">
                        {(['ai_clone', 'human_live', 'speaker_replay'] as const).map((prof) => (
                          <button
                            key={prof}
                            type="button"
                            onClick={() => setHeroProfile(prof)}
                            className={`px-2 py-0.5 rounded font-mono text-[10px] border transition-colors vvx-press ${
                              heroProfile === prof
                                ? 'bg-[var(--vvx-keycap)] border-white/25 text-white'
                                : 'border-transparent text-[var(--vvx-subtle)] hover:text-white'
                            }`}
                          >
                            {HERO_PROFILES[prof].label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="h-20 w-full">
                      <AcousticOscilloscopeCanvas profile={heroProfile} />
                    </div>

                    {/* 8-Window LIME Preview Bars */}
                    <div className="h-14 flex items-stretch gap-1.5 pt-1">
                      {activeHero.bars.map((val, idx) => (
                        <div key={idx} className="flex-1 flex flex-col justify-end h-full">
                          <motion.div
                            initial={false}
                            animate={{ scaleY: val / 100 }}
                            transition={{
                              type: 'spring',
                              stiffness: 340,
                              damping: 26,
                              delay: idx * 0.02,
                            }}
                            className={`w-full h-full rounded-sm origin-bottom ${
                              activeHero.isSpoof
                                ? val >= 60
                                  ? 'bg-[var(--vvx-coral)]'
                                  : 'bg-[#23252E]'
                                : 'bg-[var(--vvx-green)]/80'
                            }`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Live JSON Forensic Output */}
                  <pre className="p-4 rounded-xl bg-[#050608] border border-[var(--vvx-border)] font-mono text-xs leading-relaxed text-zinc-300 overflow-x-auto">
{`{
  "verdict": "${activeHero.verdict}",
  "engine": "${heroEngine}",
  "confidence": ${activeHero.confidence},
  "limePeakWindow": "${activeHero.peakWindow}",
  "sha256Proof": "8f4c...d92a"
}`}
                  </pre>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Interactive Dual-Engine Scanner Studio (#live-scanner) */}
        <section
          id="live-scanner"
          className="py-20 border-b border-[var(--vvx-border)] bg-[var(--vvx-bg)] scroll-mt-16"
        >
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <p className="font-mono text-xs text-[var(--vvx-coral)] mb-2">
                  Live browser verification studio
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl text-white leading-[1.06]">
                  Test both engines against your own voice.
                </h2>
              </div>
              <p className="text-sm text-[var(--vvx-muted)] max-w-md">
                Record from your microphone, share browser tab audio, upload a clip, or run our built-in synthetic and human presets right away.
              </p>
            </div>

            <ScannerStudio mode="landing" themeVariant="crimson" />
          </div>
        </section>

        {/* Layer 2: Scroll-Linked 4-Stage Forensic Pipeline (#pipeline) */}
        <ScrollPipelineSection />

        {/* Live REST API & Multi-SDK Section */}
        <section className="py-24 border-b border-[var(--vvx-border)] bg-[var(--vvx-bg)]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-5">
                <p className="font-mono text-xs text-[var(--vvx-coral)]">
                  Developer-first REST API &amp; SDKs
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl text-white leading-[1.05]">
                  Integrate voice verification in one request.
                </h2>
                <p className="text-sm sm:text-base text-[var(--vvx-muted)] leading-relaxed">
                  Send any WAV, MP3, FLAC, M4A, WebM, or OGG clip. We normalize audio to 16 kHz mono PCM, route your chosen engine, and return structured LIME attribution JSON.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Link
                    href="/enterprise"
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl vvx-keycap text-white text-sm font-medium"
                  >
                    Open API Playground
                  </Link>
                  <button
                    type="button"
                    disabled={pingLoading}
                    onClick={() =>
                      handlePingVerifyApi(
                        livePingPayload.classification === 'AI_VOICE_CLONE'
                          ? 'human_mic'
                          : 'ai_clone'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--vvx-surface)] hover:bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] text-xs font-semibold text-white vvx-press"
                  >
                    <Play className="w-3 h-3 text-[var(--vvx-coral)] fill-current" />
                    <span>{pingLoading ? 'Querying /api/v1/verify...' : 'Ping Live API'}</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div className="vvx-bento-card rounded-2xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-[var(--vvx-border)] flex items-center justify-between gap-3 bg-[#050608]">
                    <div className="flex items-center gap-1.5">
                      {(['curl', 'python', 'typescript'] as const).map((lang) => {
                        const active = sdkTab === lang;
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => setSdkTab(lang)}
                            className={`relative px-3 py-1 rounded-md font-mono text-xs transition-colors ${
                              active ? 'text-white' : 'text-[var(--vvx-subtle)] hover:text-white'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="sdk-lang-pill"
                                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                                className="absolute inset-0 rounded-md bg-[var(--vvx-keycap)] border border-white/15"
                              />
                            )}
                            <span className="relative z-10">{lang}</span>
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={handleCopySnippet}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono text-[var(--vvx-muted)] hover:text-white transition-colors"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedSdk ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="p-5 font-mono text-xs text-zinc-200 overflow-x-auto leading-relaxed">
                    {SDK_SNIPPETS[sdkTab]}
                  </pre>
                </div>

                <div className="vvx-bento-card rounded-2xl p-4 sm:p-5 font-mono text-xs">
                  <div className="flex items-center justify-between text-[11px] text-[var(--vvx-muted)] pb-2.5 mb-2.5 border-b border-[var(--vvx-border)]">
                    <span className="inline-flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-[var(--vvx-ice)]" />
                      <span>POST /api/v1/verify response</span>
                    </span>
                    <span className="text-[var(--vvx-green)] font-semibold">200 OK</span>
                  </div>
                  <pre className="text-zinc-200 overflow-x-auto leading-relaxed">
{`{
  "classification": "${livePingPayload.classification}",
  "confidence": ${livePingPayload.confidence},
  "jitterPct": ${livePingPayload.jitterPct},
  "vocoderBand": "${livePingPayload.vocoderBand}"
}`}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Open Research & Self-Hosted Deployments (#deployments) */}
        <section id="deployments" className="py-24 bg-[var(--vvx-bg)] scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <p className="font-mono text-xs text-[var(--vvx-coral)] mb-3">
                Open MIT weights and self-hosted deployments
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-white leading-[1.05] mb-3">
                Reproduce the paper or run it live.
              </h2>
              <p className="text-sm sm:text-base text-[var(--vvx-muted)]">
                Every model checkpoint, training script, browser shield, and Android binary is openly verifiable under MIT.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
              <SpotlightCard className="p-7">
                <div className="space-y-4">
                  <div className="text-base font-semibold text-white">v1.0 Research Core</div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-tabular text-4xl font-semibold text-white">
                      759K
                    </span>
                    <span className="text-xs font-mono text-[var(--vvx-muted)]">params (MIT)</span>
                  </div>
                  <p className="text-sm text-[var(--vvx-muted)] leading-relaxed">
                    Full PyTorch training and ASVspoof evaluation scripts with Attentive Statistics Pooling and 5-layer MFM classification.
                  </p>
                  <ul className="space-y-2.5 pt-2 text-xs text-[var(--vvx-muted)]">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--vvx-green)]" />
                      <span>0.4974% EER / 0.0164 min t-DCF (ASVspoof 19 LA)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--vvx-green)]" />
                      <span>3.13 MB best.pth on Hugging Face &amp; Kaggle</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--vvx-green)]" />
                      <span>Reproducible SWA scripts in verivox-research/</span>
                    </li>
                  </ul>
                </div>

                <Link
                  href="/research"
                  className="mt-7 w-full inline-flex items-center justify-center gap-1.5 py-3 rounded-xl bg-[var(--vvx-raised)] hover:bg-[var(--vvx-keycap)] border border-[var(--vvx-border-strong)] text-xs font-semibold text-white vvx-press"
                >
                  <span>Read Paper Architecture</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </SpotlightCard>

              <SpotlightCard highlighted className="p-7">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-semibold text-white">v2.2 Live Platform</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[var(--vvx-crimson-soft)] border border-[var(--vvx-coral)]/50 text-[var(--vvx-coral)] font-mono text-[10px] font-semibold">
                      Live Now
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-tabular text-4xl font-semibold text-white">
                      Open
                    </span>
                    <span className="text-xs font-mono text-[var(--vvx-muted)]">web + edge</span>
                  </div>
                  <p className="text-sm text-[var(--vvx-muted)] leading-relaxed">
                    Browser voice scanner, Chrome Manifest V3 shield, and native Android client with live dual-engine switching.
                  </p>
                  <ul className="space-y-2.5 pt-2 text-xs text-zinc-200">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--vvx-coral)]" />
                      <span>Toggle Wav2Vec2 + DSP, AASIST-X 759K, or Ensemble</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--vvx-coral)]" />
                      <span>8-window LIME attribution &amp; SHA-256 PDF export</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--vvx-coral)]" />
                      <span>Signed Android v2.2 APK &amp; Chrome V3 toolbar shield</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-7 space-y-2.5">
                  <a
                    href="#live-scanner"
                    className="w-full inline-flex items-center justify-center py-3 rounded-xl vvx-keycap text-white text-xs font-semibold"
                  >
                    Launch Live Scanner
                  </a>
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href="/VeriVox-Native-v2.2.apk"
                      download="VeriVox-Native-v2.2.apk"
                      className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[var(--vvx-raised)] border border-[var(--vvx-border)] text-[11px] font-mono text-[var(--vvx-muted)] hover:text-white transition-colors"
                    >
                      <Smartphone className="w-3 h-3 text-[var(--vvx-coral)]" />
                      <span>Android APK</span>
                    </a>
                    <Link
                      href="/extension"
                      className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[var(--vvx-raised)] border border-[var(--vvx-border)] text-[11px] font-mono text-[var(--vvx-muted)] hover:text-white transition-colors"
                    >
                      <Puzzle className="w-3 h-3 text-[var(--vvx-green)]" />
                      <span>Chrome V3</span>
                    </Link>
                  </div>
                </div>
              </SpotlightCard>

              <SpotlightCard className="p-7">
                <div className="space-y-4">
                  <div className="text-base font-semibold text-white">
                    Self-Hosted Docker &amp; API
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-tabular text-4xl font-semibold text-white">
                      Docker
                    </span>
                    <span className="text-xs font-mono text-[var(--vvx-muted)]">FastAPI</span>
                  </div>
                  <p className="text-sm text-[var(--vvx-muted)] leading-relaxed">
                    Run the FastAPI + PyTorch container inside your own VPC or GPU server with zero external audio egress.
                  </p>
                  <ul className="space-y-2.5 pt-2 text-xs text-[var(--vvx-muted)]">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--vvx-green)]" />
                      <span>POST /predict &amp; /analyze with per-request engine_mode</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--vvx-green)]" />
                      <span>X-API-Key guard &amp; deterministic LIME reports</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--vvx-green)]" />
                      <span>Interactive REST /api/v1/verify playground included</span>
                    </li>
                  </ul>
                </div>

                <Link
                  href="/enterprise"
                  className="mt-7 w-full inline-flex items-center justify-center py-3 rounded-xl bg-[var(--vvx-raised)] hover:bg-[var(--vvx-keycap)] border border-[var(--vvx-border-strong)] text-xs font-semibold text-white vvx-press"
                >
                  Open API Playground
                </Link>
              </SpotlightCard>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
