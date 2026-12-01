export type CaptureMode = 'microphone' | 'screen_audio' | 'file_upload';

export interface AcousticMetrics {
  durationSeconds: number;
  rmsEnergy: number;
  peakAmplitude: number;
  crestFactor: number;
  zeroCrossingRate: number;
  zcrVariance: number;
  energyVariance: number;
  silenceRatio: number;
  pitchJitterEstimate: number;
  highFreqRatio: number;
  captureMode: CaptureMode;
}

export interface WavChunkInfo {
  audioFormat: number;
  numChannels: number;
  sampleRate: number;
  bitsPerSample: number;
  dataOffset: number;
  dataByteLength: number;
}

export interface WavAnalysisResult {
  metrics: AcousticMetrics;
  rawSamples: Float32Array;
  isWav: boolean;
  sampleRate: number;
}

export interface WavBiometricSummary {
  crestFactor: number;
  energyVariance: number;
  pitchJitter: number;
}

export const SUPPORTED_AUDIO_EXTENSIONS = [
  '.wav',
  '.flac',
  '.mp3',
  '.m4a',
  '.webm',
  '.ogg',
] as const;

const AUDIO_MIME_BY_EXTENSION: Record<string, string> = {
  '.wav': 'audio/wav',
  '.flac': 'audio/flac',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.webm': 'audio/webm',
  '.ogg': 'audio/ogg',
};

const DEFAULT_FALLBACK_METRICS: Omit<AcousticMetrics, 'captureMode'> = {
  durationSeconds: 1.0,
  rmsEnergy: 0.05,
  peakAmplitude: 0.5,
  crestFactor: 3.4,
  zeroCrossingRate: 0.08,
  zcrVariance: 0.002,
  energyVariance: 0.45,
  silenceRatio: 0.15,
  pitchJitterEstimate: 0.024,
  highFreqRatio: 0.12,
};

export function getAudioExtension(fileName: string): string {
  const lower = (fileName || '').trim().toLowerCase();
  const dotIdx = lower.lastIndexOf('.');
  return dotIdx >= 0 ? lower.slice(dotIdx) : '';
}

export function getAudioMimeType(fileName: string): string {
  const ext = getAudioExtension(fileName);
  return AUDIO_MIME_BY_EXTENSION[ext] ?? 'audio/wav';
}

export function isSupportedAudioFileName(fileName: string): boolean {
  const ext = getAudioExtension(fileName);
  return (SUPPORTED_AUDIO_EXTENSIONS as readonly string[]).includes(ext);
}

/**
 * Preserves any supported audio file extension and MIME type when forwarding
 * uploads to the FastAPI inference backend instead of forcing `.wav`.
 */
export function resolveForwardAudioMeta(
  fileName: string,
  fallbackMimeType?: string
): { safeName: string; mimeType: string } {
  const trimmed = (fileName || '').trim();
  const ext = getAudioExtension(trimmed);

  if ((SUPPORTED_AUDIO_EXTENSIONS as readonly string[]).includes(ext)) {
    const cleanBase = trimmed.slice(0, -ext.length).replace(/[^a-zA-Z0-9._-]/g, '_') || 'audio';
    return {
      safeName: `${cleanBase}${ext}`,
      mimeType: AUDIO_MIME_BY_EXTENSION[ext] ?? fallbackMimeType ?? 'audio/wav',
    };
  }

  const cleanBase = trimmed.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9._-]/g, '_') || 'audio';
  return {
    safeName: `${cleanBase}.wav`,
    mimeType: 'audio/wav',
  };
}

