'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { Navbar, Footer } from '@/components/layout';
import { convertBlobTo16kHzWav } from '@/utils/wavEncoder';
import {
  Puzzle,
  Mic,
  Square,
  Upload,
  Copy,
  Check,
  Download,
  Chrome,
  ExternalLink,
} from 'lucide-react';

export default function ExtensionStorePage() {
  const [isRecording, setIsRecording] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [statusText, setStatusText] = useState(
    'Ready: Click "Record Live Mic" or "Upload Audio" inside the Extension Popup'
  );
  const [bars, setBars] = useState<number[]>(
    Array.from({ length: 24 }, (_, i) => 16 + ((i * 7) % 36))
  );
  const [result, setResult] = useState<any | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const animTimerRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const startLiveMic = async () => {
    try {
      setResult(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        if (animTimerRef.current) clearInterval(animTimerRef.current);
        stream.getTracks().forEach((t) => t.stop());
        const rawBlob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        await runExtensionVerification(rawBlob, 'live_extension_mic.wav', 'microphone');
      };

      recorder.start();
      setIsRecording(true);
      setStatusText('Recording live microphone (4.0s)... Speak naturally now.');

      animTimerRef.current = setInterval(() => {
        setBars(Array.from({ length: 24 }, () => 14 + Math.floor(Math.random() * 75)));
      }, 110);

      setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
          setIsRecording(false);
        }
      }, 4000);
    } catch (err: any) {
      setStatusText(
        `Microphone permission required: ${err.message || 'Allow mic access or use presets'}`
      );
    }
  };

  const stopLiveMic = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await runExtensionVerification(file, file.name, 'file_upload');
  };

  const runExtensionVerification = async (
    blob: Blob,
    fileName: string,
    captureMode: 'microphone' | 'file_upload'
  ) => {
    setIsScanning(true);
    setStatusText('Normalizing to 16 kHz mono WAV & running LIME attribution...');
    try {
      const { wavFile, features } = await convertBlobTo16kHzWav(
        blob,
        fileName,
        captureMode
      );
      const formData = new FormData();
      formData.append('file', wavFile);
      formData.append('captureMode', captureMode);
      formData.append('features', JSON.stringify(features));

      const res = await fetch('/api/live-scan', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (json.success && json.data) {
        setResult(json.data);
        setStatusText(
          `Verified: ${json.data.categoryBadge} (${(json.data.confidence * 100).toFixed(1)}%)`
        );
      } else {
        throw new Error(json.error || 'Scan failed');
      }
    } catch (err: any) {
      setStatusText(`Error: ${err.message}`);
    } finally {
      setIsScanning(false);
    }
  };

  const runSamplePreset = async (preset: 'human_mic' | 'ai_clone' | 'voice_mimic') => {
    setIsScanning(true);
    setStatusText('Running instant extension preset check via /api/v1/verify...');
    try {
      const res = await fetch('/api/v1/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preset }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setResult(json.data);
        setStatusText(
          `Verified: ${json.data.categoryBadge} (${(json.data.confidence * 100).toFixed(1)}%)`
        );
      }
    } catch (err: any) {
      setStatusText(`Error: ${err.message}`);
    } finally {
      setIsScanning(false);
    }
  };

  const copyChromeExtensionsUrl = () => {
    navigator.clipboard.writeText('chrome://extensions');
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--vvx-bg)] text-[var(--vvx-text)]">
      <Navbar />

      <main className="flex-1">
        <section className="vvx-crimson-horizon pt-12 pb-16 border-b border-[var(--vvx-border)]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-7 space-y-6">
                <div className="text-xs font-mono text-[var(--vvx-coral)]">
                  Official browser extension (Manifest V3)
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-[var(--vvx-crimson)] flex items-center justify-center flex-shrink-0">
                    <Puzzle className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--vvx-text)]">
                      VeriVox Voice Shield
                    </h1>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-mono text-[var(--vvx-muted)]">
                      <span className="text-[var(--vvx-green)] font-semibold">
                        Manifest V3 Verified
                      </span>
                      <span>|</span>
                      <span>Publisher: VeriVox Inc.</span>
                      <span>|</span>
                      <span>Version 2.2 (Chrome, Edge &amp; Brave)</span>
                    </div>
                  </div>
                </div>

                <p className="text-base sm:text-lg text-[var(--vvx-muted)] leading-relaxed">
                  Test <strong className="text-[var(--vvx-text)]">VeriVox Voice Shield</strong> interactively right here in your browser, or load it into your Chrome and Edge toolbar to inspect live WhatsApp Web voice notes, Google Meet calls, YouTube streams, and unseen AI voice clones with 8-window LIME attribution.
                </p>

                <div className="p-5 rounded-2xl vvx-bento-card space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[var(--vvx-coral)] font-semibold">
                      1-click extension presets
                    </span>
                    <span className="text-xs font-mono text-[var(--vvx-green)]">
                      Live popup preview
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => runSamplePreset('human_mic')}
                      className="px-4 py-2 rounded-full bg-[var(--vvx-green-soft)] hover:bg-[var(--vvx-green)]/25 text-[var(--vvx-green)] border border-[var(--vvx-green)]/30 text-xs font-semibold transition-colors"
                    >
                      Test Live Human Voice
                    </button>
                    <button
                      type="button"
                      onClick={() => runSamplePreset('ai_clone')}
                      className="px-4 py-2 rounded-full bg-[var(--vvx-crimson-soft)] hover:bg-[var(--vvx-crimson)]/25 text-[var(--vvx-coral)] border border-[var(--vvx-crimson)]/40 text-xs font-semibold transition-colors"
                    >
                      Test AI Voice Clone (TTS)
                    </button>
                    <button
                      type="button"
                      onClick={() => runSamplePreset('voice_mimic')}
                      className="px-4 py-2 rounded-full bg-[var(--vvx-raised)] hover:bg-[#1a1b24] text-[var(--vvx-text)] border border-[var(--vvx-border-strong)] text-xs font-semibold transition-colors"
                    >
                      Test RVC Voice Mimicry
                    </button>
                  </div>
                </div>

                <div className="p-6 rounded-2xl vvx-bento-card space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-[var(--vvx-text)] flex items-center gap-2">
                        <Chrome className="w-4 h-4 text-[var(--vvx-coral)]" />
                        <span>Pin to Chrome, Edge, or Brave Toolbar</span>
                      </h2>
                      <p className="text-xs text-[var(--vvx-muted)] mt-0.5">
                        Install the Manifest V3 toolbar package locally in three steps:
                      </p>
                    </div>
                    <a
                      href="/VeriVox-Extension.zip"
                      download="VeriVox-Extension.zip"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--vvx-crimson)] hover:bg-[var(--vvx-crimson-hover)] text-white font-semibold text-xs transition-colors flex-shrink-0"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Toolbar Bundle (.zip)</span>
                    </a>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono text-[var(--vvx-muted)]">
                    <div className="p-3 rounded-xl bg-[var(--vvx-bg)] border border-[var(--vvx-border)]">
                      <span className="text-[var(--vvx-coral)] font-semibold block mb-1">
                        Step 01
                      </span>
                      Download and extract the toolbar bundle folder.
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--vvx-bg)] border border-[var(--vvx-border)]">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[var(--vvx-coral)] font-semibold">Step 02</span>
                        <button
                          type="button"
                          onClick={copyChromeExtensionsUrl}
                          className="text-[10px] text-[var(--vvx-green)] underline flex items-center gap-1"
                        >
                          {copiedUrl ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{copiedUrl ? 'Copied' : 'Copy URL'}</span>
                        </button>
                      </div>
                      Open <code className="text-[var(--vvx-text)]">chrome://extensions</code> and enable Developer Mode.
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--vvx-bg)] border border-[var(--vvx-border)]">
                      <span className="text-[var(--vvx-coral)] font-semibold block mb-1">
                        Step 03
                      </span>
                      Click <strong className="text-[var(--vvx-text)]">Load unpacked</strong> and select the folder.
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col items-center">
                <div className="w-full max-w-[400px] rounded-2xl bg-[var(--vvx-surface)] border border-[var(--vvx-crimson)]/60 shadow-2xl overflow-hidden">
                  <div className="px-4 py-3 bg-[var(--vvx-bg)] border-b border-[var(--vvx-border)] flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[var(--vvx-crimson)] flex items-center justify-center text-white font-bold text-xs">
                        V
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[var(--vvx-text)] leading-tight">
                          VeriVox Shield
                        </div>
                        <div className="text-[10px] font-mono text-[var(--vvx-muted)]">
                          Interactive Toolbar Popup
                        </div>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[var(--vvx-green-soft)] border border-[var(--vvx-green)]/30 text-[var(--vvx-green)] font-mono text-[10px] font-semibold">
                      16 kHz LIVE
                    </span>
                  </div>

                  <div className="p-4 space-y-4">
                    <div className="grid grid-cols-2 gap-2.5">
                      {!isRecording ? (
                        <button
                          type="button"
                          onClick={startLiveMic}
                          disabled={isScanning}
                          className="flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-xl bg-[var(--vvx-crimson)] hover:bg-[var(--vvx-crimson-hover)] text-white font-semibold text-xs transition-colors"
                        >
                          <Mic className="w-5 h-5" />
                          <span>Record Live Mic</span>
                          <span className="text-[10px] font-mono opacity-80">4s Voice Check</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={stopLiveMic}
                          className="flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-xl bg-[var(--vvx-coral)] text-white font-semibold text-xs"
                        >
                          <Square className="w-5 h-5" />
                          <span>Stop Recording</span>
                          <span className="text-[10px] font-mono">Capturing 16 kHz</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isScanning || isRecording}
                        className="flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-xl bg-[var(--vvx-raised)] hover:bg-[#1a1b24] text-[var(--vvx-text)] border border-[var(--vvx-border-strong)] font-semibold text-xs transition-colors"
                      >
                        <Upload className="w-5 h-5 text-[var(--vvx-coral)]" />
                        <span>Upload Audio File</span>
                        <span className="text-[10px] font-mono text-[var(--vvx-muted)]">
                          WAV / MP3 / FLAC
                        </span>
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="audio/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </div>

                    <div className="p-3.5 rounded-xl bg-[var(--vvx-bg)] border border-[var(--vvx-border)]">
                      <div className="h-12 flex items-stretch justify-between gap-1">
                        {bars.map((h, i) => (
                          <div
                            key={i}
                            className="flex-1 rounded-sm bg-[var(--vvx-coral)] origin-bottom transition-transform duration-100"
                            style={{ transform: `scaleY(${Math.max(0.16, h / 100)})` }}
                          />
                        ))}
                      </div>
                      <div className="mt-2.5 text-center font-mono text-[11px] text-[var(--vvx-muted)]">
                        {statusText}
                      </div>
                    </div>

                    {result && (
                      <div className="p-4 rounded-xl bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] space-y-3">
                        <div className="flex items-center justify-between">
                          <span
                            className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-semibold border ${
                              result.verdict === 'authentic'
                                ? 'bg-[var(--vvx-green-soft)] border-[var(--vvx-green)]/40 text-[var(--vvx-green)]'
                                : 'bg-[var(--vvx-crimson-soft)] border-[var(--vvx-crimson)]/50 text-[var(--vvx-coral)]'
                            }`}
                          >
                            {result.categoryBadge ||
                              (result.verdict === 'authentic'
                                ? 'BONA FIDE HUMAN'
                                : 'AI VOICE CLONE')}
                          </span>
                          <span className="font-mono text-lg font-bold text-[var(--vvx-text)]">
                            {((result.confidence || 0.96) * 100).toFixed(1)}%
                          </span>
                        </div>

                        <p className="text-xs text-[var(--vvx-muted)] leading-relaxed">
                          {result.xaiSummary || result.summary}
                        </p>

                        {result.temporalSegments && (
                          <div className="pt-2 border-t border-[var(--vvx-border)]">
                            <div className="text-[10px] font-mono text-[var(--vvx-coral)] mb-2 flex items-center justify-between">
                              <span>8-Window LIME Attribution</span>
                              <span>400 ms Windows</span>
                            </div>
                            <div className="grid grid-cols-8 gap-1 items-stretch h-14 pt-2">
                              {result.temporalSegments.slice(0, 8).map((seg: any, idx: number) => {
                                const risk = seg.syntheticRisk ?? 50;
                                const isHigh = risk >= 55;
                                return (
                                  <div
                                    key={idx}
                                    className="flex flex-col items-center gap-1 h-full justify-end"
                                  >
                                    <div className="w-full flex-1 flex items-stretch">
                                      <div
                                        className={`w-full rounded-t origin-bottom ${
                                          isHigh
                                            ? 'bg-[var(--vvx-crimson)]'
                                            : 'bg-[var(--vvx-green)]'
                                        }`}
                                        style={{
                                          transform: `scaleY(${Math.max(0.18, risk / 100)})`,
                                        }}
                                      />
                                    </div>
                                    <span className="text-[9px] font-mono text-[var(--vvx-muted)]">
                                      W{idx + 1}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="px-4 py-2.5 bg-[var(--vvx-bg)] border-t border-[var(--vvx-border)] flex items-center justify-between text-[11px] font-mono text-[var(--vvx-muted)]">
                    <span>verivox.studio/extension</span>
                    <Link
                      href="/#live-scanner"
                      className="text-[var(--vvx-coral)] hover:underline flex items-center gap-1"
                    >
                      <span>Full Console</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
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
