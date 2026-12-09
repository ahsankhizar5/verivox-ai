import React from 'react';
import Link from 'next/link';
import { BrandLogo } from './Navbar';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[var(--vvx-bg)] border-t border-[var(--vvx-border)] text-[var(--vvx-muted)]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[var(--vvx-border)]">
          <div className="md:col-span-4 space-y-3">
            <Link href="/" className="inline-flex items-center">
              <BrandLogo />
            </Link>
            <p className="text-sm text-[var(--vvx-muted)] max-w-sm leading-relaxed">
              Open voice anti-spoofing research and real-time audio forensics pairing our trained 759K AASIST-X weights with pretrained Wav2Vec2, 16 kHz glottal DSP, and LIME attribution.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--vvx-surface)] border border-[var(--vvx-border-strong)] font-mono text-[11px] text-[var(--vvx-green)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--vvx-green)]" />
              <span>HF Dual-Engine API Operational</span>
            </div>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <div className="text-xs font-semibold text-white">Platform</div>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/#live-scanner" className="hover:text-white transition-colors">
                  Live Scanner
                </Link>
              </li>
              <li>
                <Link href="/#pipeline" className="hover:text-white transition-colors">
                  4-Stage Pipeline
                </Link>
              </li>
              <li>
                <Link href="/extension" className="hover:text-white transition-colors">
                  Chrome Shield V3
                </Link>
              </li>
              <li>
                <a
                  href="/VeriVox-Native-v2.2.apk"
                  download="VeriVox-Native-v2.2.apk"
                  className="hover:text-white transition-colors"
                >
                  Android APK v2.2
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <div className="text-xs font-semibold text-white">Research &amp; Models</div>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/research" className="hover:text-white transition-colors">
                  Paper &amp; Benchmarks
                </Link>
              </li>
              <li>
                <a
                  href="https://huggingface.co/ahsankhizar/verivox-aasist-x"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Hugging Face Weights
                </a>
              </li>
              <li>
                <a
                  href="https://www.kaggle.com/models/ahsankhizar1/verivox-aasist-x"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Kaggle Model Hub
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/ahsankhizar5/verivox-ai/tree/main/verivox-research"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Training Scripts
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <div className="text-xs font-semibold text-white">Developers</div>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/enterprise" className="hover:text-white transition-colors">
                  REST API Sandbox
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-white transition-colors">
                  Open Deployments
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/ahsankhizar5/verivox-ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  GitHub Monorepo
                </a>
              </li>
              <li>
                <Link href="/security" className="hover:text-white transition-colors">
                  Security Architecture
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <div className="text-xs font-semibold text-white">Project &amp; Legal</div>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About &amp; Team
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--vvx-subtle)]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-white">VeriVox Open Platform</span>
            <span>MIT Licensed Audio Anti-Spoofing Research &amp; Forensics ({currentYear})</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="https://ahsankhizar.me"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              ahsankhizar.me
            </a>
            <a
              href="https://github.com/ahsankhizar5"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              GitHub
            </a>
            <a
              href="https://huggingface.co/ahsankhizar"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Hugging Face
            </a>
            <a
              href="https://www.kaggle.com/ahsankhizar1"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Kaggle
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