export function validateAudioUpload(
  file: { name?: string; size?: number; type?: string } | null | undefined,
  maxBytes: number
): { valid: true } | { valid: false; status: number; error: string } {
  if (!file) {
    return { valid: false, status: 400, error: 'No audio file provided.' };
  }

  const size = typeof file.size === 'number' ? file.size : 0;
  if (size <= 0) {
    return { valid: false, status: 400, error: 'Uploaded audio file is empty.' };
  }

  if (maxBytes > 0 && size > maxBytes) {
    const maxMb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10;
    return {
      valid: false,
      status: 413,
      error: `Audio file exceeds the maximum allowed size of ${maxMb}MB.`,
    };
  }

  const name = (file.name || '').trim();
  const mime = (file.type || '').trim().toLowerCase();
  const isUnnamedAudioBlob = name.toLowerCase() === 'blob' && mime.startsWith('audio/');
  if (name && !isUnnamedAudioBlob && !isSupportedAudioFileName(name)) {
    return {
      valid: false,
      status: 400,
      error: `Unsupported audio format. Supported formats: ${SUPPORTED_AUDIO_EXTENSIONS.join(', ')}.`,
    };
  }

  return { valid: true };
}

/**
 * Parses a percentage string (e.g. "87.50%") or numeric value into a clamped [0, 1] probability.
 * Returns `fallback` when the input is missing, empty, or non-finite.
 */
export function parsePercentScore(value: unknown, fallback: number): number {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return fallback;
    const normalized = value > 1 ? value / 100 : value;
    return Math.min(1, Math.max(0, normalized));
  }

  if (typeof value === 'string') {
    const cleaned = value.trim();
    if (!cleaned) return fallback;
    const isPercent = cleaned.endsWith('%');
    const numeric = Number.parseFloat(cleaned.replace(/%$/, ''));
    if (!Number.isFinite(numeric)) return fallback;
    const normalized = isPercent || numeric > 1 ? numeric / 100 : numeric;
    return Math.min(1, Math.max(0, normalized));
  }

  return fallback;
}

/**
 * Parses RIFF/WAVE chunks properly so WAV files with metadata chunks
 * (`LIST`, `JUNK`, `bext`, `fact`, etc.) before `data` are decoded accurately.
 */
export function parseWavChunkInfo(buffer: Buffer): WavChunkInfo | null {
  if (
    buffer.length < 44 ||
    buffer.toString('ascii', 0, 4) !== 'RIFF' ||
    buffer.toString('ascii', 8, 12) !== 'WAVE'
  ) {
    return null;
  }

  let audioFormat: number | null = null;
  let numChannels: number | null = null;
  let sampleRate: number | null = null;
  let bitsPerSample: number | null = null;
  let dataOffset: number | null = null;
  let dataByteLength = 0;

  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const chunkId = buffer.toString('ascii', offset, offset + 4);
    const chunkSize = buffer.readUInt32LE(offset + 4);
    const chunkDataStart = offset + 8;

    if (chunkId === 'fmt ' && chunkSize >= 16 && chunkDataStart + 16 <= buffer.length) {
      audioFormat = buffer.readUInt16LE(chunkDataStart);
      numChannels = buffer.readUInt16LE(chunkDataStart + 2);
      sampleRate = buffer.readUInt32LE(chunkDataStart + 4);
      bitsPerSample = buffer.readUInt16LE(chunkDataStart + 14);
    } else if (chunkId === 'data') {
      dataOffset = chunkDataStart;
      dataByteLength = Math.max(0, Math.min(chunkSize, buffer.length - chunkDataStart));
      break;
    }

    const paddedSize = chunkSize + (chunkSize % 2);
    const nextOffset = chunkDataStart + paddedSize;
    if (nextOffset <= offset || nextOffset > buffer.length) {
      break;
    }
    offset = nextOffset;
  }

  if (
    audioFormat === null ||
    numChannels === null ||
    sampleRate === null ||
    bitsPerSample === null ||
    dataOffset === null ||
    numChannels <= 0 ||
    sampleRate <= 0 ||
    dataByteLength <= 0
  ) {
    return null;
  }

  return {
    audioFormat,
    numChannels,
    sampleRate,
    bitsPerSample,
    dataOffset,
    dataByteLength,
  };
}

