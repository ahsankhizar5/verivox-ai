'use client';

import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import { Activity, Cpu, BarChart3, ShieldCheck } from 'lucide-react';

const STAGES = [
  {
    id: '01',
    title: '16 kHz PCM & Glottal Biometrics',
    tag: 'Signal Physics',
    summary:
      'Every microphone stream, browser tab, or uploaded recording is normalized to 16,000 Hz mono PCM. We measure vocal-cord F0 micro-jitter (84 to 333 Hz), plosive crest factor, and syllable energy variance so natural human voices are not misflagged.',
    telemetry: [
      { label: 'Sample Rate', value: '16,000 Hz Mono' },
      { label: 'Pitch Tracking', value: '84 to 333 Hz F0' },
      { label: 'Plosive Crest Floor', value: '>= 2.1x Peak/RMS' },
    ],
    bars: [34, 58, 42, 74, 62, 80, 48, 52],
    accent: '#22FF99',
    icon: Activity,
  },
  {
    id: '02',
    title: 'Dual-Engine Neural Scoring',
    tag: 'v1.0 759K + v2.2 Edge',
    summary:
      'Switch live on the same backend between our trained v1.0 AASIST-X (759,114 params, ASP + 5-layer MFM, 0.4974% EER on ASVspoof 2019 LA), our v2.2 pretrained Wav2Vec2 edge engine, or a weighted dual ensemble.',
    telemetry: [
      { label: 'v1.0 Trained Weights', value: 'AASIST-X (759K)' },
      { label: 'ASVspoof 19 LA EER', value: '0.4974% (-40.1%)' },
      { label: 'v2.2 Real-Time Edge', value: 'Pretrained Wav2Vec2' },
    ],
    bars: [22, 48, 86, 94, 68, 40, 78, 36],
    accent: '#FF6465',
    icon: Cpu,
  },
  {
    id: '03',
    title: '8-Window LIME Waveform Proof',
    tag: 'Explainable AI',
    summary:
      'You never get an unexplained score. We mask contiguous 400 ms waveform slices and score three spectral bands (80 to 320 Hz F0, 320 to 3,200 Hz formants, 3.2 to 8.0 kHz vocoder band) to prove which exact frames drove the verdict.',
    telemetry: [
      { label: 'Temporal Masking', value: '8 x 400 ms Slices' },
      { label: 'Vocoder Band Lock', value: '3.2 to 8.0 kHz' },
      { label: 'Paper Offline Mode', value: '50 x 80 ms Blocks' },
    ],
    bars: [18, 30, 92, 98, 72, 26, 84, 32],
    accent: '#FF6465',
    icon: BarChart3,
  },
  {
    id: '04',
    title: 'SHA-256 Signed A4 PDF Proof',
    tag: 'Audit Trail',
    summary:
      'Every scan hashes the exact 16 kHz audio payload locally in your browser with Web Crypto SHA-256 and exports a tamper-evident A4 PDF certificate across Web, Chrome Manifest V3, Android v2.2, and REST API.',
    telemetry: [
      { label: 'Client Hash', value: 'Web Crypto SHA-256' },
      { label: 'Export Artifact', value: 'A4 Forensic PDF' },
      { label: 'Audio Retention', value: 'Zero Disk Storage' },
    ],
    bars: [64, 72, 68, 76, 82, 74, 78, 86],
    accent: '#22FF99',
    icon: ShieldCheck,
  },
];

