import React from 'react';
import Link from 'next/link';
import { BrandLogo } from './Navbar';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[var(--vvx-bg)] border-t border-[var(--vvx-border)] text-[var(--vvx-muted)]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[var(--vvx-border)]">
          <div className="md:col-span-5 space-y-3">
            <Link href="/" className="inline-flex items-center">
              <BrandLogo />
            </Link>
            <p className="text-sm text-[var(--vvx-muted)] max-w-md leading-relaxed">
              Open voice anti-spoofing research and real-time forensic platform combining AASIST-X (759K), pretrained Wav2Vec2, 16 kHz glottal DSP, and LIME attribution.
            </p>
            <p className="text-xs font-mono text-[var(--vvx-subtle)]">
              v1.0 AASIST-X (0.497% EER) + v2.2 Real-Time Edge &amp; LIME Platform
            </p>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <div className="text-xs font-semibold text-[var(--vvx-text)]">Platform</div>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/#live-scanner" className="hover:text-[var(--vvx-text)] transition-colors">
                  Live Voice Scanner
                </Link>
              </li>
              <li>
                <Link href="/enterprise" className="hover:text-[var(--vvx-text)] transition-colors">
                  REST API &amp; SDK
                </Link>
              </li>
              <li>
                <Link href="/#deployments" className="hover:text-[var(--vvx-text)] transition-colors">
                  Deployment Modes
                </Link>
              </li>
              <li>
                <Link href="/extension" className="hover:text-[var(--vvx-text)] transition-colors">
                  Chrome Shield V3
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <div className="text-xs font-semibold text-[var(--vvx-text)]">Security &amp; Docs</div>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/research" className="hover:text-[var(--vvx-text)] transition-colors">
                  Acoustic Research
                </Link>
              </li>
              <li>
                <Link href="/security" className="hover:text-[var(--vvx-text)] transition-colors">
                  Security Architecture
                </Link>
              </li>
              <li>
                <a
                  href="/VeriVox-Native-v2.2.apk"
                  download="VeriVox-Native-v2.2.apk"
                  className="hover:text-[var(--vvx-text)] transition-colors"
                >
                  Android APK v2.2
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <div className="text-xs font-semibold text-[var(--vvx-text)]">Open Artifacts</div>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="https://github.com/ahsankhizar5/verivox-ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--vvx-text)] transition-colors"
                >
                  GitHub Monorepo
                </a>
              </li>
              <li>
                <a
                  href="https://huggingface.co/ahsankhizar/verivox-aasist-x"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--vvx-text)] transition-colors"
                >
                  Hugging Face Weights
                </a>
              </li>
              <li>
                <a
                  href="https://www.kaggle.com/models/ahsankhizar1/verivox-aasist-x"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--vvx-text)] transition-colors"
                >
                  Kaggle Model Hub
                </a>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[var(--vvx-text)] transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--vvx-subtle)]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[var(--vvx-text)]">VeriVox Open Platform</span>
            <span>Applied Voice Anti-Spoofing Research &amp; Forensics ({currentYear})</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/enterprise" className="hover:text-[var(--vvx-text)] transition-colors">
              API Docs
            </Link>
            <Link href="/research" className="hover:text-[var(--vvx-text)] transition-colors">
              Acoustic Research
            </Link>
            <Link href="/security" className="hover:text-[var(--vvx-text)] transition-colors">
              Security
            </Link>
            <Link href="/privacy" className="hover:text-[var(--vvx-text)] transition-colors">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