function decodeMonoSamples(buffer: Buffer, wav: WavChunkInfo): Float32Array | null {
  const bytesPerSample = wav.bitsPerSample / 8;
  if (!Number.isInteger(bytesPerSample) || bytesPerSample <= 0) {
    return null;
  }

  const isPcm16 = wav.audioFormat === 1 && wav.bitsPerSample === 16;
  const isPcm8 = wav.audioFormat === 1 && wav.bitsPerSample === 8;
  const isFloat32 = wav.audioFormat === 3 && wav.bitsPerSample === 32;
  if (!isPcm16 && !isPcm8 && !isFloat32) {
    return null;
  }

  const blockAlign = bytesPerSample * wav.numChannels;
  const frameCount = Math.floor(wav.dataByteLength / blockAlign);
  if (frameCount <= 0) {
    return null;
  }

  const samples = new Float32Array(frameCount);
  for (let i = 0; i < frameCount; i++) {
    const frameOffset = wav.dataOffset + i * blockAlign;
    let channelSum = 0;
    for (let ch = 0; ch < wav.numChannels; ch++) {
      const sampleOffset = frameOffset + ch * bytesPerSample;
      if (isPcm16) {
        channelSum += buffer.readInt16LE(sampleOffset) / 32768.0;
      } else if (isFloat32) {
        const val = buffer.readFloatLE(sampleOffset);
        channelSum += Number.isFinite(val) ? Math.max(-1, Math.min(1, val)) : 0;
      } else {
        channelSum += (buffer.readUInt8(sampleOffset) - 128) / 128.0;
      }
    }
    samples[i] = channelSum / wav.numChannels;
  }

  return samples;
}

