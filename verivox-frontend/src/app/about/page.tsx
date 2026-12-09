import React from 'react';
import Link from 'next/link';
import { Navbar, Footer } from '@/components/layout';
import { SpotlightCard } from '@/components/kinetic/SpotlightCard';
import { ShieldCheck, Cpu, ExternalLink, GitBranch } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--vvx-bg)] text-[var(--vvx-text)]">
      <Navbar />

      <main className="flex-1">
        <section className="vvx-crimson-horizon border-b border-[var(--vvx-border)] py-16 sm:py-24">
          <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8">
            <p className="font-mono text-xs text-[var(--vvx-coral)] mb-3">
              About VeriVox &amp; authorship
            </p>
            <h1 className="font-editorial text-5xl sm:text-6xl lg:text-7xl text-white leading-[0.98] mb-6 max-w-3xl">
              Built in the lab, tested on live microphones.
            </h1>
            <p className="text-base sm:text-lg text-[var(--vvx-muted)] leading-relaxed max-w-2xl">
              VeriVox started as an academic audio anti-spoofing research project at UET Taxila and evolved into an open, multi-client forensic platform so researchers and engineers can test real speech streams without black-box scores.
            </p>
          </div>
        </section>

        <section className="py-20 border-b border-[var(--vvx-border)]">
          <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <SpotlightCard className="p-7">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--vvx-green-soft)] text-[var(--vvx-green)] font-mono text-xs">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>v1.0 Research Core (4-Member Team)</span>
                </div>
                <h2 className="text-2xl font-semibold text-white">
                  759K-Parameter AASIST-X (0.497% EER)
                </h2>
                <p className="text-sm text-[var(--vvx-muted)] leading-relaxed">
                  Our UET Taxila FYP research team (Muhammad Sohaib, Ayeza Irfan, Ahsan Khizar, and Basat Maqsood, supervised by Dr. Ali Javed with Muteb Aljasem at Bowling Green State University) designed and trained our ASP + MFM AASIST-X model from scratch on ASVspoof 2019 LA, cutting baseline error rates by 40.1%.
                </p>
              </div>
              <div className="pt-6 mt-6 border-t border-[var(--vvx-border)] flex flex-wrap gap-3">
                <Link
                  href="/research"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg vvx-keycap text-xs font-medium text-white"
                >
                  <span>Read Paper Benchmarks</span>
                </Link>
                <a
                  href="https://github.com/ahsankhizar5/verivox-ai/tree/main/verivox-research"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--vvx-border-strong)] text-xs font-mono text-[var(--vvx-muted)] hover:text-white transition-colors"
                >
                  <GitBranch className="w-3.5 h-3.5" />
                  <span>verivox-research/</span>
                </a>
              </div>
            </SpotlightCard>

            <SpotlightCard highlighted className="p-7">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--vvx-crimson-soft)] text-[var(--vvx-coral)] font-mono text-xs">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>v2.2 Real-Time Platform (Ahsan Khizar Solo)</span>
                </div>
                <h2 className="text-2xl font-semibold text-white">
                  Live Web, REST API, Chrome Shield &amp; Android
                </h2>
                <p className="text-sm text-[var(--vvx-muted)] leading-relaxed">
                  Built solo by Ahsan Khizar for the Punjab HEC Honhaar PINTECH Expo 2026 (4th place statewide). Integrates the pretrained MelodyMachine/Deepfake-audio-detection-V2 Wav2Vec2 checkpoint with custom 16 kHz glottal DSP, sparse 8-window LIME attribution, live dual-engine switching, Chrome Manifest V3, and a signed Android APK.
                </p>
              </div>
              <div className="pt-6 mt-6 border-t border-[var(--vvx-border)] flex flex-wrap gap-3">
                <Link
                  href="/#live-scanner"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg vvx-keycap text-xs font-medium text-white"
                >
                  <span>Launch Live Scanner</span>
                </Link>
                <a
                  href="https://ahsankhizar.me"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--vvx-border-strong)] text-xs font-mono text-[var(--vvx-muted)] hover:text-white transition-colors"
                >
                  <span>ahsankhizar.me</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </SpotlightCard>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
