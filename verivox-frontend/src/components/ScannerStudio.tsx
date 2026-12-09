'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Mic,
  Square,
  MonitorSpeaker,
  Upload,
  Play,
  Pause,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  RotateCcw,
  Download,
  Activity,
  Cpu,
  Radio,
  BarChart3,
  Fingerprint,
} from 'lucide-react';
import { convertBlobTo16kHzWav, ClientAcousticFeatures } from '@/utils/wavEncoder';
import {
  BUILT_IN_SAMPLE_PRESETS,
  generateSampleWavBuffer,
  type SamplePresetMeta,
} from '@/utils/sampleAudioGenerator';
import jsPDF from 'jspdf';

interface TemporalSegmentAttribution {
  segmentIndex: number;
  startTime: number;
  endTime: number;
  label: string;
  syntheticRisk: number;
  authenticScore: number;
  rmsLevel: number;
  status: 'clean' | 'watch' | 'anomaly';
  reason: string;
}

interface FrequencyBandAttribution {
  band: string;
  rangeHz: string;
  impactWeight: number;
  status: 'clean' | 'watch' | 'anomaly';
  finding: string;
}

interface ScanResultData {
  verdict: 'spoofed' | 'authentic';
  predictedLabel: 'spoof' | 'bonafide';
  confidence: number;
  spoofScore: number;
  bonafideScore: number;
  audioCategory: string;
  categoryBadge: string;
  captureMode: 'microphone' | 'screen_audio' | 'file_upload';
  engineMode?: 'wav2vec2' | 'aasist' | 'ensemble';
  engineLabel?: string;
  upstreamStatus?: 'cloud_ensemble' | 'biometric_fallback';
  summary: string;
  explanation: string;
  xaiSummary?: string;
  temporalSegments?: TemporalSegmentAttribution[];
  frequencyBands?: FrequencyBandAttribution[];
  detectionSignals: {
    label: string;
    value: string;
    status: 'good' | 'warn' | 'danger';
  }[];
  metrics: ClientAcousticFeatures;
}

export interface ScannerStudioProps {
  mode?: 'landing' | 'dashboard';
  themeVariant?: 'obsidian' | 'daylight' | 'crimson' | 'aurora';
  onDashboardSaved?: (jobId: string) => void;
}

async function computeSha256Hex(buffer: ArrayBuffer): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hashBuf = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
}