export function analyzeWavBuffer(
  buffer: Buffer,
  captureMode: CaptureMode
): WavAnalysisResult {
  const wav = parseWavChunkInfo(buffer);
  const samples = wav ? decodeMonoSamples(buffer, wav) : null;

  if (!wav || !samples || samples.length <= 160) {
    return {
      metrics: {
        ...DEFAULT_FALLBACK_METRICS,
        captureMode,
      },
      rawSamples: new Float32Array(16000),
      isWav: false,
      sampleRate: 16000,
    };
  }

  const sampleRate = wav.sampleRate;
  const sampleCount = samples.length;
  let sumSq = 0;
  let peak = 0;
  let zeroCrossings = 0;

  for (let i = 0; i < sampleCount; i++) {
    const v = samples[i];
    sumSq += v * v;
    const absV = Math.abs(v);
    if (absV > peak) peak = absV;
    if (
      i > 0 &&
      ((v >= 0 && samples[i - 1] < 0) || (v < 0 && samples[i - 1] >= 0))
    ) {
      zeroCrossings++;
    }
  }

  const rmsEnergy = Math.sqrt(sumSq / sampleCount);
  const crestFactor = rmsEnergy > 1e-6 ? peak / rmsEnergy : 1;
  const zeroCrossingRate = zeroCrossings / (sampleCount - 1);

  // Scale 25ms frame & autocorrelation lag bounds to the WAV's actual sample rate
  // (at 16 kHz this matches frameSize=400, corrWindow=200, minLag=48, maxLag=190)
  const frameSize = Math.max(160, Math.round(sampleRate * 0.025));
  const minLag = Math.max(12, Math.round(sampleRate / 333.333));
  const maxLag = Math.min(frameSize - 2, Math.max(minLag + 1, Math.round(sampleRate / 84.21)));
  const corrWindow = Math.max(16, Math.min(Math.round(frameSize / 2), frameSize - maxLag));
  const numFrames = Math.max(1, Math.floor(sampleCount / frameSize));

  const frameEnergies: number[] = [];
  const frameZcrs: number[] = [];
  const pitchPeriods: number[] = [];
  let silentFrames = 0;
  let highFreqEnergySum = 0;
  let totalEnergySum = 0;
  const silenceThreshold = Math.max(rmsEnergy * 0.18, 0.004);
  const firstZeroSearchStart = Math.max(4, Math.round(minLag / 4));
  const firstZeroSearchEnd = Math.min(maxLag, Math.round(minLag * 2));
  const maxOctaveDiff = Math.max(8, Math.round((28 * sampleRate) / 16000));

  for (let f = 0; f < numFrames; f++) {
    const offset = f * frameSize;
    let fSq = 0;
    let fZcr = 0;
    let diffSq = 0;

    for (let i = 0; i < frameSize; i++) {
      const s = samples[offset + i];
      fSq += s * s;
      if (i > 0) {
        const prev = samples[offset + i - 1];
        if ((s >= 0 && prev < 0) || (s < 0 && prev >= 0)) fZcr++;
        const d = s - prev;
        diffSq += d * d;
      }
    }

    const fRms = Math.sqrt(fSq / frameSize);
    frameEnergies.push(fRms);
    frameZcrs.push(fZcr / frameSize);
    highFreqEnergySum += diffSq;
    totalEnergySum += fSq + 1e-9;

    if (fRms < silenceThreshold) {
      silentFrames++;
    } else if (fRms > rmsEnergy * 0.35 && offset + corrWindow + maxLag <= sampleCount) {
      let e0 = 0;
      for (let i = 0; i < corrWindow; i += 2) {
        const x0 = samples[offset + i];
        e0 += x0 * x0;
      }
      if (e0 > 1e-7) {
        let searchStart = minLag;
        for (let l0 = firstZeroSearchStart; l0 < firstZeroSearchEnd; l0 += 2) {
          let c0 = 0;
          for (let i = 0; i < corrWindow; i += 2) {
            c0 += samples[offset + i] * samples[offset + i + l0];
          }
          if (c0 <= 0.2 * e0) {
            searchStart = Math.max(minLag, l0);
            break;
          }
        }

        let bestLag = 0;
        let bestNormCorr = -1.0;
        for (let lag = searchStart; lag <= maxLag; lag++) {
          let corr = 0;
          let eLag = 0;
          for (let i = 0; i < corrWindow; i += 2) {
            const x0 = samples[offset + i];
            const xl = samples[offset + i + lag];
            corr += x0 * xl;
            eLag += xl * xl;
          }
          const normCorr = corr / Math.sqrt(e0 * eLag + 1e-9);
          if (normCorr > bestNormCorr) {
            bestNormCorr = normCorr;
            bestLag = lag;
          }
        }
        if (bestLag > 0 && bestNormCorr >= 0.32) {
          pitchPeriods.push(bestLag);
        }
      }
    }
  }

  const meanEnergy =
    frameEnergies.reduce((a, b) => a + b, 0) / frameEnergies.length;
  const energyVariance =
    frameEnergies.reduce((acc, v) => acc + Math.pow(v - meanEnergy, 2), 0) /
    (frameEnergies.length * Math.max(meanEnergy * meanEnergy, 1e-6));

  const meanZcr = frameZcrs.reduce((a, b) => a + b, 0) / frameZcrs.length;
  const zcrVariance =
    frameZcrs.reduce((acc, v) => acc + Math.pow(v - meanZcr, 2), 0) /
    frameZcrs.length;

  let pitchJitterEstimate = 0.018;
  if (pitchPeriods.length > 3) {
    let diffSum = 0;
    let periodSum = 0;
    let validPairs = 0;
    for (let i = 1; i < pitchPeriods.length; i++) {
      const diff = Math.abs(pitchPeriods[i] - pitchPeriods[i - 1]);
      if (diff <= maxOctaveDiff) {
        diffSum += diff;
        periodSum += pitchPeriods[i];
        validPairs++;
      }
    }
    if (validPairs > 0 && periodSum > 0) {
      const avgPeriod = periodSum / validPairs;
      pitchJitterEstimate = Math.min(0.095, diffSum / (validPairs * avgPeriod));
    }
  }

  return {
    metrics: {
      durationSeconds: Number((sampleCount / sampleRate).toFixed(2)),
      rmsEnergy: Number(rmsEnergy.toFixed(5)),
      peakAmplitude: Number(peak.toFixed(4)),
      crestFactor: Number(crestFactor.toFixed(3)),
      zeroCrossingRate: Number(zeroCrossingRate.toFixed(4)),
      zcrVariance: Number(zcrVariance.toFixed(5)),
      energyVariance: Number(energyVariance.toFixed(4)),
      silenceRatio: Number((silentFrames / numFrames).toFixed(3)),
      pitchJitterEstimate: Number(pitchJitterEstimate.toFixed(4)),
      highFreqRatio: Number(
        Math.min(1, highFreqEnergySum / Math.max(totalEnergySum, 1e-6)).toFixed(4)
      ),
      captureMode,
    },
    rawSamples: samples,
    isWav: true,
    sampleRate,
  };
}

