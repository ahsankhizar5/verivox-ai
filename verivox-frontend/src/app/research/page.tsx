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
  GitBranch,
} from 'lucide-react';

export default function ResearchPage() {
  const architectureLayers = [
    {
      step: '01',
      title: 'SincNet Front-End & MFM Residual Encoder (v1.0)',
      tag: '759K Trained Model',
      description:
        'Learnable SincConv band-pass filters process raw 64,600-sample (4.04 s) 16 kHz waveforms directly without mel-spectrogram conversion. Six 2D residual blocks apply competitive Max-Feature-Map (MFM) channel suppression (2C to C) to isolate fine spoofing artifacts.',
      metrics: ['64,600 Samples @ 16 kHz', '6 MFM Residual Blocks', '759,114 Parameters'],
    },
    {
      step: '02',
      title: 'Attentive Statistics Pooling & 5-Layer MFM Head (v1.0)',
      tag: '40.1% EER Reduction',
      description:
        'Replaces fixed max/mean readout in vanilla clovaai/aasist (297K params, 0.83% EER) with Attentive Statistics Pooling (weighted mean and standard deviation) on both spectral and temporal branches, followed by heterogeneous graph attention and a 5-layer MFM + dropout (0.3) classifier.',
      metrics: ['0.4974% EER (vs 0.83%)', '0.0164 min t-DCF', 'SWA + Cosine LR'],
    },
    {
      step: '03',
      title: '1D LIME Waveform Perturbation (v1.0 & v2.2)',
      tag: 'Explainable AI',
      description:
        'Maps 1D raw audio into a pseudo-spatial (1, 64600, 3) tensor segmented into contiguous phonetic windows (50 x 80 ms offline forensic mode in the paper; sparse 8 x 400 ms perturbation in the real-time web platform) to attribute exact anomalous timestamps.',
      metrics: ['50-Chunk Paper Mode', '8-Window Sparse Real-Time', 'SHA-256 PDF Proof'],
    },
    {
      step: '04',
      title: 'Pretrained Wav2Vec2 + 16 kHz Glottal DSP (v2.2)',
      tag: 'Real-Device Extension',
      description:
        'To address raw-waveform cross-channel latency and microphone sensitivity on live devices, v2.2 integrates the pretrained MelodyMachine/Deepfake-audio-detection-V2 Wav2Vec2 checkpoint with 16 kHz F0 micro-jitter, crest factor, and syllable energy biometrics.',
      metrics: ['Pretrained Wav2Vec2', 'Sub-800 ms CPU Scoring', 'Live Engine Toggle'],
    },
  ];

  const crossDomainComparison = [
    {
      protocol: 'ASVspoof 2019 LA Eval (A07 to A19)',
      model: 'Vanilla clovaai/aasist (Baseline)',
      params: '297K',
      eer: '0.830%',
      tdcf: '0.0275',
      highlight: false,
    },
    {
      protocol: 'ASVspoof 2019 LA Eval (A07 to A19)',
      model: 'VeriVox AASIST-X (ASP + 5-Layer MFM)',
      params: '759K',
      eer: '0.497%',
      tdcf: '0.0164',
      highlight: true,
    },
    {
      protocol: 'ASVspoof 2021 LA Eval (Zero-Shot Codec)',
      model: 'VeriVox AASIST-X (Untuned Cross-Domain)',
      params: '759K',
      eer: '15.350%',
      tdcf: '0.3570',
      highlight: false,
    },
    {
      protocol: 'ASVspoof 2019 PA Eval (Zero-Shot Replay)',
      model: 'VeriVox AASIST-X (Untuned Cross-Domain)',
      params: '759K',
      eer: '15.942%',
      tdcf: '0.3850',
      highlight: false,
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
                Journal of Voice manuscript &amp; open benchmark weights
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06] text-[var(--vvx-text)] mb-6">
                Explainable Audio Anti-Spoofing at{' '}
                <span className="text-[var(--vvx-coral)]">0.497% EER</span>
              </h1>

              <p className="text-base sm:text-lg text-[var(--vvx-muted)] leading-relaxed mb-8">
                VeriVox started as an academic research system (v1.0) trained from scratch on ASVspoof 2019 LA, cutting vanilla AASIST error rates by 40.1% through Attentive Statistics Pooling and 5-layer Max-Feature-Map classification. Version 2.2 extends the platform for live devices by pairing a pretrained Wav2Vec2 checkpoint with 16 kHz glottal DSP and sparse 8-window LIME.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/#live-scanner"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[var(--vvx-crimson)] hover:bg-[var(--vvx-crimson-hover)] text-white text-sm font-semibold transition-colors"
                >
                  Test Both Engines Live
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
                  href="https://github.com/ahsankhizar5/verivox-ai/tree/main/verivox-research"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[var(--vvx-surface)] hover:bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] text-xs sm:text-sm font-semibold text-[var(--vvx-text)] transition-colors"
                >
                  <GitBranch className="w-3.5 h-3.5 text-[var(--vvx-coral)]" />
                  <span>Training Code (verivox-research)</span>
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

        {/* Architecture Evolution */}
        <section className="py-20 border-b border-[var(--vvx-border)]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <div className="font-mono text-xs text-[var(--vvx-coral)] mb-2">
                v1.0 paper model &amp; v2.2 real-device extension
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-[var(--vvx-text)] tracking-tight mb-3">
                Architecture &amp; Attribution Pipeline
              </h2>
              <p className="text-[var(--vvx-muted)] text-base">
                Every architectural choice separates what was trained from scratch for the paper from what was integrated for low-latency live microphone defense.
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

        {/* Cross-Dataset Paper Results + Per-Attack Breakdown */}
        <section className="py-20 border-b border-[var(--vvx-border)]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div>
              <div className="font-mono text-xs text-[var(--vvx-green)] mb-2">
                Full manuscript evaluation matrix
              </div>
              <h2 className="text-3xl font-bold text-[var(--vvx-text)] tracking-tight mb-6">
                Baseline Comparison &amp; Zero-Shot Cross-Domain Generalization
              </h2>

              <div className="overflow-x-auto rounded-2xl border border-[var(--vvx-border-strong)] bg-[var(--vvx-surface)]">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[var(--vvx-border)] text-xs font-mono text-[var(--vvx-muted)]">
                      <th className="py-3.5 px-5">Evaluation Protocol</th>
                      <th className="py-3.5 px-5">Model</th>
                      <th className="py-3.5 px-5 text-right">Params</th>
                      <th className="py-3.5 px-5 text-right">EER (%)</th>
                      <th className="py-3.5 px-5 text-right">min t-DCF</th>
                    </tr>
                  </thead>
                  <tbody>
                    {crossDomainComparison.map((row, idx) => (
                      <tr
                        key={idx}
                        className={`border-b border-[var(--vvx-border)] last:border-b-0 ${
                          row.highlight ? 'bg-[var(--vvx-crimson-soft)]' : ''
                        }`}
                      >
                        <td className="py-3.5 px-5 font-medium text-[var(--vvx-text)]">
                          {row.protocol}
                        </td>
                        <td className="py-3.5 px-5 text-[var(--vvx-muted)]">{row.model}</td>
                        <td className="py-3.5 px-5 text-right font-mono text-[var(--vvx-text)]">
                          {row.params}
                        </td>
                        <td className="py-3.5 px-5 text-right font-mono font-bold text-[var(--vvx-coral)]">
                          {row.eer}
                        </td>
                        <td className="py-3.5 px-5 text-right font-mono text-[var(--vvx-green)]">
                          {row.tdcf}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5 space-y-4">
                <div className="font-mono text-xs text-[var(--vvx-green)]">
                  Per-attack ASVspoof 2019 LA results
                </div>
                <h2 className="text-3xl font-bold text-[var(--vvx-text)] tracking-tight">
                  Unseen Attack Performance (A07 to A19)
                </h2>
                <p className="text-sm sm:text-base text-[var(--vvx-muted)] leading-relaxed">
                  Trained over 100 epochs (batch size 24, Adam with cosine annealing and SWA on RTX 3090) strictly on ASVspoof 2019 LA training data, our 759K AASIST-X checkpoint reaches 0.4974% overall EER and 0.016415 min t-DCF.
                </p>
                <div className="p-5 rounded-2xl vvx-bento-card space-y-2">
                  <div className="flex items-center gap-2 text-[var(--vvx-coral)] font-mono text-xs font-semibold">
                    <BarChart3 className="w-4 h-4" />
                    <span>Why v2.2 Adds Pretrained Wav2Vec2 + DSP</span>
                  </div>
                  <p className="text-xs text-[var(--vvx-muted)] leading-relaxed">
                    As documented in our paper, raw-waveform Sinc front-ends lose accuracy under telephony codecs (15.35% EER on 2021 LA) and room replay (15.94% on 2019 PA), while 50-chunk LIME takes ~18.5 s per clip. Pairing a pretrained Wav2Vec2 backbone with 16 kHz glottal DSP and sparse 8-window LIME addresses both live-device gaps.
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

        {/* Version History & Authorship Attribution */}
        <section className="py-20">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-7 rounded-2xl bg-[var(--vvx-green-soft)] border border-[var(--vvx-green)]/30 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/30 text-[var(--vvx-green)] text-xs font-mono font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>v1.0 Research Core (4-Member Team)</span>
                </div>
                <ul className="space-y-3 text-xs sm:text-sm text-zinc-200">
                  <li>
                    <strong>Architecture &amp; Training:</strong> Custom 759K-parameter AASIST-X (ASP + MFM residual blocks + 5-layer MFM classifier) trained from scratch on ASVspoof 2019 LA.
                  </li>
                  <li>
                    <strong>Manuscript Authors:</strong> Muhammad Sohaib, Ayeza Irfan, Ahsan Khizar, Basat Maqsood, Ali Javed (UET Taxila), and Muteb Aljasem (Bowling Green State University).
                  </li>
                  <li>
                    <strong>Status:</strong> Submitted to <em>Journal of Voice</em>; full training code published in <code>verivox-research/</code>.
                  </li>
                </ul>
              </div>

              <div className="p-7 rounded-2xl bg-[var(--vvx-crimson-soft)] border border-[var(--vvx-crimson)]/40 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/30 text-[var(--vvx-coral)] text-xs font-mono font-semibold">
                  <Cpu className="w-4 h-4" />
                  <span>v2.2 Real-Time Platform (Ahsan Khizar Solo)</span>
                </div>
                <ul className="space-y-3 text-xs sm:text-sm text-zinc-200">
                  <li>
                    <strong>Pretrained Edge Integration:</strong> Integrates the pretrained <code>MelodyMachine/Deepfake-audio-detection-V2</code> Wav2Vec2 checkpoint (credited openly, not trained from scratch).
                  </li>
                  <li>
                    <strong>Solo Engineering Scope:</strong> 16 kHz glottal DSP heuristics, sparse 8-window LIME attribution, live dual-engine switcher, Next.js web app, REST API, Chrome V3 extension, and Android APK.
                  </li>
                  <li>
                    <strong>Recognition:</strong> Placed 4th statewide at the Punjab HEC Honhaar PINTECH Expo.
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
