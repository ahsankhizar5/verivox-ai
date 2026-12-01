import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  analyzeWavBuffer,
  inspectWavBiometrics,
  parseClientAcousticFeatures,
  parsePercentScore,
  parseWavChunkInfo,
  resolveForwardAudioMeta,
  validateAudioUpload,
} from '@/lib/analysis/audioBiometrics';

function buildTestWavBuffer(options: {
  sampleRate?: number;
  numChannels?: number;
  bitsPerSample?: number;
  durationSec?: number;
  includeMetadataChunks?: boolean;
  frequencyHz?: number;
} = {}): Buffer {
  const sampleRate = options.sampleRate ?? 16000;
  const numChannels = options.numChannels ?? 1;
  const bitsPerSample = options.bitsPerSample ?? 16;
  const durationSec = options.durationSec ?? 0.5;
  const frequencyHz = options.frequencyHz ?? 180;
  const frameCount = Math.floor(sampleRate * durationSec);
  const bytesPerSample = bitsPerSample / 8;
  const dataByteLength = frameCount * numChannels * bytesPerSample;

  const fmtChunk = Buffer.alloc(24);
  fmtChunk.write('fmt ', 0, 4, 'ascii');
  fmtChunk.writeUInt32LE(16, 4);
  fmtChunk.writeUInt16LE(1, 8); // PCM
  fmtChunk.writeUInt16LE(numChannels, 10);
  fmtChunk.writeUInt32LE(sampleRate, 12);
  fmtChunk.writeUInt32LE(sampleRate * numChannels * bytesPerSample, 16);
  fmtChunk.writeUInt16LE(numChannels * bytesPerSample, 20);
  fmtChunk.writeUInt16LE(bitsPerSample, 22);

  const extraChunks: Buffer[] = [];
  if (options.includeMetadataChunks) {
    // Odd-length JUNK chunk tests RIFF 2-byte word alignment padding
    const junkPayload = Buffer.from('VERIVOX_META_ODD!', 'ascii'); // 17 bytes
    const junkChunk = Buffer.alloc(8 + junkPayload.length + 1);
    junkChunk.write('JUNK', 0, 4, 'ascii');
    junkChunk.writeUInt32LE(junkPayload.length, 4);
    junkPayload.copy(junkChunk, 8);
    extraChunks.push(junkChunk);

    const listPayload = Buffer.from('INFOINAM\x04\x00\x00\x00test', 'ascii');
    const listChunk = Buffer.alloc(8 + listPayload.length);
    listChunk.write('LIST', 0, 4, 'ascii');
    listChunk.writeUInt32LE(listPayload.length, 4);
    listPayload.copy(listChunk, 8);
    extraChunks.push(listChunk);
  }

  const dataHeader = Buffer.alloc(8);
  dataHeader.write('data', 0, 4, 'ascii');
  dataHeader.writeUInt32LE(dataByteLength, 4);

  const pcm = Buffer.alloc(dataByteLength);
  for (let i = 0; i < frameCount; i++) {
    const t = i / sampleRate;
    // Slight amplitude modulation for realistic voiced envelope
    const env = 0.5 + 0.4 * Math.sin(2 * Math.PI * 3.5 * t);
    const val = Math.max(-1, Math.min(1, env * Math.sin(2 * Math.PI * frequencyHz * t)));
    const int16 = Math.round(val * 32767);
    for (let ch = 0; ch < numChannels; ch++) {
      pcm.writeInt16LE(int16, (i * numChannels + ch) * 2);
    }
  }

  const body = Buffer.concat([fmtChunk, ...extraChunks, dataHeader, pcm]);
  const riffHeader = Buffer.alloc(12);
  riffHeader.write('RIFF', 0, 4, 'ascii');
  riffHeader.writeUInt32LE(4 + body.length, 4);
  riffHeader.write('WAVE', 8, 4, 'ascii');

  return Buffer.concat([riffHeader, body]);
}