/**
 * Lightweight biometric summary helper used by background AssistX parsing.
 * Returns null for non-WAV or very short (<800 sample) audio buffers.
 */
export function inspectWavBiometrics(audioBuffer: Buffer): WavBiometricSummary | null {
  const analyzed = analyzeWavBuffer(audioBuffer, 'file_upload');
  if (!analyzed.isWav || analyzed.rawSamples.length < 800) {
    return null;
  }
  return {
    crestFactor: analyzed.metrics.crestFactor,
    energyVariance: analyzed.metrics.energyVariance,
    pitchJitter: analyzed.metrics.pitchJitterEstimate,
  };
}

function readFiniteInRange(
  record: Record<string, unknown>,
  key: string,
  min: number,
  max: number
): number | null {
  const val = record[key];
  if (typeof val !== 'number' || !Number.isFinite(val)) return null;
  if (val < min || val > max) return null;
  return val;
}

/**
 * Strictly validates client-submitted acoustic telemetry JSON so malformed or
 * NaN fields can never crash server-side scoring or `.toFixed()` formatting.
 */
export function parseClientAcousticFeatures(
  rawJson: string | null | undefined,
  captureMode: CaptureMode
): AcousticMetrics | null {
  if (!rawJson) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return null;
  }

  const record = parsed as Record<string, unknown>;
  const durationSeconds = readFiniteInRange(record, 'durationSeconds', 0.01, 3600);
  const rmsEnergy = readFiniteInRange(record, 'rmsEnergy', 0, 10);
  const peakAmplitude = readFiniteInRange(record, 'peakAmplitude', 0, 10);
  const crestFactor = readFiniteInRange(record, 'crestFactor', 0, 100);
  const zeroCrossingRate = readFiniteInRange(record, 'zeroCrossingRate', 0, 1);
  const zcrVariance = readFiniteInRange(record, 'zcrVariance', 0, 1);
  const energyVariance = readFiniteInRange(record, 'energyVariance', 0, 100);
  const silenceRatio = readFiniteInRange(record, 'silenceRatio', 0, 1);
  const pitchJitterEstimate = readFiniteInRange(record, 'pitchJitterEstimate', 0, 1);
  const highFreqRatio = readFiniteInRange(record, 'highFreqRatio', 0, 10);

  if (
    durationSeconds === null ||
    rmsEnergy === null ||
    peakAmplitude === null ||
    crestFactor === null ||
    zeroCrossingRate === null ||
    zcrVariance === null ||
    energyVariance === null ||
    silenceRatio === null ||
    pitchJitterEstimate === null ||
    highFreqRatio === null
  ) {
    return null;
  }

  return {
    durationSeconds,
    rmsEnergy,
    peakAmplitude,
    crestFactor,
    zeroCrossingRate,
    zcrVariance,
    energyVariance,
    silenceRatio,
    pitchJitterEstimate,
    highFreqRatio,
    captureMode,
  };
}
