export type BuiltInSampleKind = 'ai_clone' | 'human_live' | 'speaker_replay';

export interface SamplePresetMeta {
  kind: BuiltInSampleKind;
  label: string;
  fileName: string;
  captureMode: 'microphone' | 'screen_audio' | 'file_upload';
  badge: string;
}

export const BUILT_IN_SAMPLE_PRESETS: SamplePresetMeta[] = [
  {
    kind: 'ai_clone',
    label: 'Synthetic Voice Clone',
    fileName: 'sample-elevenlabs-clone-16k.wav',
    captureMode: 'file_upload',
    badge: 'TTS / CLONE',
  },
  {
    kind: 'human_live',
    label: 'Live Human Speech',
    fileName: 'sample-live-human-mic-16k.wav',
    captureMode: 'microphone',
    badge: 'BONA FIDE',
  },
  {
    kind: 'speaker_replay',
    label: 'Speaker Replay Attack',
    fileName: 'sample-speaker-replay-16k.wav',
    captureMode: 'screen_audio',
    badge: 'REPLAY / VC',
  },
];

function writeWavHeader(view: DataView, sampleRate: number, numSamples: number): void {
  const dataBytes = numSamples * 2;
  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(36, 'data');
  view.setUint32(40, dataBytes, true);
}

/**
 * Synthesizes a deterministic 2.4-second 16 kHz 16-bit mono RIFF/WAVE buffer
 * matching the physical glottal and spectral characteristics of each voice class.
 */
export function generateSampleWavBuffer(
  kind: BuiltInSampleKind,
  sampleRate: number = 16000
): ArrayBuffer {
  const durationSec = 2.4;
  const numSamples = Math.floor(sampleRate * durationSec);
  const frameSize = Math.max(160, Math.round(sampleRate * 0.025));
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);
  writeWavHeader(view, sampleRate, numSamples);

  let phase = 0;
  let phase2 = 0;
  let phaseHf1 = 0;
  let phaseHf2 = 0;

  for (let i = 0; i < numSamples; i++) {
    const frameIdx = Math.floor(i / frameSize);
    const t = i / sampleRate;
    let sample = 0;

    if (kind === 'ai_clone') {
      // Hyper-stabilized neural TTS pitch period & compressed dynamic envelope
      const f0 = 160.0;
      phase += (2 * Math.PI * f0) / sampleRate;
      const raw =
        0.78 * Math.sin(phase) +
        0.16 * Math.sin(2 * phase + 0.3) +
        0.06 * Math.sin(3 * phase);
      const env = 0.56 + 0.03 * Math.sin(2 * Math.PI * 2.5 * t);
      sample = Math.tanh(raw * 1.45) * env;
    } else if (kind === 'speaker_replay') {
      // Compressed loudspeaker replay with upper-band vocoder & transducer harmonics
      const f0 = 158.0;
      phase += (2 * Math.PI * f0) / sampleRate;
      phaseHf1 += (2 * Math.PI * 3600.0) / sampleRate;
      phaseHf2 += (2 * Math.PI * 5400.0) / sampleRate;
      const raw =
        0.52 * Math.sin(phase) +
        0.34 * Math.sin(phaseHf1) +
        0.26 * Math.sin(phaseHf2);
      sample = Math.tanh(raw * 1.6) * 0.55;
    } else {
      // Live human speech: organic glottal F0 micro-jitter, syllable cadence, and plosive crest
      const intonation = 148.0 + 18.0 * Math.sin(frameIdx * 0.42);
      const microJitter = (frameIdx % 2 === 0 ? 1 : -1) * 2.6 + ((frameIdx * 7) % 5 - 2) * 0.8;
      const f0 = intonation + microJitter;

      phase += (2 * Math.PI * f0) / sampleRate;
      phase2 += (2 * Math.PI * f0 * 2.01) / sampleRate;

      const syllableCycle = frameIdx % 16;
      let syllableEnv = 0.34;
      if (syllableCycle === 0 || syllableCycle === 1) {
        // Brief inter-word breath pause
        syllableEnv = 0.03;
      } else if (syllableCycle === 2) {
        // Plosive onset burst for natural human crest factor
        const localPos = (i % frameSize) / frameSize;
        syllableEnv = localPos < 0.28 ? 0.92 : 0.48;
      } else if (syllableCycle <= 9) {
        syllableEnv = 0.52 + 0.14 * Math.sin(syllableCycle * 0.6);
      } else {
        syllableEnv = 0.22;
      }

      const glottalWave =
        0.66 * Math.sin(phase) +
        0.24 * Math.sin(phase2) +
        0.10 * Math.sin(3 * phase + 0.4);
      sample = glottalWave * syllableEnv;
    }

    const clamped = Math.max(-0.98, Math.min(0.98, sample));
    view.setInt16(44 + i * 2, Math.round(clamped * 32767), true);
  }

  return buffer;
}
