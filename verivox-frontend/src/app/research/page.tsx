'use client';

import React from 'react';
import Link from 'next/link';
import { Navbar, Footer } from '@/components/layout';
import {
  Cpu,
  BarChart3,
  ShieldCheck,
  ExternalLink,
  Smartphone,
} from 'lucide-react';

export default function ResearchPage() {
  const architectureLayers = [
    {
      step: '01',
      title: '16 kHz Resampling & Glottal Biometrics',
      tag: 'Signal DSP',
      description:
        'Incoming audio from live WebRTC microphones, browser tab streams, or uploaded files is normalized to 16,000 Hz 16-bit mono PCM. A normalized autocorrelation pitch tracker measures F0 micro-jitter, dynamic crest factor, and syllable energy variance.',
      metrics: ['16,000 Hz Mono PCM', '84 to 333 Hz F0 Tracking', '25 ms Frame Windows'],
    },
    {
      step: '02',
      title: 'Wav2Vec2-XLSR Production Edge Engine',
      tag: 'Live Production Primary',
      description:
        'Self-supervised Wav2Vec2 acoustic representations score unseen mobile microphones, compressed WhatsApp voice notes, and zero-shot neural TTS clones in real time without overfitting to studio room acoustics.',
      metrics: ['Sub-800 ms Edge Scoring', 'Cross-Lingual Generalization', 'Zero-Shot TTS Detection'],
    },
    {
      step: '03',
      title: 'AASIST-X Spectro-Temporal Graph Attention',
      tag: '0.497% EER Research Weights',
      description:
        'Our trained spectro-temporal heterogeneous graph attention benchmark model achieves 0.4974% Equal Error Rate (EER) and 0.0164 min t-DCF on the ASVspoof 2019 Logical Access evaluation set.',
      metrics: ['0.4974% EER', '0.0164 min t-DCF', '64,600 Sample Windows'],
    },
    {
      step: '04',
      title: '8-Window LIME Temporal & Spectral Attribution',
      tag: 'Explainable AI',
      description:
        'Local Interpretable Model-Agnostic Explanations perturb contiguous 400 ms windows and three acoustic bands (80 to 320 Hz F0, 320 to 3,200 Hz Formants, 3.2 to 8.0 kHz Vocoder Band) to prove which segments drove the decision.',
      metrics: ['8 x 400 ms Perturbation', '3-Band Spectral Impact', 'SHA-256 Signed PDF'],
    },
  ];

  const attackBreakdown = [
    { code: 'A09', family: 'Vocoder TTS', eer: '0.017%' },
    { code: 'A08', family: 'Neural Waveform TTS', eer: '0.058%' },
    { code: 'A13', family: 'Neural VC + Filtering', eer: '0.058%' },
    { code: 'A16', family: 'Concatenative TTS', eer: '0.180%' },
    { code: 'A11', family: 'Griffin-Lim Neural TTS', eer: '0.261%' },
    { code: 'A14', family: 'Statistical VC + Vocoder', eer: '0.326%' },
    { code: 'A19', family: 'Spectral Filtering VC', eer: '0.424%' },
    { code: 'Overall', family: 'ASVspoof 2019 LA Eval', eer: '0.497%' },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--vvx-bg)] text-[var(--vvx-text)]">
      <Navbar />

      <main className="flex-1">
        <section className="vvx-crimson-horizon pt-14 pb-20 border-b border-[var(--vvx-border)]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <div className="text-xs font-mono text-[var(--vvx-coral)] mb-3">
                Acoustic research &amp; open benchmark weights
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06] text-[var(--vvx-text)] mb-6">
                From 0.497% EER Studio Research to{' '}
                <span className="text-[var(--vvx-coral)]">Real-Device Production</span>
              </h1>

              <p className="text-base sm:text-lg text-[var(--vvx-muted)] leading-relaxed mb-8">
                Graph-attention countermeasures trained solely on studio corpora excel on clean benchmarks (0.4974% EER on ASVspoof 2019 LA) yet add latency and channel sensitivity on mobile microphones. VeriVox publishes our trained AASIST-X research weights openly while running a fast Wav2Vec2 + 16 kHz glottal DSP fusion engine in live production.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/#live-scanner"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[var(--vvx-crimson)] hover:bg-[var(--vvx-crimson-hover)] text-white text-sm font-semibold transition-colors"
                >
                  Launch Live Scanner
                </Link>
                <a
                  href="https://huggingface.co/ahsankhizar/verivox-aasist-x"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[var(--vvx-surface)] hover:bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] text-xs sm:text-sm font-semibold text-[var(--vvx-text)] transition-colors"
                >
                  <span>Hugging Face Weights</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[var(--vvx-coral)]" />
                </a>
                <a
                  href="https://www.kaggle.com/models/ahsankhizar1/verivox-aasist-x"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[var(--vvx-surface)] hover:bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] text-xs sm:text-sm font-semibold text-[var(--vvx-text)] transition-colors"
                >
                  <span>Kaggle Model Hub</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[var(--vvx-green)]" />
                </a>
                <a
                  href="/VeriVox-Native-v2.2.apk"
                  download="VeriVox-Native-v2.2.apk"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[var(--vvx-surface)] hover:bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] text-xs sm:text-sm font-semibold text-[var(--vvx-text)] transition-colors"
                >
                  <Smartphone className="w-3.5 h-3.5 text-[var(--vvx-coral)]" />
                  <span>Android APK v2.2</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 4-Stage Pipeline */}
        <section className="py-20 border-b border-[var(--vvx-border)]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <div className="font-mono text-xs text-[var(--vvx-coral)] mb-2">
                4-stage verification pipeline
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-[var(--vvx-text)] tracking-tight mb-3">
                How VeriVox Verifies Speech in Real Time
              </h2>
              <p className="text-[var(--vvx-muted)] text-base">
                Every stream passes through physical signal biometrics, self-supervised neural scoring, and temporal perturbation explainability.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {architectureLayers.map((layer) => (
                <div
                  key={layer.step}
                  className="p-7 rounded-2xl vvx-bento-card hover:border-[var(--vvx-crimson)]/60 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-5">
                      <span className="font-mono text-xs font-semibold px-3 py-1 rounded-full bg-[var(--vvx-crimson-soft)] text-[var(--vvx-coral)] border border-[var(--vvx-crimson)]/40">
                        {layer.tag}
                      </span>
                      <span className="font-mono text-2xl font-bold text-[var(--vvx-subtle)]">
                        {layer.step}
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-bold text-[var(--vvx-text)] mb-3">
                      {layer.title}
                    </h3>
                    <p className="text-sm text-[var(--vvx-muted)] leading-relaxed mb-6">
                      {layer.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-4 border-t border-[var(--vvx-border)]">
                    {layer.metrics.map((m) => (
                      <span
                        key={m}
                        className="font-mono text-xs px-2.5 py-1 rounded-lg bg-[var(--vvx-raised)] text-[var(--vvx-green)] border border-[var(--vvx-border-strong)]"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Verified ASVspoof 2019 LA Benchmark Table */}
        <section className="py-20 border-b border-[var(--vvx-border)]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5 space-y-4">
                <div className="font-mono text-xs text-[var(--vvx-green)]">
                  Verified benchmark metrics
                </div>
                <h2 className="text-3xl font-bold text-[var(--vvx-text)] tracking-tight">
                  ASVspoof 2019 Logical Access Evaluation
                </h2>
                <p className="text-sm sm:text-base text-[var(--vvx-muted)] leading-relaxed">
                  Trained over 100 epochs (batch size 24) on raw 64,600-sample waveforms, our AASIST-X checkpoint reaches 0.4974% overall EER and 0.016415 min t-DCF across unseen spoofing attacks A07 through A19.
                </p>
                <div className="p-5 rounded-2xl vvx-bento-card space-y-2">
                  <div className="flex items-center gap-2 text-[var(--vvx-coral)] font-mono text-xs font-semibold">
                    <BarChart3 className="w-4 h-4" />
                    <span>Why Wav2Vec2 Runs Live Edge Traffic</span>
                  </div>
                  <p className="text-xs text-[var(--vvx-muted)] leading-relaxed">
                    While AASIST-X sets sub-0.5% studio error rates, self-supervised Wav2Vec2-XLSR paired with 16 kHz glottal DSP delivers faster CPU turnaround and stronger resilience to smartphone mic compression and room reverb.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {attackBreakdown.map((item) => (
                  <div
                    key={item.code}
                    className={`p-4 rounded-xl border ${
                      item.code === 'Overall'
                        ? 'bg-[var(--vvx-crimson-soft)] border-[var(--vvx-crimson)]'
                        : 'bg-[var(--vvx-surface)] border-[var(--vvx-border-strong)]'
                    }`}
                  >
                    <div className="font-mono text-xs text-[var(--vvx-muted)] mb-1">
                      {item.code}
                    </div>
                    <div className="font-mono-tabular text-2xl font-bold text-[var(--vvx-text)] mb-1">
                      {item.eer}
                    </div>
                    <div className="text-xs text-[var(--vvx-muted)]">{item.family}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Physical Biomarkers vs Neural Vocoders */}
        <section className="py-20">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-7 rounded-2xl bg-[var(--vvx-green-soft)] border border-[var(--vvx-green)]/30 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/30 text-[var(--vvx-green)] text-xs font-mono font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Bona Fide Human Speech</span>
                </div>
                <ul className="space-y-3 text-xs sm:text-sm text-zinc-200">
                  <li>
                    <strong>Pitch Micro-Jitter (1.1% to 8.5%):</strong> Natural cycle-to-cycle glottal fold variation across voiced vowels.
                  </li>
                  <li>
                    <strong>Plosive Crest Factor (&gt; 2.1x):</strong> Uncompressed dynamic bursts on /p/, /t/, and /k/ onsets.
                  </li>
                  <li>
                    <strong>Organic Formant Decay:</strong> Natural upper-band roll-off free of upsampler phase grids.
                  </li>
                </ul>
              </div>

              <div className="p-7 rounded-2xl bg-[var(--vvx-crimson-soft)] border border-[var(--vvx-crimson)]/40 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/30 text-[var(--vvx-coral)] text-xs font-mono font-semibold">
                  <Cpu className="w-4 h-4" />
                  <span>Synthetic TTS &amp; Voice Conversion</span>
                </div>
                <ul className="space-y-3 text-xs sm:text-sm text-zinc-200">
                  <li>
                    <strong>Over-Stabilized F0 (&lt; 0.9% Jitter):</strong> Neural TTS decoders over-smooth fundamental pitch periods.
                  </li>
                  <li>
                    <strong>Vocoder Phase Periodicity:</strong> HiFi-GAN and BigVGAN upsamplers leave 3.2 to 8.0 kHz spectral phase artifacts.
                  </li>
                  <li>
                    <strong>RVC Formant Discontinuities:</strong> Pitch-tracker jumps at rapid consonant-to-vowel boundaries.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
