'use client';

import React, { useState } from 'react';
import { Navbar, Footer } from '@/components/layout';
import { Mail, Globe, ExternalLink, CheckCircle2, Send } from 'lucide-react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    topic: 'Research & Paper Reproduction',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--vvx-bg)] text-[var(--vvx-text)]">
      <Navbar />

      <main className="flex-1">
        <section className="vvx-crimson-horizon border-b border-[var(--vvx-border)] py-16 sm:py-20">
          <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8">
            <p className="font-mono text-xs text-[var(--vvx-coral)] mb-3">
              Direct engineering &amp; research contact
            </p>
            <h1 className="font-editorial text-5xl sm:text-6xl text-white leading-[1.0] mb-4">
              Talk with the maintainer.
            </h1>
            <p className="text-base text-[var(--vvx-muted)] max-w-2xl leading-relaxed">
              Questions about reproducing our 759K AASIST-X benchmarks, deploying the FastAPI Docker container, or collaborating on voice security? Reach out directly below.
            </p>
          </div>
        </section>

        <section className="py-16 sm:py-20">
          <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 space-y-4">
              <div className="p-6 rounded-2xl vvx-bento-card space-y-5">
                <h2 className="text-lg font-semibold text-white">Direct Channels</h2>
                <div className="space-y-4 text-sm">
                  <a
                    href="https://github.com/ahsankhizar5/verivox-ai/issues"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--vvx-raised)] border border-[var(--vvx-border)] hover:border-[var(--vvx-border-strong)] text-white transition-colors"
                  >
                    <span className="font-mono text-xs">GitHub Issues (verivox-ai)</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--vvx-coral)]" />
                  </a>
                  <a
                    href="mailto:verivoxofficial@gmail.com"
                    className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--vvx-raised)] border border-[var(--vvx-border)] hover:border-[var(--vvx-border-strong)] text-white transition-colors"
                  >
                    <span className="inline-flex items-center gap-2 font-mono text-xs">
                      <Mail className="w-3.5 h-3.5 text-[var(--vvx-green)]" />
                      <span>verivoxofficial@gmail.com</span>
                    </span>
                  </a>
                  <a
                    href="https://ahsankhizar.me"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--vvx-raised)] border border-[var(--vvx-border)] hover:border-[var(--vvx-border-strong)] text-white transition-colors"
                  >
                    <span className="inline-flex items-center gap-2 font-mono text-xs">
                      <Globe className="w-3.5 h-3.5 text-[var(--vvx-ice)]" />
                      <span>ahsankhizar.me</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--vvx-muted)]" />
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="p-6 sm:p-8 rounded-2xl vvx-bento-card">
                {submitted ? (
                  <div className="py-10 text-center space-y-3">
                    <CheckCircle2 className="w-10 h-10 text-[var(--vvx-green)] mx-auto" />
                    <h3 className="text-xl font-semibold text-white">Message prepared</h3>
                    <p className="text-sm text-[var(--vvx-muted)] max-w-md mx-auto">
                      For the fastest reply, email verivoxofficial@gmail.com directly or open an issue on github.com/ahsankhizar5/verivox-ai.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-3 px-4 py-2 rounded-lg vvx-keycap text-xs text-white"
                    >
                      Send another note
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-mono text-[var(--vvx-muted)] mb-1.5">
                          Name
                        </label>
                        <input
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Your name"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--vvx-bg)] border border-[var(--vvx-border-strong)] text-sm text-white focus:border-[var(--vvx-coral)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-[var(--vvx-muted)] mb-1.5">
                          Email
                        </label>
                        <input
                          required
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="you@domain.com"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--vvx-bg)] border border-[var(--vvx-border-strong)] text-sm text-white focus:border-[var(--vvx-coral)] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-[var(--vvx-muted)] mb-1.5">
                        Topic
                      </label>
                      <select
                        value={formData.topic}
                        onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--vvx-bg)] border border-[var(--vvx-border-strong)] text-sm text-white focus:border-[var(--vvx-coral)] focus:outline-none"
                      >
                        <option>Research &amp; Paper Reproduction</option>
                        <option>Self-Hosted Docker &amp; REST API</option>
                        <option>Bug Report / Feature Request</option>
                        <option>General Collaboration</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-[var(--vvx-muted)] mb-1.5">
                        Message
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Share details about your audio pipeline, benchmark question, or deployment setup..."
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--vvx-bg)] border border-[var(--vvx-border-strong)] text-sm text-white focus:border-[var(--vvx-coral)] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl vvx-keycap text-sm font-semibold text-white"
                    >
                      <Send className="w-4 h-4 text-[var(--vvx-coral)]" />
                      <span>Submit Note</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