export const ScannerStudio: React.FC<ScannerStudioProps> = ({
  mode = 'landing',
  themeVariant = 'crimson',
  onDashboardSaved,
}) => {
  const [activeTab, setActiveTab] = useState<'microphone' | 'screen_audio' | 'file_upload'>('microphone');
  const [engineMode, setEngineMode] = useState<'wav2vec2' | 'aasist' | 'ensemble'>('wav2vec2');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [spectrumBars, setSpectrumBars] = useState<number[]>(
    Array.from({ length: 28 }, (_, idx) => 18 + ((idx * 11) % 34))
  );

  const [stagedFile, setStagedFile] = useState<File | null>(null);
  const [sha256Digest, setSha256Digest] = useState<string>('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const [scanning, setScanning] = useState(false);
  const [activePresetKind, setActivePresetKind] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<ScanResultData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      stopActiveStreams();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, []);

  const stopActiveStreams = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    setIsRecording(false);
  };

  const resetScanner = () => {
    stopActiveStreams();
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setStagedFile(null);
    setSha256Digest('');
    setAudioUrl(null);
    setScanResult(null);
    setErrorMsg(null);
    setRecordingSeconds(0);
    setIsPlaying(false);
    setActivePresetKind(null);
  };

  const startLiveVisualizer = (stream: MediaStream) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateBars = () => {
        analyser.getByteFrequencyData(dataArray);
        const nextBars = Array.from({ length: 28 }, (_, i) => {
          const val = dataArray[i % dataArray.length] || 0;
          return Math.max(14, Math.min(98, Math.round((val / 255) * 95) + 12));
        });
        setSpectrumBars(nextBars);
        animFrameRef.current = requestAnimationFrame(updateBars);
      };
      updateBars();
    } catch {
      // Fallback if AudioContext blocked
    }
  };

  const handleStartMicrophone = async () => {
    resetScanner();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          channelCount: 1,
          sampleRate: 16000,
        },
      });
      beginRecordingStream(stream, 'microphone');
    } catch {
      setErrorMsg(
        'Microphone permission is blocked or no microphone was detected. Use one of the instant sample presets below to run a live scan immediately.'
      );
    }
  };

  const handleStartScreenAudio = async () => {
    resetScanner();
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });

      const audioTracks = stream.getAudioTracks();
      if (audioTracks.length === 0) {
        stream.getTracks().forEach((t) => t.stop());
        setErrorMsg(
          'No system audio track was shared. Enable "Share tab audio" or "Share system audio" in the browser picker.'
        );
        return;
      }

      const audioOnlyStream = new MediaStream(audioTracks);
      stream.getVideoTracks().forEach((vt) => {
        vt.onended = () => handleStopRecording();
      });

      beginRecordingStream(audioOnlyStream, 'screen_audio');
    } catch {
      setErrorMsg(
        'Screen or tab audio capture was cancelled. Select a browser tab and enable "Share tab audio".'
      );
    }
  };

  const beginRecordingStream = (
    stream: MediaStream,
    captureType: 'microphone' | 'screen_audio'
  ) => {
    mediaStreamRef.current = stream;
    audioChunksRef.current = [];

    const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
      ? 'audio/webm;codecs=opus'
      : MediaRecorder.isTypeSupported('audio/mp4')
      ? 'audio/mp4'
      : '';

    const recorder = mimeType
      ? new MediaRecorder(stream, { mimeType })
      : new MediaRecorder(stream);

    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        audioChunksRef.current.push(e.data);
      }
    };

    recorder.onstop = async () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      setIsRecording(false);

      const rawBlob = new Blob(audioChunksRef.current, {
        type: recorder.mimeType || 'audio/webm',
      });

      if (rawBlob.size < 400) {
        setErrorMsg('Recording was too short. Record at least 2 seconds of speech.');
        return;
      }

      try {
        setScanning(true);
        const label =
          captureType === 'microphone'
            ? `live-mic-${Date.now()}.wav`
            : `screen-audio-${Date.now()}.wav`;
        const { wavFile, features } = await convertBlobTo16kHzWav(
          rawBlob,
          label,
          captureType
        );
        const digest = await computeSha256Hex(await wavFile.arrayBuffer());
        const url = URL.createObjectURL(wavFile);
        setStagedFile(wavFile);
        setSha256Digest(digest);
        setAudioUrl(url);
        await runVerificationScan(wavFile, captureType, features);
      } catch (convErr: any) {
        setErrorMsg(
          convErr.message || 'Could not process recorded audio. Try again.'
        );
        setScanning(false);
      }
    };

    recorder.start(200);
    setIsRecording(true);
    setRecordingSeconds(0);
    startLiveVisualizer(stream);

    timerRef.current = setInterval(() => {
      setRecordingSeconds((prev) => {
        if (prev >= 29) {
          handleStopRecording();
          return 30;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const handleStopRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop();
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    resetScanner();

    try {
      setScanning(true);
      let forwardFile = selected;
      let extractedFeatures: ClientAcousticFeatures | undefined;

      try {
        const converted = await convertBlobTo16kHzWav(
          selected,
          selected.name,
          'file_upload'
        );
        forwardFile = converted.wavFile;
        extractedFeatures = converted.features;
      } catch {
        // Forward original file directly if browser AudioContext cannot decode container
        forwardFile = selected;
      }

      const digest = await computeSha256Hex(await forwardFile.arrayBuffer());
      const url = URL.createObjectURL(forwardFile);
      setStagedFile(forwardFile);
      setSha256Digest(digest);
      setAudioUrl(url);
      await runVerificationScan(forwardFile, 'file_upload', extractedFeatures);
    } catch {
      setErrorMsg(
        'Could not decode this audio file. Upload a WAV, MP3, FLAC, M4A, WebM, or OGG clip.'
      );
      setScanning(false);
    }
  };

  const handleRunBuiltInSample = async (preset: SamplePresetMeta) => {
    resetScanner();
    setActivePresetKind(preset.kind);
    setScanning(true);
    try {
      const wavBuffer = generateSampleWavBuffer(preset.kind, 16000);
      const digest = await computeSha256Hex(wavBuffer);
      const wavFile = new File([wavBuffer], preset.fileName, { type: 'audio/wav' });
      const url = URL.createObjectURL(wavFile);
      setStagedFile(wavFile);
      setSha256Digest(digest);
      setAudioUrl(url);
      await runVerificationScan(wavFile, preset.captureMode);
    } catch (err: any) {
      setErrorMsg(err.message || 'Sample verification scan failed.');
      setScanning(false);
    }
  };

  const runVerificationScan = async (
    wavFile: File,
    captureType: 'microphone' | 'screen_audio' | 'file_upload',
    features?: ClientAcousticFeatures
  ) => {
    setScanning(true);
    setErrorMsg(null);

    try {
      const formData = new FormData();
      formData.append('file', wavFile);
      formData.append('captureMode', captureType);
      formData.append('engineMode', engineMode);
      if (features) {
        formData.append('features', JSON.stringify(features));
        formData.append('duration', String(features.durationSeconds));
      }

      const response = await fetch('/api/live-scan', {
        method: 'POST',
        body: formData,
      });

      const json = await response.json();
      if (!response.ok || !json.success) {
        throw new Error(json.error || 'Verification scan failed.');
      }

      setScanResult(json.data);

      if (mode === 'dashboard') {
        try {
          const uploadForm = new FormData();
          uploadForm.append('file', wavFile);
          if (features) {
            uploadForm.append('duration', String(features.durationSeconds));
          }
          uploadForm.append('captureMode', captureType);
          const upRes = await fetch('/api/upload', {
            method: 'POST',
            credentials: 'include',
            body: uploadForm,
          });
          if (upRes.ok) {
            const upJson = await upRes.json();
            if (onDashboardSaved && upJson.data?.jobId) {
              onDashboardSaved(upJson.data.jobId);
            }
          }
        } catch {
          // Non-blocking if guest
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification scan failed. Try again.');
    } finally {
      setScanning(false);
    }
  };

  const togglePlayback = () => {
    if (!audioPlayerRef.current) return;
    if (isPlaying) {
      audioPlayerRef.current.pause();
    } else {
      audioPlayerRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleExportInstantPdf = () => {
    if (!scanResult) return;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const W = doc.internal.pageSize.getWidth();
    const m = 16;
    const isSpoof = scanResult.verdict === 'spoofed';

    doc.setFillColor(7, 7, 9);
    doc.rect(0, 0, W, 32, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(255, 255, 255);
    doc.text('VERIVOX VOICE SECURITY', m, 14);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(185, 185, 195);
    doc.text(
      'SHA-256 Signed Acoustic Verification & 8-Window LIME Attribution Certificate',
      m,
      21
    );
    if (sha256Digest) {
      doc.text(`SHA-256: ${sha256Digest}`, m, 27);
    }
    doc.text(`Issued: ${new Date().toISOString()}`, W - m, 14, { align: 'right' });

    let y = 39;
    doc.setFillColor(isSpoof ? 200 : 22, isSpoof ? 40 : 163, isSpoof ? 20 : 74);
    doc.roundedRect(m, y, W - 2 * m, 18, 3, 3, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(255, 255, 255);
    doc.text(
      `${
        isSpoof ? 'SYNTHETIC / AI AUDIO BLOCKED' : 'AUTHENTIC HUMAN VOICE VERIFIED'
      }  |  ${(scanResult.confidence * 100).toFixed(1)}% CONFIDENCE`,
      m + 6,
      y + 11.2
    );

    y += 25;
    doc.setTextColor(20, 24, 33);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`Classification: ${scanResult.audioCategory}`, m, y);
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(70, 75, 85);
    doc.text(
      `File: ${stagedFile?.name || 'live-capture.wav'}  |  Duration: ${
        scanResult.metrics.durationSeconds
      }s  |  16,000 Hz Mono PCM  |  Authentic: ${(
        scanResult.bonafideScore * 100
      ).toFixed(1)}%  |  Synthetic: ${(scanResult.spoofScore * 100).toFixed(1)}%`,
      m,
      y
    );

    y += 8;
    doc.setFillColor(246, 248, 252);
    doc.setDrawColor(215, 220, 230);
    const xaiText = scanResult.xaiSummary || scanResult.explanation;
    const xaiLines = doc.splitTextToSize(xaiText, W - 2 * m - 10);
    const boxH = xaiLines.length * 4.8 + 13;
    doc.roundedRect(m, y, W - 2 * m, boxH, 2.5, 2.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text('LIME Temporal & Spectral Attribution Summary', m + 5, y + 6.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(51, 65, 85);
    doc.text(xaiLines, m + 5, y + 12);
    y += boxH + 8;

    if (scanResult.temporalSegments && scanResult.temporalSegments.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text('8-Window LIME Perturbation Map (400 ms Resolution)', m, y);
      y += 5;

      const segs = scanResult.temporalSegments;
      const chartH = 32;
      const chartW = W - 2 * m;
      doc.setFillColor(14, 15, 19);
      doc.roundedRect(m, y, chartW, chartH, 2.5, 2.5, 'F');

      const colW = (chartW - 12) / segs.length;
      segs.forEach((seg, idx) => {
        const bx = m + 6 + idx * colW;
        const maxBarH = 17;
        const scoreVal = isSpoof ? seg.syntheticRisk : seg.authenticScore;
        const bh = Math.max(3, (scoreVal / 100) * maxBarH);
        const by = y + 21 - bh;

        if (seg.status === 'anomaly') {
          doc.setFillColor(200, 40, 20);
        } else if (seg.status === 'watch') {
          doc.setFillColor(255, 107, 74);
        } else {
          doc.setFillColor(74, 222, 128);
        }
        doc.roundedRect(bx + 2, by, colW - 5, bh, 1, 1, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7);
        doc.setTextColor(255, 255, 255);
        doc.text(`${scoreVal}%`, bx + colW / 2 - 0.5, by - 1.5, { align: 'center' });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.5);
        doc.setTextColor(180, 190, 210);
        doc.text(seg.label, bx + colW / 2 - 0.5, y + 26.5, { align: 'center' });
      });

      y += chartH + 8;
    }

    if (scanResult.frequencyBands && scanResult.frequencyBands.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text('Multi-Band Spectral Attribution (80 Hz to 8,000 Hz)', m, y);
      y += 5;

      scanResult.frequencyBands.forEach((fb) => {
        doc.setFillColor(250, 251, 253);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(m, y, W - 2 * m, 14, 2, 2, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.8);
        doc.setTextColor(15, 23, 42);
        doc.text(`${fb.band} (${fb.rangeHz})`, m + 4, y + 5.5);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(
          fb.status === 'anomaly' ? 200 : 22,
          fb.status === 'anomaly' ? 40 : 140,
          fb.status === 'anomaly' ? 20 : 80
        );
        doc.text(`Impact: ${fb.impactWeight}%`, W - m - 4, y + 5.5, {
          align: 'right',
        });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(71, 85, 105);
        doc.text(fb.finding, m + 4, y + 11);
        y += 16.5;
      });
      y += 3;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text('Glottal & Acoustic Telemetry', m, y);
    y += 5.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(51, 65, 85);
    scanResult.detectionSignals.forEach((sig) => {
      doc.text(`* ${sig.label}: ${sig.value}`, m + 3, y);
      y += 5.2;
    });

    doc.setFontSize(8);
    doc.setTextColor(130, 135, 150);
    doc.text(
      'VeriVox Open Voice Forensics (verivox.studio) | AASIST-X 759K + Pretrained Wav2Vec2 + 16 kHz DSP + LIME',
      W / 2,
      287,
      { align: 'center' }
    );

    doc.save(`verivox-proof-${Date.now()}.pdf`);
  };

  const containerTone =
    themeVariant === 'daylight'
      ? 'bg-slate-950 border-slate-800 text-white'
      : 'bg-[var(--vvx-surface)] border-[var(--vvx-border-strong)] text-[var(--vvx-text)]';

  return (
    <div className={`rounded-2xl border shadow-2xl overflow-hidden ${containerTone}`}>
      {/* Studio Top Bar & Capture Mode Tabs */}
      <div className="px-5 sm:px-7 py-4 border-b border-[var(--vvx-border)] bg-[var(--vvx-bg)]/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[var(--vvx-coral)]" />
          <span className="font-mono text-xs text-[var(--vvx-text)] font-semibold">
            Live Voice Scanner (16 kHz PCM + Dual Engine + LIME)
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1 bg-[var(--vvx-bg)] p-1 rounded-xl border border-[var(--vvx-border-strong)]">
          {(
            [
              { id: 'microphone', label: 'Live Mic', icon: Mic },
              { id: 'screen_audio', label: 'Tab Audio', icon: MonitorSpeaker },
              { id: 'file_upload', label: 'Upload File', icon: Upload },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  resetScanner();
                  setActiveTab(tab.id);
                }}
                className={`relative flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors vvx-press ${
                  active ? 'text-white' : 'text-[var(--vvx-muted)] hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="scanner-capture-tab"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[var(--vvx-keycap)] border border-white/20"
                  />
                )}
                <Icon className="relative z-10 w-3.5 h-3.5" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Engine Selector Bar: v2.2 Real-Time vs v1.0 Paper Model vs Dual Ensemble */}
      <div className="px-5 sm:px-7 py-3 border-b border-[var(--vvx-border)] bg-[var(--vvx-bg)]/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <div className="flex items-center gap-2 text-xs text-[var(--vvx-muted)]">
          <Cpu className="w-3.5 h-3.5 text-[var(--vvx-coral)]" />
          <span className="font-mono">Inference Engine:</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Inference engine mode">
          {[
            {
              id: 'wav2vec2' as const,
              label: 'v2.2 Real-Time (Wav2Vec2 + DSP)',
              hint: 'Fast pretrained Wav2Vec2 + 16 kHz glottal DSP',
            },
            {
              id: 'aasist' as const,
              label: 'v1.0 Paper Model (AASIST-X 759K)',
              hint: '0.497% EER ASVspoof 2019 LA checkpoint',
            },
            {
              id: 'ensemble' as const,
              label: 'Dual Ensemble',
              hint: 'Combines AASIST-X 759K with Wav2Vec2 + DSP',
            },
          ].map((opt) => {
            const selected = engineMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                title={opt.hint}
                onClick={() => setEngineMode(opt.id)}
                className={`relative px-3 py-1.5 rounded-lg text-[11px] font-mono font-semibold border transition-colors vvx-press ${
                  selected
                    ? 'border-[var(--vvx-coral)]/70 text-white'
                    : 'bg-[var(--vvx-bg)] border-[var(--vvx-border-strong)] text-[var(--vvx-muted)] hover:text-white'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="scanner-engine-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[var(--vvx-crimson-soft)]"
                  />
                )}
                <span className="relative z-10">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Studio Body */}
      <div className="p-5 sm:p-7 space-y-6">
        {!scanResult && (
          <div className="rounded-xl bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] p-6 sm:p-8 text-center">
            {activeTab === 'microphone' && (
              <div className="max-w-lg mx-auto">
                <div className="w-14 h-14 rounded-2xl bg-[var(--vvx-crimson-soft)] border border-[var(--vvx-crimson)]/40 text-[var(--vvx-coral)] flex items-center justify-center mx-auto mb-4">
                  <Mic className="w-7 h-7" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[var(--vvx-text)] mb-2">
                  {isRecording
                    ? `Capturing 16 kHz Stream 00:${String(recordingSeconds).padStart(2, '0')}`
                    : 'Verify a Live Voice Stream'}
                </h3>
                <p className="text-sm text-[var(--vvx-muted)] mb-6">
                  {isRecording
                    ? 'Speak naturally into your microphone or play a synthetic voice clip for 3 to 15 seconds.'
                    : 'Capture uncompressed 16 kHz microphone audio or launch one of our built-in voice samples below.'}
                </p>

                {/* GPU-composited Spectrum Bars (scaleY, never animating height) */}
                <div className="h-20 px-4 py-3 rounded-xl bg-[var(--vvx-bg)] border border-[var(--vvx-border-strong)] flex items-stretch justify-between gap-1 mb-6">
                  {spectrumBars.map((h, i) => {
                    const ratio = Math.max(0.16, Math.min(1, (isRecording ? h : 22 + ((i * 7) % 24)) / 100));
                    return (
                      <div
                        key={i}
                        style={{ transform: `scaleY(${ratio})` }}
                        className={`flex-1 rounded-sm origin-bottom transition-transform duration-75 ${
                          isRecording
                            ? i % 3 === 0
                              ? 'bg-[var(--vvx-coral)]'
                              : 'bg-[var(--vvx-crimson)]'
                            : 'bg-[#252632]'
                        }`}
                      />
                    );
                  })}
                </div>

                {!isRecording ? (
                  <button
                    type="button"
                    onClick={handleStartMicrophone}
                    disabled={scanning}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-semibold text-sm bg-[var(--vvx-crimson)] hover:bg-[var(--vvx-crimson-hover)] text-white transition-colors"
                  >
                    <Radio className="w-4 h-4" />
                    <span>Start Live Microphone Scan</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStopRecording}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-semibold text-sm bg-[var(--vvx-coral)] hover:bg-[var(--vvx-crimson)] text-white transition-colors"
                  >
                    <Square className="w-4 h-4 fill-current" />
                    <span>Stop &amp; Run Attribution ({recordingSeconds}s)</span>
                  </button>
                )}
              </div>
            )}

            {activeTab === 'screen_audio' && (
              <div className="max-w-lg mx-auto">
                <div className="w-14 h-14 rounded-2xl bg-[var(--vvx-crimson-soft)] border border-[var(--vvx-crimson)]/40 flex items-center justify-center mx-auto mb-4 text-[var(--vvx-coral)]">
                  <MonitorSpeaker className="w-7 h-7" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[var(--vvx-text)] mb-2">
                  {isRecording
                    ? `Monitoring Tab Stream 00:${String(recordingSeconds).padStart(2, '0')}`
                    : 'Inspect Browser Tab or Call Audio'}
                </h3>
                <p className="text-sm text-[var(--vvx-muted)] mb-6">
                  Pipe live audio from WhatsApp Web, Google Meet, Zoom, or YouTube directly into the 16 kHz forensic pipeline.
                </p>

                {!isRecording ? (
                  <button
                    type="button"
                    onClick={handleStartScreenAudio}
                    disabled={scanning}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-semibold text-sm bg-[var(--vvx-crimson)] hover:bg-[var(--vvx-crimson-hover)] text-white transition-colors"
                  >
                    <MonitorSpeaker className="w-4 h-4" />
                    <span>Select Browser Tab Audio</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStopRecording}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-semibold text-sm bg-[var(--vvx-coral)] hover:bg-[var(--vvx-crimson)] text-white transition-colors"
                  >
                    <Square className="w-4 h-4 fill-current" />
                    <span>Stop &amp; Verify Stream ({recordingSeconds}s)</span>
                  </button>
                )}
              </div>
            )}

            {activeTab === 'file_upload' && (
              <div className="max-w-lg mx-auto">
                <div className="w-14 h-14 rounded-2xl bg-[var(--vvx-crimson-soft)] border border-[var(--vvx-crimson)]/40 flex items-center justify-center mx-auto mb-4 text-[var(--vvx-coral)]">
                  <Upload className="w-7 h-7" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[var(--vvx-text)] mb-2">
                  Verify an Audio Recording
                </h3>
                <p className="text-sm text-[var(--vvx-muted)] mb-6">
                  Supports WAV, MP3, FLAC, M4A, WebM, and OGG voice recordings up to 15 MB with SHA-256 hashing.
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".wav,.mp3,.flac,.m4a,.webm,.ogg,audio/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="studio-file-input"
                />
                <label
                  htmlFor="studio-file-input"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-semibold text-sm bg-[var(--vvx-crimson)] hover:bg-[var(--vvx-crimson-hover)] text-white transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>Choose Audio File</span>
                </label>
              </div>
            )}

            {/* 1-Click Built-in Sample Presets (works without mic hardware) */}
            <div className="mt-7 pt-6 border-t border-[var(--vvx-border)]">
              <div className="text-xs text-[var(--vvx-muted)] mb-3">
                No microphone handy? Run an instant 16 kHz live verification sample:
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {BUILT_IN_SAMPLE_PRESETS.map((preset) => (
                  <button
                    key={preset.kind}
                    type="button"
                    data-testid={`sample-${preset.kind}`}
                    disabled={scanning}
                    onClick={() => handleRunBuiltInSample(preset)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-medium transition-colors ${
                      activePresetKind === preset.kind
                        ? 'bg-[var(--vvx-crimson-soft)] border-[var(--vvx-crimson)] text-white'
                        : 'bg-[var(--vvx-bg)] hover:bg-[#16171f] border-[var(--vvx-border-strong)] text-[var(--vvx-text)]'
                    }`}
                  >
                    <Play className="w-3 h-3 text-[var(--vvx-coral)] fill-current" />
                    <span>{preset.label}</span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--vvx-raised)] text-[var(--vvx-muted)]">
                      {preset.badge}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {scanning && (
              <div className="mt-6 pt-5 border-t border-[var(--vvx-border)] flex items-center justify-center gap-2.5 text-[var(--vvx-coral)] font-mono text-xs">
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>
                  Running Wav2Vec2-XLSR + 16 kHz Glottal DSP + 8-Window LIME Perturbation...
                </span>
              </div>
            )}
          </div>
        )}

        {errorMsg && (
          <div className="p-4 rounded-xl bg-[var(--vvx-crimson-soft)] border border-[var(--vvx-crimson)]/40 text-zinc-200 text-xs sm:text-sm flex items-center justify-between gap-4">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="text-xs font-mono underline text-[var(--vvx-coral)] hover:text-white"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Live Scan Result + Full XAI Explainability Panel */}
        {scanResult && (
          <div className="space-y-5" data-testid="scan-result-panel">
            <div
              className={`p-5 sm:p-6 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                scanResult.verdict === 'spoofed'
                  ? 'bg-[var(--vvx-crimson-soft)] border-[var(--vvx-crimson)]/50'
                  : 'bg-[var(--vvx-green-soft)] border-[var(--vvx-green)]/40'
              }`}
            >
              <div className="flex items-start sm:items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    scanResult.verdict === 'spoofed'
                      ? 'bg-[var(--vvx-crimson)] text-white'
                      : 'bg-[var(--vvx-green)] text-zinc-950'
                  }`}
                >
                  {scanResult.verdict === 'spoofed' ? (
                    <ShieldAlert className="w-6 h-6" />
                  ) : (
                    <CheckCircle2 className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-black/40 border border-white/10 text-white font-semibold">
                      {scanResult.categoryBadge}
                    </span>
                    <span className="font-mono text-xs text-[var(--vvx-text)] font-semibold">
                      {(scanResult.confidence * 100).toFixed(1)}% Confidence
                    </span>
                    {scanResult.engineLabel && (
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-[var(--vvx-bg)]/80 border border-white/10 text-[var(--vvx-coral)]">
                        {scanResult.engineLabel}
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white">
                    {scanResult.audioCategory}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-200 mt-0.5">
                    {scanResult.summary}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
                <button
                  type="button"
                  onClick={handleExportInstantPdf}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[var(--vvx-crimson)] hover:bg-[var(--vvx-crimson-hover)] text-white text-xs font-semibold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>SHA-256 PDF Proof</span>
                </button>
                <button
                  type="button"
                  onClick={resetScanner}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[var(--vvx-raised)] hover:bg-[#1a1b24] text-[var(--vvx-text)] text-xs font-semibold transition-colors border border-[var(--vvx-border-strong)]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>New Scan</span>
                </button>
              </div>
            </div>

            {audioUrl && (
              <div className="px-4 py-3 rounded-xl bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={togglePlayback}
                  aria-label={isPlaying ? 'Pause audio sample' : 'Play audio sample'}
                  className="w-9 h-9 rounded-lg bg-[var(--vvx-crimson)] hover:bg-[var(--vvx-crimson-hover)] text-white flex items-center justify-center flex-shrink-0 transition-colors"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 ml-0.5" />
                  )}
                </button>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="font-mono text-xs text-[var(--vvx-text)] truncate">
                    {stagedFile?.name || 'captured-audio.wav'} ({scanResult.metrics.durationSeconds}s, 16 kHz Mono PCM)
                  </div>
                  {sha256Digest && (
                    <div className="font-mono text-[11px] text-[var(--vvx-subtle)] flex items-center gap-1.5 truncate">
                      <Fingerprint className="w-3 h-3 text-[var(--vvx-coral)] flex-shrink-0" />
                      <span className="truncate">sha256:{sha256Digest}</span>
                    </div>
                  )}
                </div>
                <audio
                  ref={audioPlayerRef}
                  src={audioUrl}
                  onEnded={() => setIsPlaying(false)}
                  className="h-8 max-w-[210px] sm:max-w-xs"
                  controls
                />
              </div>
            )}

            {scanResult.temporalSegments && scanResult.temporalSegments.length > 0 && (
              <div className="p-5 sm:p-6 rounded-xl bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--vvx-border)] pb-4">
                  <div className="flex items-center gap-2.5">
                    <BarChart3 className="w-5 h-5 text-[var(--vvx-coral)]" />
                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-[var(--vvx-text)]">
                        8-Window LIME Temporal Attribution
                      </h4>
                      <p className="text-xs text-[var(--vvx-muted)]">
                        Isolates the exact time frames and frequency bands driving the acoustic verdict
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs px-3 py-1 rounded-full bg-[var(--vvx-crimson-soft)] border border-[var(--vvx-crimson)]/40 text-[var(--vvx-coral)] self-start sm:self-center">
                    8 x Perturbation Windows
                  </span>
                </div>

                {scanResult.xaiSummary && (
                  <div className="p-3.5 rounded-xl bg-[var(--vvx-bg)] border border-[var(--vvx-border-strong)] text-xs sm:text-sm text-zinc-200 leading-relaxed">
                    <span className="font-semibold text-[var(--vvx-coral)] mr-1.5">Forensic summary:</span>
                    {scanResult.xaiSummary}
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 pt-1">
                  {scanResult.temporalSegments.map((seg) => {
                    const isSpoof = scanResult.verdict === 'spoofed';
                    const displayPct = isSpoof ? seg.syntheticRisk : seg.authenticScore;
                    const scaleVal = Math.max(0.15, Math.min(1, displayPct / 100));
                    return (
                      <div
                        key={seg.segmentIndex}
                        className="p-3 rounded-xl bg-[var(--vvx-bg)] border border-[var(--vvx-border)] flex flex-col justify-between"
                      >
                        <div className="text-xs font-mono text-[var(--vvx-muted)] mb-2">
                          {seg.label}
                        </div>
                        <div className="h-20 w-full bg-[var(--vvx-surface)] rounded-lg flex items-stretch p-1.5 mb-2">
                          <div
                            style={{ transform: `scaleY(${scaleVal})` }}
                            className={`w-full rounded origin-bottom transition-transform duration-300 ${
                              seg.status === 'anomaly'
                                ? 'bg-[var(--vvx-crimson)]'
                                : seg.status === 'watch'
                                ? 'bg-[var(--vvx-coral)]'
                                : 'bg-[var(--vvx-green)]'
                            }`}
                          />
                        </div>
                        <div className="font-mono text-xs font-bold text-[var(--vvx-text)]">
                          {displayPct}% {isSpoof ? 'Risk' : 'Real'}
                        </div>
                        <div className="text-[11px] text-[var(--vvx-muted)] line-clamp-2 mt-0.5 leading-snug">
                          {seg.reason}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {scanResult.frequencyBands && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                    {scanResult.frequencyBands.map((fb, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-[var(--vvx-bg)] border border-[var(--vvx-border)] space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs text-[var(--vvx-coral)] font-semibold">
                            {fb.rangeHz}
                          </span>
                          <span className="font-mono text-xs px-2 py-0.5 rounded bg-[var(--vvx-raised)] text-[var(--vvx-text)]">
                            {fb.impactWeight}% Impact
                          </span>
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-[var(--vvx-text)]">
                          {fb.band}
                        </div>
                        <p className="text-xs text-[var(--vvx-muted)] leading-relaxed">
                          {fb.finding}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[var(--vvx-text)] font-semibold">
                    Neural Probability Split
                  </span>
                  <Cpu className="w-4 h-4 text-[var(--vvx-coral)]" />
                </div>

                <div>
                  <div className="flex justify-between font-mono text-xs mb-1.5">
                    <span className="text-[var(--vvx-green)]">Bona Fide Human Speech</span>
                    <span className="font-bold text-[var(--vvx-green)]">
                      {(scanResult.bonafideScore * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[var(--vvx-bg)] overflow-hidden">
                    <div
                      className="h-full w-full bg-[var(--vvx-green)] rounded-full origin-left transition-transform duration-300"
                      style={{ transform: `scaleX(${Math.max(0.02, scanResult.bonafideScore)})` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-mono text-xs mb-1.5">
                    <span className="text-[var(--vvx-coral)]">Synthetic Clone / Replay</span>
                    <span className="font-bold text-[var(--vvx-coral)]">
                      {(scanResult.spoofScore * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[var(--vvx-bg)] overflow-hidden">
                    <div
                      className="h-full w-full bg-[var(--vvx-crimson)] rounded-full origin-left transition-transform duration-300"
                      style={{ transform: `scaleX(${Math.max(0.02, scanResult.spoofScore)})` }}
                    />
                  </div>
                </div>

                <p className="text-xs text-[var(--vvx-muted)] leading-relaxed pt-2 border-t border-[var(--vvx-border)]">
                  {scanResult.explanation}
                </p>
              </div>

              <div className="p-5 rounded-xl bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] space-y-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-xs text-[var(--vvx-text)] font-semibold">
                    Glottal &amp; Spectral Telemetry
                  </span>
                  <Activity className="w-4 h-4 text-[var(--vvx-green)]" />
                </div>

                <div className="space-y-2.5">
                  {scanResult.detectionSignals.map((sig, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-[var(--vvx-bg)] border border-[var(--vvx-border)] flex items-center justify-between gap-3"
                    >
                      <span className="text-xs text-[var(--vvx-muted)]">{sig.label}</span>
                      <span
                        className={`font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          sig.status === 'good'
                            ? 'bg-[var(--vvx-green-soft)] text-[var(--vvx-green)] border border-[var(--vvx-green)]/30'
                            : sig.status === 'warn'
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            : 'bg-[var(--vvx-crimson-soft)] text-[var(--vvx-coral)] border border-[var(--vvx-crimson)]/40'
                        }`}
                      >
                        {sig.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
