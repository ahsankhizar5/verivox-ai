import React from 'react';
import Link from 'next/link';
import { Navbar, Footer } from '@/components/layout';
import { Check, FlaskConical, Zap, Server } from 'lucide-react';

export default function PricingPage() {
  const deploymentModes = [
    {
      name: 'v1.0 Research Core',
      tag: 'MIT Open Source',
      price: '759K',
      period: 'params',
      description:
        'Full PyTorch training and ASVspoof evaluation scripts plus the trained 0.4974% EER AASIST-X checkpoint.',
      icon: FlaskConical,
      features: [
        'Reproducible training & SWA scripts in verivox-research/',
        'Attentive Statistics Pooling + 5-layer MFM classification head',
        '3.13 MB best.pth weights on Hugging Face & Kaggle Models',
        'Verified ASVspoof 2019 LA, 2021 LA, and 2019 PA evaluation tables',
        '1D LIME temporal perturbation explainability pipeline',
      ],
      cta: 'Explore Research & Weights',
      href: '/research',
      highlighted: false,
    },
    {
      name: 'v2.2 Live Platform',
      tag: 'Free Live Access',
      price: 'Open',
      period: 'web & edge',
      description:
        'Interactive 16 kHz scanner, Chrome Manifest V3 shield, and native Android client with live engine switching.',
      icon: Zap,
      features: [
        'Toggle live between Wav2Vec2 + DSP, AASIST-X 759K, or Dual Ensemble',
        '16 kHz live microphone, browser tab audio, and file uploads',
        '8-window LIME visual temporal attribution & 3-band spectral impact',
        'SHA-256 signed A4 PDF forensic proof export',
        'Signed Android v2.2 APK & Chrome Manifest V3 extension included',
      ],
      cta: 'Launch Live Scanner',
      href: '/#live-scanner',
      highlighted: true,
    },
    {
      name: 'Self-Hosted Docker & API',
      tag: 'Zero Egress',
      price: 'Docker',
      period: 'FastAPI',
      description:
        'Run the VeriVox FastAPI + PyTorch inference service inside your own VPC or GPU server under the MIT license.',
      icon: Server,
      features: [
        'POST /predict and /analyze with per-request engine_mode routing',
        'X-API-Key header authentication and /healthz readiness checks',
        'Deterministic em-dash-free LIME explanation fallback',
        'Pre-warmed Hugging Face cache for fast container startup',
        'Interactive /api/v1/verify REST playground and cURL snippets',
      ],
      cta: 'Open REST API Sandbox',
      href: '/enterprise',
      highlighted: false,
    },
  ];

  const faqs = [
    {
      q: 'Is VeriVox a paid commercial SaaS product?',
      a: 'No. VeriVox is an open voice anti-spoofing research system and engineering platform released under the MIT license. The web scanner, REST sandbox, Chrome extension, Android APK, and 759K PyTorch weights are openly available.',
    },
    {
      q: 'Which model did your team train from scratch vs integrate pretrained?',
      a: 'Our 4-member UET Taxila research team trained the 759,114-parameter AASIST-X model (v1.0) from scratch on ASVspoof 2019 LA. For real-device low-latency demos (v2.2), Ahsan Khizar integrated the pretrained MelodyMachine/Deepfake-audio-detection-V2 Wav2Vec2 checkpoint with custom 16 kHz glottal DSP and sparse 8-window LIME.',
    },
    {
      q: 'Can I test the 759K paper model live in the browser?',
      a: 'Yes. Select "v1.0 Paper Model (AASIST-X 759K)" in the Inference Engine bar inside the Live Voice Scanner, or send engine_mode=aasist to POST /predict on the FastAPI backend.',
    },
    {
      q: 'Which audio formats and sample rates are supported?',
      a: 'VeriVox accepts WAV, MP3, FLAC, M4A, WebM, and OGG uploads up to 15 MB and normalizes incoming streams to 16,000 Hz 16-bit mono PCM automatically.',
    },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--vvx-bg)] text-[var(--vvx-text)]">
      <Navbar />

      <main className="flex-1">
        <section className="vvx-crimson-horizon border-b border-[var(--vvx-border)] py-16 sm:py-20">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="text-xs font-mono text-[var(--vvx-coral)] mb-3">
              Open licensing and deployment options
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--vvx-text)] mb-4">
              Open Research Weights &amp; Self-Hosted Forensics
            </h1>
            <p className="text-base sm:text-lg text-[var(--vvx-muted)] max-w-2xl mx-auto leading-relaxed">
              Test both the trained v1.0 AASIST-X (759K) paper model and the v2.2 real-time Wav2Vec2 + DSP platform right in your browser, or self-host the MIT-licensed Docker stack.
            </p>
          </div>
        </section>

        <section className="py-16 sm:py-20 border-b border-[var(--vvx-border)]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {deploymentModes.map((mode) => {
                const IconComponent = mode.icon;
                return (
                  <div
                    key={mode.name}
                    className={`rounded-2xl p-7 flex flex-col justify-between ${
                      mode.highlighted
                        ? 'bg-gradient-to-b from-[#231010] to-[var(--vvx-surface)] border border-[var(--vvx-crimson)]'
                        : 'vvx-bento-card'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-mono text-xs font-semibold ${
                            mode.highlighted
                              ? 'bg-[var(--vvx-crimson)] text-white'
                              : 'bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] text-[var(--vvx-muted)]'
                          }`}
                        >
                          {mode.tag}
                        </span>
                        <IconComponent className="w-5 h-5 text-[var(--vvx-coral)]" />
                      </div>

                      <h2 className="text-2xl font-bold text-[var(--vvx-text)] mb-2">
                        {mode.name}
                      </h2>
                      <p className="text-sm text-[var(--vvx-muted)] leading-relaxed mb-6">
                        {mode.description}
                      </p>

                      <div className="mb-6 pb-6 border-b border-[var(--vvx-border)] flex items-baseline gap-2">
                        <span className="font-mono-tabular text-4xl sm:text-5xl font-bold text-[var(--vvx-text)]">
                          {mode.price}
                        </span>
                        <span className="font-mono text-sm text-[var(--vvx-muted)]">
                          {mode.period}
                        </span>
                      </div>

                      <ul className="space-y-3 mb-8">
                        {mode.features.map((feature, index) => (
                          <li key={index} className="flex items-start gap-3 text-sm">
                            <Check className="w-4 h-4 text-[var(--vvx-green)] flex-shrink-0 mt-0.5" />
                            <span className="text-zinc-200">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      href={mode.href}
                      className={`w-full inline-flex items-center justify-center py-3 rounded-full text-sm font-semibold transition-colors ${
                        mode.highlighted
                          ? 'bg-[var(--vvx-crimson)] hover:bg-[var(--vvx-crimson-hover)] text-white'
                          : 'bg-[var(--vvx-raised)] hover:bg-[#1a1b24] border border-[var(--vvx-border-strong)] text-[var(--vvx-text)]'
                      }`}
                    >
                      {mode.cta}
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-20">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10">
              <div className="text-xs font-mono text-[var(--vvx-coral)] mb-2">
                Frequently asked questions
              </div>
              <h2 className="text-3xl font-bold text-[var(--vvx-text)] tracking-tight">
                Answers on model provenance, formats, and self-hosting
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {faqs.map((item, idx) => (
                <div key={idx} className="p-6 rounded-2xl vvx-bento-card">
                  <h3 className="text-base sm:text-lg font-bold text-[var(--vvx-text)] mb-2">
                    {item.q}
                  </h3>
                  <p className="text-sm text-[var(--vvx-muted)] leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
