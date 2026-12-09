'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Navbar, Footer } from '@/components/layout';
import { ScannerStudio } from '@/components/ScannerStudio';
import {
  ShieldCheck,
  Activity,
  Cpu,
  Play,
  Smartphone,
  Puzzle,
  Globe,
  Check,
} from 'lucide-react';

const THREAT_STREAM_BARS = [24, 62, 78, 54, 20, 58, 72, 92, 52, 22, 68, 28];

const ANCHOR_WAVE_BARS = [24, 38, 56, 44, 64, 78, 58, 86];

export default function HomePage() {
  const [livePingPayload, setLivePingPayload] = useState<{
    classification: string;
    confidence: number;
    jitterPct: number;
    vocoderBand: string;
    requestId?: string;
  }>({
    classification: 'AI_VOICE_CLONE',
    confidence: 96.4,
    jitterPct: 0.31,
    vocoderBand: '3.2 to 8.0 kHz HiFi-GAN lock',
  });
  const [pingLoading, setPingLoading] = useState(false);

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

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--vvx-bg)] text-[var(--vvx-text)]">
      <Navbar />

      <main className="flex-1">
        {/* Hero + 3 Bento Telemetry Cards (Purist Startup 01) */}
        <section className="vvx-crimson-horizon border-b border-[var(--vvx-border)] pt-12 pb-16 sm:pt-16 sm:pb-20">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] text-xs font-medium text-[var(--vvx-muted)] mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--vvx-coral)]" />
                <span>New Release: VeriVox v2.2 Real-Time Voice Shield</span>
              </div>

              <h1 className="text-4xl sm:text-6xl lg:text-[64px] font-extrabold tracking-[-0.035em] leading-[1.05] text-[var(--vvx-text)] mb-5 text-balance">
                The Voice Security Platform Built for{' '}
                <span className="text-[var(--vvx-coral)]">Real-Time Trust</span>
              </h1>

              <p className="text-base sm:text-lg text-[var(--vvx-muted)] max-w-2xl mx-auto leading-relaxed mb-8">
                Detect AI voice clones, neural TTS fraud, and speaker replays across live calls, KYC onboarding, and mobile apps before high-risk actions clear.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
                <a
                  href="#live-scanner"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[var(--vvx-crimson)] hover:bg-[var(--vvx-crimson-hover)] text-white font-semibold text-sm transition-colors"
                >
                  Launch Live Scanner
                </a>
                <Link
                  href="/enterprise"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[var(--vvx-surface)] hover:bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] text-[var(--vvx-text)] font-semibold text-sm transition-colors"
                >
                  Get Free API Key
                </Link>
              </div>
            </div>

            {/* 3-Column Bento Telemetry Row */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-12">
              <div className="md:col-span-3 vvx-bento-card rounded-2xl p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-[var(--vvx-muted)] mb-4">
                  <span>v1.0 AASIST-X (759K)</span>
                  <ShieldCheck className="w-4 h-4 text-[var(--vvx-coral)]" />
                </div>
                <div className="font-mono-tabular text-3xl sm:text-4xl font-bold text-[var(--vvx-text)] mb-2">
                  0.497%
                </div>
                <div className="font-mono text-xs text-[var(--vvx-green)]">
                  40.1% lower EER vs vanilla AASIST
                </div>
              </div>

              <div className="md:col-span-3 vvx-bento-card rounded-2xl p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-[var(--vvx-muted)] mb-4">
                  <span>v2.2 Real-Time Edge</span>
                  <Activity className="w-4 h-4 text-[var(--vvx-coral)]" />
                </div>
                <div className="font-mono-tabular text-3xl sm:text-4xl font-bold text-[var(--vvx-text)] mb-2">
                  &lt; 800 ms
                </div>
                <div className="font-mono text-xs text-[var(--vvx-coral)]">
                  Pretrained Wav2Vec2 + 16 kHz DSP
                </div>
              </div>

              <div className="md:col-span-6 vvx-bento-card rounded-2xl p-6 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <div className="text-xs text-[var(--vvx-muted)] mb-1">
                      Live Threat Stream: SIP Call #4092
                    </div>
                    <div className="text-sm sm:text-base font-bold text-[var(--vvx-text)]">
                      ElevenLabs Clone Blocked (96.4% Spoof Risk)
                    </div>
                  </div>
                  <span className="font-mono text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[var(--vvx-crimson-soft)] border border-[var(--vvx-crimson)]/50 text-[var(--vvx-coral)]">
                    BLOCKED
                  </span>
                </div>

                <div className="h-12 flex items-stretch justify-between gap-1.5 pt-1">
                  {THREAT_STREAM_BARS.map((val, idx) => (
                    <div
                      key={idx}
                      style={{ transform: `scaleY(${val / 100})` }}
                      className={`flex-1 rounded-sm origin-bottom ${
                        val >= 50 ? 'bg-[var(--vvx-coral)]' : 'bg-[#22232D]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Embedded Live Interactive Scanner Studio */}
            <div id="live-scanner" className="scroll-mt-24">
              <ScannerStudio mode="landing" themeVariant="crimson" />
            </div>
          </div>
        </section>

        {/* Real-Time Pipelines & REST SDK Section */}
        <section className="py-20 border-b border-[var(--vvx-border)] bg-[var(--vvx-bg)]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-5">
                <div className="text-xs font-mono text-[var(--vvx-coral)]">
                  Real-time pipelines and REST SDK
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--vvx-text)] leading-[1.12]">
                  Everything you need to turn raw audio into{' '}
                  <span className="text-[var(--vvx-coral)]">verified trust</span>
                </h2>
                <p className="text-sm sm:text-base text-[var(--vvx-muted)] leading-relaxed">
                  Connect live microphone streams, contact center trunks, or multipart file uploads. VeriVox returns 3-class verdicts, glottal biometrics, and LIME attribution in one JSON payload.
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <Link
                    href="/enterprise"
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[var(--vvx-crimson)] hover:bg-[var(--vvx-crimson-hover)] text-white text-sm font-semibold transition-colors"
                  >
                    Explore API Reference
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
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[var(--vvx-surface)] hover:bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] text-xs font-semibold text-[var(--vvx-text)] transition-colors"
                  >
                    <Play className="w-3 h-3 text-[var(--vvx-coral)] fill-current" />
                    <span>{pingLoading ? 'Querying /api/v1/verify...' : 'Toggle Live API Payload'}</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 vvx-bento-card rounded-2xl p-5 sm:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
                  <div className="sm:col-span-5 space-y-2.5">
                    <div className="text-xs font-semibold text-[var(--vvx-text)] mb-3">
                      Active Guard Streams
                    </div>
                    {[
                      { name: 'KYC Voice Onboarding', alert: false },
                      { name: 'WhatsApp Audio Note', alert: true },
                      { name: 'Android Hardware PCM', alert: false },
                      { name: 'Chrome Extension Shield', alert: false },
                    ].map((stream) => (
                      <div
                        key={stream.name}
                        className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between ${
                          stream.alert
                            ? 'bg-[var(--vvx-crimson-soft)] border-[var(--vvx-crimson)]/50 text-white'
                            : 'bg-[var(--vvx-raised)] border-[var(--vvx-border-strong)] text-[var(--vvx-muted)]'
                        }`}
                      >
                        <span>{stream.name}</span>
                        <span
                          className={`w-2 h-2 rounded-full ${
                            stream.alert ? 'bg-[var(--vvx-coral)]' : 'bg-[var(--vvx-green)]'
                          }`}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="sm:col-span-7 space-y-3">
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="p-3 rounded-xl bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)]">
                        <div className="text-[11px] text-[var(--vvx-muted)]">Sample Rate</div>
                        <div className="font-mono text-sm font-bold text-[var(--vvx-text)] mt-0.5">
                          16 kHz
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)]">
                        <div className="text-[11px] text-[var(--vvx-muted)]">XAI Windows</div>
                        <div className="font-mono text-sm font-bold text-[var(--vvx-coral)] mt-0.5">
                          8 x 400 ms
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)]">
                        <div className="text-[11px] text-[var(--vvx-muted)]">Proof Format</div>
                        <div className="font-mono text-sm font-bold text-[var(--vvx-green)] mt-0.5">
                          SHA-256
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-[var(--vvx-bg)] border border-[var(--vvx-border-strong)] font-mono text-xs space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-[var(--vvx-muted)] pb-2 border-b border-[var(--vvx-border)]">
                        <span>POST /api/v1/verify</span>
                        <span className="text-[var(--vvx-green)] font-semibold">200 OK</span>
                      </div>
                      <pre className="text-[11px] sm:text-xs text-zinc-200 overflow-x-auto leading-relaxed">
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
            </div>
          </div>
        </section>

        {/* Solid Crimson Anchor Bento Grid (#channels) */}
        <section id="channels" className="py-20 border-b border-[var(--vvx-border)] bg-[var(--vvx-bg)] scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <div className="text-xs font-mono text-[var(--vvx-coral)] mb-2">
                Built for security teams
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--vvx-text)]">
                Defense that <span className="text-[var(--vvx-coral)]">scales</span> across every channel
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Left Solid Crimson Anchor Card */}
              <div className="lg:col-span-6 rounded-2xl bg-[var(--vvx-crimson)] p-7 sm:p-9 text-white flex flex-col justify-between min-h-[340px]">
                <div className="space-y-4">
                  <div className="w-10 h-10 rounded-xl bg-black/25 flex items-center justify-center">
                    <Cpu className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    Engineered for Real-Device Microphones
                  </h3>
                  <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-lg">
                    Pairs a pretrained Wav2Vec2 audio transformer with custom 16 kHz glottal jitter, crest factor dynamics, and room-reverb replay checks while letting reviewers toggle straight to our trained 759K AASIST-X paper weights.
                  </p>
                </div>

                <div className="h-24 flex items-stretch justify-between gap-2.5 pt-8">
                  {ANCHOR_WAVE_BARS.map((h, i) => (
                    <div
                      key={i}
                      style={{ transform: `scaleY(${h / 100})` }}
                      className={`flex-1 rounded-md origin-bottom ${
                        i < 4 ? 'bg-black/45' : 'bg-[#0E0F13]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Right Stacked Dark Bento Cards */}
              <div className="lg:col-span-6 flex flex-col gap-5">
                <div className="flex-1 vvx-bento-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="text-xs font-mono text-[var(--vvx-coral)]">
                      Explainable forensics
                    </div>
                    <h3 className="text-xl font-bold text-[var(--vvx-text)]">
                      8-Window LIME Attribution
                    </h3>
                    <p className="text-sm text-[var(--vvx-muted)] leading-relaxed">
                      Pinpoints exact 400 ms synthetic frames and vocoder phase artifacts across 80 Hz to 8 kHz so fraud analysts can audit every block decision.
                    </p>
                  </div>
                  <div className="mt-5 px-4 py-2.5 rounded-xl bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] flex items-center justify-between font-mono text-xs">
                    <span className="text-[var(--vvx-text)]">3.2 to 8.0 kHz Vocoder Band</span>
                    <span className="text-[var(--vvx-coral)] font-semibold">96% Impact</span>
                  </div>
                </div>

                <div className="flex-1 vvx-bento-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="text-xs font-mono text-[var(--vvx-green)]">
                      Compliance ready
                    </div>
                    <h3 className="text-xl font-bold text-[var(--vvx-text)]">
                      SHA-256 Signed A4 PDF Proofs
                    </h3>
                    <p className="text-sm text-[var(--vvx-muted)] leading-relaxed">
                      Instant tamper-evident audit certificates across Web Studio, REST API, Native Android, and Chrome Manifest V3.
                    </p>
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <a
                      href="#live-scanner"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--vvx-raised)] hover:bg-[#191a22] border border-[var(--vvx-border-strong)] font-mono text-xs text-[var(--vvx-text)] transition-colors"
                    >
                      <Globe className="w-3.5 h-3.5 text-[var(--vvx-coral)]" />
                      <span>Web App</span>
                    </a>
                    <a
                      href="/VeriVox-Native-v2.2.apk"
                      download="VeriVox-Native-v2.2.apk"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--vvx-raised)] hover:bg-[#191a22] border border-[var(--vvx-border-strong)] font-mono text-xs text-[var(--vvx-text)] transition-colors"
                    >
                      <Smartphone className="w-3.5 h-3.5 text-[var(--vvx-coral)]" />
                      <span>Android v2.2</span>
                    </a>
                    <Link
                      href="/extension"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--vvx-raised)] hover:bg-[#191a22] border border-[var(--vvx-border-strong)] font-mono text-xs text-[var(--vvx-text)] transition-colors"
                    >
                      <Puzzle className="w-3.5 h-3.5 text-[var(--vvx-green)]" />
                      <span>Chrome V3</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Open Access & Deployment Modes (#deployments) */}
        <section id="deployments" className="py-20 bg-[var(--vvx-bg)] scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <div className="text-xs font-mono text-[var(--vvx-coral)] mb-2">
                Open research and self-hosted deployments
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--vvx-text)]">
                Reproduce the paper or run it live
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
              {/* v1.0 Research Core */}
              <div className="vvx-bento-card rounded-2xl p-7 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="text-base font-bold text-[var(--vvx-text)]">
                    v1.0 Research Core
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-tabular text-4xl font-bold text-[var(--vvx-text)]">
                      759K
                    </span>
                    <span className="text-xs font-mono text-[var(--vvx-muted)]">params (MIT)</span>
                  </div>
                  <p className="text-sm text-[var(--vvx-muted)] leading-relaxed">
                    Full PyTorch training and ASVspoof evaluation pipeline with Attentive Statistics Pooling and 5-layer MFM classification.
                  </p>
                  <ul className="space-y-2 pt-2 text-xs text-[var(--vvx-muted)]">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--vvx-green)]" />
                      <span>0.4974% EER / 0.0164 min t-DCF (ASVspoof 2019 LA)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--vvx-green)]" />
                      <span>3.13 MB best.pth on Hugging Face &amp; Kaggle</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--vvx-green)]" />
                      <span>Reproducible SWA training scripts in verivox-research/</span>
                    </li>
                  </ul>
                </div>

                <Link
                  href="/research"
                  className="mt-7 w-full inline-flex items-center justify-center py-3 rounded-full bg-[var(--vvx-raised)] hover:bg-[#1a1b24] border border-[var(--vvx-border-strong)] text-xs font-semibold text-[var(--vvx-text)] transition-colors"
                >
                  Read Paper Architecture
                </Link>
              </div>

              {/* v2.2 Live Forensic Platform (Highlighted Crimson Card) */}
              <div className="rounded-2xl p-7 bg-gradient-to-b from-[#231010] to-[var(--vvx-surface)] border border-[var(--vvx-crimson)] flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-bold text-[var(--vvx-text)]">
                      v2.2 Live Platform
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[var(--vvx-crimson)] text-white font-mono text-[10px] font-semibold">
                      Live Now
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-tabular text-4xl font-bold text-[var(--vvx-text)]">
                      Open
                    </span>
                    <span className="text-xs font-mono text-[var(--vvx-muted)]">web + edge</span>
                  </div>
                  <p className="text-sm text-[var(--vvx-muted)] leading-relaxed">
                    Real-time browser scanner, Chrome Manifest V3 shield, and native Android APK with live engine switching.
                  </p>
                  <ul className="space-y-2 pt-2 text-xs text-zinc-300">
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

                <a
                  href="#live-scanner"
                  className="mt-7 w-full inline-flex items-center justify-center py-3 rounded-full bg-[var(--vvx-crimson)] hover:bg-[var(--vvx-crimson-hover)] text-white text-xs font-semibold transition-colors"
                >
                  Launch Live Scanner
                </a>
              </div>

              {/* Self-Hosted Docker & REST API */}
              <div className="vvx-bento-card rounded-2xl p-7 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="text-base font-bold text-[var(--vvx-text)]">
                    Self-Hosted Docker &amp; API
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-tabular text-4xl font-bold text-[var(--vvx-text)]">
                      Docker
                    </span>
                    <span className="text-xs font-mono text-[var(--vvx-muted)]">FastAPI</span>
                  </div>
                  <p className="text-sm text-[var(--vvx-muted)] leading-relaxed">
                    Deploy the FastAPI + PyTorch container inside your own VPC or GPU server with zero external audio egress.
                  </p>
                  <ul className="space-y-2 pt-2 text-xs text-[var(--vvx-muted)]">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--vvx-green)]" />
                      <span>POST /predict &amp; /analyze with per-request engine_mode</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--vvx-green)]" />
                      <span>X-API-Key header guard and deterministic LIME reports</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--vvx-green)]" />
                      <span>Interactive REST /api/v1/verify playground included</span>
                    </li>
                  </ul>
                </div>

                <Link
                  href="/enterprise"
                  className="mt-7 w-full inline-flex items-center justify-center py-3 rounded-full bg-[var(--vvx-raised)] hover:bg-[#1a1b24] border border-[var(--vvx-border-strong)] text-xs font-semibold text-[var(--vvx-text)] transition-colors"
                >
                  Open API Playground
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