export const ScrollPipelineSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start center', 'end center'],
  });

  const progressScaleY = useTransform(scrollYProgress, [0, 1], [0.12, 1]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const idx = Math.min(STAGES.length - 1, Math.max(0, Math.floor(latest * STAGES.length)));
    setActiveIndex(idx);
  });

  const activeStage = STAGES[activeIndex];
  const ActiveIcon = activeStage.icon;

  return (
    <section
      id="pipeline"
      ref={containerRef}
      className="py-24 border-b border-[var(--vvx-border)] bg-[var(--vvx-bg)] scroll-mt-20"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <p className="font-mono text-xs text-[var(--vvx-coral)] mb-3">
            4-stage forensic verification pipeline
          </p>
          <h2 className="font-editorial text-4xl sm:text-5xl text-white leading-[1.05] mb-4">
            Every millisecond scored, explained, and signed.
          </h2>
          <p className="text-base text-[var(--vvx-muted)] leading-relaxed">
            Scroll through the pipeline or click any stage to inspect how VeriVox moves from raw 16 kHz microphone PCM to a verifiable SHA-256 proof.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Scroll Chapters with Scrubbed Vertical Progress Line */}
          <div className="lg:col-span-6 relative pl-6 sm:pl-8 space-y-5">
            <div className="absolute left-0 top-2 bottom-2 w-px bg-[var(--vvx-border-strong)]">
              <motion.div
                style={{ scaleY: progressScaleY }}
                className="w-full h-full bg-[var(--vvx-coral)] origin-top"
              />
            </div>

            {STAGES.map((stage, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`w-full text-left p-6 rounded-2xl border transition-colors ${
                    isActive
                      ? 'bg-[var(--vvx-surface)] border-[var(--vvx-coral)]/60'
                      : 'bg-[var(--vvx-bg)] border-[var(--vvx-border)] hover:border-[var(--vvx-border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <span className="font-mono text-xs text-[var(--vvx-coral)]">
                      {stage.id} / {stage.tag}
                    </span>
                    <span
                      className={`font-mono text-[11px] px-2.5 py-0.5 rounded-full border ${
                        isActive
                          ? 'bg-[var(--vvx-crimson-soft)] border-[var(--vvx-coral)]/40 text-white'
                          : 'bg-[var(--vvx-raised)] border-[var(--vvx-border)] text-[var(--vvx-muted)]'
                      }`}
                    >
                      {isActive ? 'Active Stage' : 'Inspect'}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">
                    {stage.title}
                  </h3>
                  <p className="text-sm text-[var(--vvx-muted)] leading-relaxed">
                    {stage.summary}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right Sticky Telemetry Visualizer */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="rounded-2xl vvx-bento-card p-6 sm:p-7 space-y-6">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-[var(--vvx-border)]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] flex items-center justify-center">
                    <ActiveIcon className="w-5 h-5" style={{ color: activeStage.accent }} />
                  </div>
                  <div>
                    <div className="font-mono text-xs text-[var(--vvx-muted)]">
                      Stage {activeStage.id} Telemetry
                    </div>
                    <div className="text-base font-semibold text-white">
                      {activeStage.title}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] text-[var(--vvx-ice)]">
                  {activeStage.tag}
                </span>
              </div>

              {/* GPU-only Animated Bar Visualizer */}
              <div className="p-5 rounded-xl bg-[#050608] border border-[var(--vvx-border)]">
                <div className="flex items-center justify-between font-mono text-[11px] text-[var(--vvx-subtle)] mb-4">
                  <span>Acoustic Frame Response (400 ms windows)</span>
                  <span style={{ color: activeStage.accent }}>Live Profile</span>
                </div>
                <div className="h-32 flex items-stretch justify-between gap-2">
                  {activeStage.bars.map((val, i) => (
                    <div
                      key={`${activeStage.id}-${i}`}
                      className="flex-1 flex flex-col justify-end h-full"
                    >
                      <motion.div
                        initial={false}
                        animate={{ scaleY: val / 100 }}
                        transition={{
                          type: 'spring',
                          stiffness: 340,
                          damping: 28,
                          delay: i * 0.025,
                        }}
                        style={{
                          backgroundColor:
                            val >= 65 ? activeStage.accent : '#23252E',
                        }}
                        className="w-full h-full rounded-sm origin-bottom"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* 3 Measured Telemetry Readouts */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {activeStage.telemetry.map((t) => (
                  <div
                    key={t.label}
                    className="p-3.5 rounded-xl bg-[var(--vvx-raised)] border border-[var(--vvx-border)]"
                  >
                    <div className="text-[11px] text-[var(--vvx-muted)] mb-1">{t.label}</div>
                    <div className="font-mono-tabular text-xs sm:text-sm font-semibold text-white">
                      {t.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
