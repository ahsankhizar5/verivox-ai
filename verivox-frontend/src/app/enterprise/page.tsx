'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Navbar, Footer } from '@/components/layout';
import {
  Terminal,
  Key,
  Copy,
  Check,
  Play,
  Smartphone,
  Puzzle,
} from 'lucide-react';

export default function EnterprisePage() {
  const [apiKey, setApiKey] = useState(
    'vv_live_9f8a7d6c5b4e3f2a1d0c9b8a7f6e5d4c'
  );
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<
    'ai_clone' | 'human_mic' | 'voice_mimic'
  >('ai_clone');
  const [activeLang, setActiveLang] = useState<'curl' | 'python' | 'node'>('curl');
  const [isTesting, setIsTesting] = useState(false);
  const [apiResponse, setApiResponse] = useState<Record<string, any> | null>(null);

  const regenerateKey = () => {
    const chars = '0123456789abcdef';
    let next = 'vv_live_';
    for (let i = 0; i < 32; i++) {
      next += chars[Math.floor(Math.random() * chars.length)];
    }
    setApiKey(next);
  };

  const handleCopyKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const getSnippet = () => {
    if (activeLang === 'curl') {
      return `curl -X POST https://verivox.studio/api/v1/verify \\
  -H "Authorization: Bearer ${apiKey}" \\
  -F "file=@recording.wav" \\
  -F "captureMode=file_upload"`;
    }
    if (activeLang === 'python') {
      return `import requests

url = "https://verivox.studio/api/v1/verify"
headers = {"Authorization": f"Bearer ${apiKey}"}

with open("recording.wav", "rb") as audio_file:
    response = requests.post(
        url,
        headers=headers,
        files={"file": ("recording.wav", audio_file, "audio/wav")},
        data={"captureMode": "file_upload"}
    )

result = response.json()
print("Verdict:", result["data"]["verdict"])
print("XAI Summary:", result["data"]["xaiSummary"])`;
    }
    return `const form = new FormData();
form.append("file", audioFileBlob, "recording.wav");
form.append("captureMode", "file_upload");

const response = await fetch("https://verivox.studio/api/v1/verify", {
  method: "POST",
  headers: {
    Authorization: "Bearer ${apiKey}",
  },
  body: form,
});

const { data } = await response.json();
console.log(data.verdict, data.confidence, data.temporalSegments);`;
  };

  const handleCopySnippet = () => {
    navigator.clipboard.writeText(getSnippet());
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleRunLiveTest = async () => {
    setIsTesting(true);
    try {
      const res = await fetch('/api/v1/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ preset: selectedPreset }),
      });
      const json = await res.json();
      setApiResponse(json);
    } catch (err: any) {
      setApiResponse({ success: false, error: err.message });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--vvx-bg)] text-[var(--vvx-text)]">
      <Navbar />

      <main className="flex-1">
        <section className="vvx-crimson-horizon pt-14 pb-16 border-b border-[var(--vvx-border)]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <div className="text-xs font-mono text-[var(--vvx-coral)] mb-3">
                Developers, REST API, and edge clients
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06] text-[var(--vvx-text)] mb-5">
                Deploy Real-Time Voice Verification Across{' '}
                <span className="text-[var(--vvx-coral)]">API, Browser &amp; Mobile</span>
              </h1>

              <p className="text-base sm:text-lg text-[var(--vvx-muted)] leading-relaxed mb-8">
                Connect VeriVox directly to contact centers, financial KYC pipelines, and fraud desks via <code className="font-mono text-[var(--vvx-text)]">POST /api/v1/verify</code>, Chrome Shield V3, and our signed Native Android APK.
              </p>

              <div className="flex flex-wrap gap-3">
                <a
                  href="#api-sandbox"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm bg-[var(--vvx-crimson)] hover:bg-[var(--vvx-crimson-hover)] text-white transition-colors"
                >
                  <Terminal className="w-4 h-4" />
                  <span>Test Live REST API</span>
                </a>
                <Link
                  href="/extension"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full font-semibold text-sm bg-[var(--vvx-surface)] hover:bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] text-[var(--vvx-text)] transition-colors"
                >
                  <Puzzle className="w-4 h-4 text-[var(--vvx-green)]" />
                  <span>Chrome Shield V3</span>
                </Link>
                <a
                  href="/VeriVox-Native-v2.2.apk"
                  download="VeriVox-Native-v2.2.apk"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full font-semibold text-sm bg-[var(--vvx-surface)] hover:bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] text-[var(--vvx-text)] transition-colors"
                >
                  <Smartphone className="w-4 h-4 text-[var(--vvx-coral)]" />
                  <span>Android APK v2.2</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="api-sandbox" className="py-16 border-b border-[var(--vvx-border)] scroll-mt-20">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-6 space-y-6">
                <div className="p-6 rounded-2xl vvx-bento-card space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[var(--vvx-coral)] font-mono text-xs font-semibold">
                      <Key className="w-4 h-4" />
                      <span>1. Sandbox Bearer Token</span>
                    </div>
                    <button
                      type="button"
                      onClick={regenerateKey}
                      className="text-xs font-mono text-[var(--vvx-muted)] hover:text-[var(--vvx-text)] underline"
                    >
                      Roll Token
                    </button>
                  </div>

                  <div className="flex items-center gap-2 bg-[var(--vvx-bg)] border border-[var(--vvx-border-strong)] rounded-xl p-3">
                    <code className="font-mono text-xs text-[var(--vvx-green)] truncate flex-1">
                      {apiKey}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyKey}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--vvx-crimson)] hover:bg-[var(--vvx-crimson-hover)] text-white font-semibold text-xs transition-colors"
                    >
                      {copiedKey ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  <div className="text-xs text-[var(--vvx-muted)] font-mono">
                    Endpoint: <span className="text-[var(--vvx-text)]">POST https://verivox.studio/api/v1/verify</span>
                  </div>
                </div>

                <div className="p-6 rounded-2xl vvx-bento-card space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[var(--vvx-text)] font-semibold">
                      2. Quickstart SDK Snippets
                    </span>
                    <div className="flex gap-1.5">
                      {(['curl', 'python', 'node'] as const).map((lang) => (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => setActiveLang(lang)}
                          className={`px-3 py-1 rounded-lg font-mono text-xs font-semibold transition-colors ${
                            activeLang === lang
                              ? 'bg-[var(--vvx-crimson)] text-white'
                              : 'bg-[var(--vvx-raised)] text-[var(--vvx-muted)] hover:text-[var(--vvx-text)]'
                          }`}
                        >
                          {lang}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="relative rounded-xl bg-[var(--vvx-bg)] border border-[var(--vvx-border-strong)] p-4 overflow-x-auto">
                    <button
                      type="button"
                      onClick={handleCopySnippet}
                      className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--vvx-raised)] hover:bg-[#1a1b24] border border-[var(--vvx-border-strong)] text-xs font-mono text-[var(--vvx-text)] transition-colors"
                    >
                      {copiedCode ? <Check className="w-3.5 h-3.5 text-[var(--vvx-green)]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                    </button>
                    <pre className="font-mono text-xs text-zinc-200 leading-relaxed pr-16">
                      {getSnippet()}
                    </pre>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 p-6 sm:p-7 rounded-2xl vvx-bento-card space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-mono text-xs text-[var(--vvx-green)] font-semibold">
                      3. Live Endpoint Playground
                    </div>
                    <h2 className="text-xl font-bold text-[var(--vvx-text)] mt-0.5">
                      Execute Live /api/v1/verify Request
                    </h2>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[var(--vvx-green-soft)] border border-[var(--vvx-green)]/30 text-[var(--vvx-green)] font-mono text-xs font-semibold">
                    200 OK
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'ai_clone', label: 'AI Voice Clone' },
                    { id: 'human_mic', label: 'Live Human Mic' },
                    { id: 'voice_mimic', label: 'RVC Mimicry' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      data-testid={`api-preset-${item.id}`}
                      onClick={() => setSelectedPreset(item.id as any)}
                      className={`px-3 py-2.5 rounded-xl font-mono text-xs font-semibold border transition-colors ${
                        selectedPreset === item.id
                          ? 'bg-[var(--vvx-crimson)] text-white border-[var(--vvx-crimson)]'
                          : 'bg-[var(--vvx-bg)] text-[var(--vvx-muted)] border-[var(--vvx-border-strong)] hover:text-[var(--vvx-text)]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  data-testid="send-live-api-btn"
                  onClick={handleRunLiveTest}
                  disabled={isTesting}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-full font-semibold text-sm bg-[var(--vvx-crimson)] hover:bg-[var(--vvx-crimson-hover)] text-white transition-colors"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {isTesting
                      ? 'Executing POST /api/v1/verify...'
                      : 'Send Live Verification Request'}
                  </span>
                </button>

                <div className="rounded-xl bg-[var(--vvx-bg)] border border-[var(--vvx-border-strong)] p-4 max-h-[340px] overflow-y-auto">
                  <div className="flex items-center justify-between text-xs font-mono text-[var(--vvx-muted)] pb-2 mb-2 border-b border-[var(--vvx-border)]">
                    <span>JSON Response Payload (8-Window LIME + DSP)</span>
                    {apiResponse?.latencyMs && (
                      <span className="text-[var(--vvx-green)]">{apiResponse.latencyMs} ms</span>
                    )}
                  </div>
                  <pre className="font-mono text-xs text-[var(--vvx-green)] leading-relaxed whitespace-pre-wrap">
                    {apiResponse
                      ? JSON.stringify(apiResponse, null, 2)
                      : '// Click "Send Live Verification Request" above to inspect the live JSON response from /api/v1/verify'}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-20">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-7 rounded-2xl vvx-bento-card flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--vvx-crimson-soft)] border border-[var(--vvx-crimson)]/40 text-[var(--vvx-coral)] text-xs font-mono font-semibold">
                    <Puzzle className="w-3.5 h-3.5" />
                    <span>Chrome &amp; Edge Manifest V3</span>
                  </div>
                  <h3 className="text-2xl font-bold text-[var(--vvx-text)]">
                    VeriVox Browser Voice Shield
                  </h3>
                  <p className="text-sm text-[var(--vvx-muted)] leading-relaxed">
                    Verify live audio directly from any active WhatsApp Web, Google Meet, YouTube, or Zoom tab without leaving the browser.
                  </p>
                </div>
                <div>
                  <Link
                    href="/extension"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full font-semibold text-xs bg-[var(--vvx-crimson)] hover:bg-[var(--vvx-crimson-hover)] text-white transition-colors"
                  >
                    <Puzzle className="w-3.5 h-3.5" />
                    <span>Open Extension Hub</span>
                  </Link>
                </div>
              </div>

              <div className="p-7 rounded-2xl vvx-bento-card flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--vvx-green-soft)] border border-[var(--vvx-green)]/30 text-[var(--vvx-green)] text-xs font-mono font-semibold">
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Native Android Client (v2.2)</span>
                  </div>
                  <h3 className="text-2xl font-bold text-[var(--vvx-text)]">
                    VeriVox Mobile APK (2.39 MB)
                  </h3>
                  <p className="text-sm text-[var(--vvx-muted)] leading-relaxed">
                    Signed v1/v2 Android package (<code className="font-mono text-zinc-200">tech.verivox.app</code>) for on-device 16 kHz microphone capture, WhatsApp voice-note inspection, and PDF proof export.
                  </p>
                </div>
                <div>
                  <a
                    href="/VeriVox-Native-v2.2.apk"
                    download="VeriVox-Native-v2.2.apk"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full font-semibold text-xs bg-[var(--vvx-raised)] hover:bg-[#1a1b24] border border-[var(--vvx-border-strong)] text-[var(--vvx-text)] transition-colors"
                  >
                    <Smartphone className="w-3.5 h-3.5 text-[var(--vvx-coral)]" />
                    <span>Download Signed APK</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
