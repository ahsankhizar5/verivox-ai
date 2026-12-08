import React from 'react';
import Link from 'next/link';
import { Navbar, Footer } from '@/components/layout';
import { Check, X, Sparkles, Zap, Building2 } from 'lucide-react';

export default function PricingPage() {
  const plans = [
    {
      name: 'Developer Sandbox',
      tag: 'Free Forever',
      price: '$0',
      period: '/mo',
      description:
        'Live browser scanner, Chrome Shield V3, and 250 REST API verifications per month.',
      icon: Sparkles,
      features: [
        { text: '250 REST /api/v1/verify calls per month', included: true },
        { text: '16 kHz live microphone, tab audio, and file uploads', included: true },
        { text: '8-window LIME visual temporal attribution', included: true },
        { text: 'SHA-256 signed A4 PDF proof export', included: true },
        { text: 'Chrome Manifest V3 & Android APK v2.2 access', included: true },
        { text: 'Webhook alerts & batch archive retention', included: false },
      ],
      cta: 'Start Free',
      href: '/signup',
      highlighted: false,
    },
    {
      name: 'Growth Team',
      tag: 'Most Popular',
      price: '$49',
      period: '/mo',
      description:
        'Built for fraud desks, fintech KYC onboarding, and trust teams verifying audio daily.',
      icon: Zap,
      features: [
        { text: '25,000 REST /api/v1/verify calls per month', included: true },
        { text: 'Low-latency Wav2Vec2-XLSR + 16 kHz Glottal DSP', included: true },
        { text: 'Full 8-window LIME & 3-band spectral JSON payloads', included: true },
        { text: 'Unlimited SHA-256 signed A4 PDF audit certificates', included: true },
        { text: 'Android SDK & webhook alerting', included: true },
        { text: 'Dedicated VPC container deployment', included: false },
      ],
      cta: 'Start 14-Day Trial',
      href: '/signup',
      highlighted: true,
    },
    {
      name: 'Enterprise Security',
      tag: 'Custom SLA',
      price: 'Custom',
      period: '',
      description:
        'High-throughput SIP trunk protection and private VPC container deployments.',
      icon: Building2,
      features: [
        { text: 'Custom monthly volume & sub-800 ms edge routing', included: true },
        { text: 'Private Docker container (CPU or GPU VPC)', included: true },
        { text: 'Custom decision threshold calibration', included: true },
        { text: 'Dedicated S3 evidence bucket & retention controls', included: true },
        { text: 'Contact center SIP & WebRTC stream webhooks', included: true },
        { text: 'Direct security engineering support', included: true },
      ],
      cta: 'Contact Sales',
      href: '/contact',
      highlighted: false,
    },
  ];

  const faqs = [
    {
      q: 'What is included in the Developer Sandbox?',
      a: 'Every Developer Sandbox account includes instant live microphone and file scanning, 250 monthly REST API verifications, 8-window LIME attribution maps, and SHA-256 signed A4 PDF certificates.',
    },
    {
      q: 'Which audio formats and sample rates are supported?',
      a: 'VeriVox accepts WAV, MP3, FLAC, M4A, WebM, and OGG uploads up to 15 MB and normalizes incoming streams to 16,000 Hz 16-bit mono PCM automatically.',
    },
    {
      q: 'Can we run the inference engine inside our own cloud VPC?',
      a: 'Yes. Enterprise Security customers can deploy the self-contained VeriVox FastAPI + PyTorch Docker container inside AWS, GCP, or on-premise environments with zero external audio egress.',
    },
    {
      q: 'How do the SHA-256 PDF proofs work for compliance teams?',
      a: 'Each verification hashes the exact 16 kHz audio payload via SHA-256 and embeds the digest alongside the 8-window LIME perturbation chart and 3-band spectral breakdown in an exportable A4 report.',
    },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--vvx-bg)] text-[var(--vvx-text)]">
      <Navbar />

      <main className="flex-1">
        <section className="vvx-crimson-horizon border-b border-[var(--vvx-border)] py-16 sm:py-20">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="text-xs font-mono text-[var(--vvx-coral)] mb-3">
              Simple, transparent pricing
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--vvx-text)] mb-4">
              Start verifying voices in minutes
            </h1>
            <p className="text-base sm:text-lg text-[var(--vvx-muted)] max-w-2xl mx-auto leading-relaxed">
              Test live voice streams immediately on the free Developer Sandbox, or scale across KYC flows and contact centers with Growth and Enterprise plans.
            </p>
          </div>
        </section>

        <section className="py-16 sm:py-20 border-b border-[var(--vvx-border)]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {plans.map((plan) => {
                const IconComponent = plan.icon;
                return (
                  <div
                    key={plan.name}
                    className={`rounded-2xl p-7 flex flex-col justify-between ${
                      plan.highlighted
                        ? 'bg-gradient-to-b from-[#231010] to-[var(--vvx-surface)] border border-[var(--vvx-crimson)]'
                        : 'vvx-bento-card'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-mono text-xs font-semibold ${
                            plan.highlighted
                              ? 'bg-[var(--vvx-crimson)] text-white'
                              : 'bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] text-[var(--vvx-muted)]'
                          }`}
                        >
                          {plan.tag}
                        </span>
                        <IconComponent className="w-5 h-5 text-[var(--vvx-coral)]" />
                      </div>

                      <h2 className="text-2xl font-bold text-[var(--vvx-text)] mb-2">
                        {plan.name}
                      </h2>
                      <p className="text-sm text-[var(--vvx-muted)] leading-relaxed mb-6">
                        {plan.description}
                      </p>

                      <div className="mb-6 pb-6 border-b border-[var(--vvx-border)] flex items-baseline gap-1">
                        <span className="font-mono-tabular text-4xl sm:text-5xl font-bold text-[var(--vvx-text)]">
                          {plan.price}
                        </span>
                        {plan.period && (
                          <span className="font-mono text-sm text-[var(--vvx-muted)]">
                            {plan.period}
                          </span>
                        )}
                      </div>

                      <ul className="space-y-3 mb-8">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-start gap-3 text-sm">
                            {feature.included ? (
                              <Check className="w-4 h-4 text-[var(--vvx-green)] flex-shrink-0 mt-0.5" />
                            ) : (
                              <X className="w-4 h-4 text-[var(--vvx-subtle)] flex-shrink-0 mt-0.5" />
                            )}
                            <span
                              className={
                                feature.included
                                  ? 'text-zinc-200'
                                  : 'text-[var(--vvx-subtle)] line-through'
                              }
                            >
                              {feature.text}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      href={plan.href}
                      className={`w-full inline-flex items-center justify-center py-3 rounded-full text-sm font-semibold transition-colors ${
                        plan.highlighted
                          ? 'bg-[var(--vvx-crimson)] hover:bg-[var(--vvx-crimson-hover)] text-white'
                          : 'bg-[var(--vvx-raised)] hover:bg-[#1a1b24] border border-[var(--vvx-border-strong)] text-[var(--vvx-text)]'
                      }`}
                    >
                      {plan.cta}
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
                Answers on quotas, formats, and deployment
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