describe('audioBiometrics WAV chunk parsing and DSP', () => {
  it('parses canonical 44-byte WAV headers and extracts accurate duration', () => {
    const wav = buildTestWavBuffer({ sampleRate: 16000, durationSec: 0.5 });
    const info = parseWavChunkInfo(wav);

    assert.ok(info);
    assert.equal(info.audioFormat, 1);
    assert.equal(info.numChannels, 1);
    assert.equal(info.sampleRate, 16000);
    assert.equal(info.bitsPerSample, 16);
    assert.equal(info.dataOffset, 44);

    const analyzed = analyzeWavBuffer(wav, 'microphone');
    assert.equal(analyzed.isWav, true);
    assert.equal(analyzed.metrics.durationSeconds, 0.5);
    assert.ok(analyzed.metrics.rmsEnergy > 0.1);
    assert.ok(analyzed.metrics.crestFactor > 1.2);
  });

  it('skips odd-sized JUNK and LIST metadata chunks before the data chunk', () => {
    const plainWav = buildTestWavBuffer({ sampleRate: 16000, durationSec: 0.5 });
    const metaWav = buildTestWavBuffer({
      sampleRate: 16000,
      durationSec: 0.5,
      includeMetadataChunks: true,
    });

    const info = parseWavChunkInfo(metaWav);
    assert.ok(info);
    assert.ok(info.dataOffset > 44);

    const plainAnalysis = analyzeWavBuffer(plainWav, 'file_upload');
    const metaAnalysis = analyzeWavBuffer(metaWav, 'file_upload');
    assert.equal(metaAnalysis.isWav, true);
    assert.equal(metaAnalysis.metrics.durationSeconds, plainAnalysis.metrics.durationSeconds);
    assert.equal(metaAnalysis.metrics.rmsEnergy, plainAnalysis.metrics.rmsEnergy);
    assert.equal(metaAnalysis.metrics.crestFactor, plainAnalysis.metrics.crestFactor);
  });

  it('handles stereo 48kHz WAV files with accurate duration and mono downmix', () => {
    const stereo48k = buildTestWavBuffer({
      sampleRate: 48000,
      numChannels: 2,
      durationSec: 0.25,
    });
    const analyzed = analyzeWavBuffer(stereo48k, 'file_upload');

    assert.equal(analyzed.isWav, true);
    assert.equal(analyzed.sampleRate, 48000);
    assert.equal(analyzed.metrics.durationSeconds, 0.25);
    assert.equal(analyzed.rawSamples.length, 12000);
  });

  it('does not misparse non-WAV compressed bytes as PCM audio', () => {
    const fakeMp3 = Buffer.from('ID3\x03\x00\x00\x00\x00\x00\x20' + 'A'.repeat(2048), 'binary');
    assert.equal(parseWavChunkInfo(fakeMp3), null);
    assert.equal(inspectWavBiometrics(fakeMp3), null);

    const analyzed = analyzeWavBuffer(fakeMp3, 'file_upload');
    assert.equal(analyzed.isWav, false);
  });
});

describe('audioBiometrics upload validation, MIME preservation, and score parsing', () => {
  it('preserves supported non-WAV audio extensions and MIME types', () => {
    assert.deepEqual(resolveForwardAudioMeta('call_clip.mp3'), {
      safeName: 'call_clip.mp3',
      mimeType: 'audio/mpeg',
    });
    assert.deepEqual(resolveForwardAudioMeta('voice note.m4a'), {
      safeName: 'voice_note.m4a',
      mimeType: 'audio/mp4',
    });
    assert.deepEqual(resolveForwardAudioMeta('stream.webm'), {
      safeName: 'stream.webm',
      mimeType: 'audio/webm',
    });
    assert.deepEqual(resolveForwardAudioMeta('recording.unknown'), {
      safeName: 'recording.wav',
      mimeType: 'audio/wav',
    });
  });

  it('validates missing, empty, oversized, and unsupported audio uploads', () => {
    const maxBytes = 15 * 1024 * 1024;
    assert.equal(validateAudioUpload(null, maxBytes).valid, false);

    const empty = validateAudioUpload({ name: 'test.wav', size: 0 }, maxBytes);
    assert.equal(empty.valid, false);
    if (!empty.valid) assert.equal(empty.status, 400);

    const huge = validateAudioUpload({ name: 'test.wav', size: maxBytes + 1 }, maxBytes);
    assert.equal(huge.valid, false);
    if (!huge.valid) assert.equal(huge.status, 413);

    const badExt = validateAudioUpload({ name: 'payload.exe', size: 1024 }, maxBytes);
    assert.equal(badExt.valid, false);
    if (!badExt.valid) assert.equal(badExt.status, 400);

    assert.equal(validateAudioUpload({ name: 'clip.flac', size: 4096 }, maxBytes).valid, true);
  });

  it('safely parses percentage scores without producing NaN', () => {
    assert.equal(parsePercentScore('87.50%', 0.5), 0.875);
    assert.equal(parsePercentScore('0.50%', 0.5), 0.005);
    assert.equal(parsePercentScore('0.92', 0.5), 0.92);
    assert.equal(parsePercentScore(undefined, 0.5), 0.5);
    assert.equal(parsePercentScore('', 0.5), 0.5);
    assert.equal(parsePercentScore('NaN%', 0.5), 0.5);
    assert.equal(parsePercentScore('150%', 0.5), 1);
    assert.equal(parsePercentScore('-10%', 0.5), 0);
  });

  it('strictly validates client-submitted acoustic feature JSON', () => {
    const validPayload = JSON.stringify({
      durationSeconds: 3.2,
      rmsEnergy: 0.12,
      peakAmplitude: 0.85,
      crestFactor: 2.8,
      zeroCrossingRate: 0.09,
      zcrVariance: 0.001,
      energyVariance: 0.35,
      silenceRatio: 0.12,
      pitchJitterEstimate: 0.025,
      highFreqRatio: 0.14,
    });
    const parsed = parseClientAcousticFeatures(validPayload, 'microphone');
    assert.ok(parsed);
    assert.equal(parsed.captureMode, 'microphone');
    assert.equal(parsed.crestFactor, 2.8);

    // Rejects missing fields, NaN/strings, and out-of-range numbers
    assert.equal(parseClientAcousticFeatures('{"crestFactor": 2.5}', 'microphone'), null);
    assert.equal(parseClientAcousticFeatures('not-json', 'microphone'), null);
    assert.equal(
      parseClientAcousticFeatures(
        JSON.stringify({ ...JSON.parse(validPayload), pitchJitterEstimate: 'bad' }),
        'microphone'
      ),
      null
    );
    assert.equal(
      parseClientAcousticFeatures(
        JSON.stringify({ ...JSON.parse(validPayload), silenceRatio: 5 }),
        'microphone'
      ),
      null
    );
  });
});
