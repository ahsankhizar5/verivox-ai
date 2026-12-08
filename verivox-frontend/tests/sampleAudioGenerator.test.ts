import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  analyzeWavBuffer,
  inspectWavBiometrics,
} from '@/lib/analysis/audioBiometrics';
import { generateSampleWavBuffer } from '@/utils/sampleAudioGenerator';

describe('generateSampleWavBuffer 1-click live demo synthesis', () => {
  it('generates valid 16 kHz RIFF/WAVE buffers with distinct acoustic biometrics for ai_clone, human_live, and speaker_replay', () => {
    const cloneBuf = Buffer.from(generateSampleWavBuffer('ai_clone'));
    const humanBuf = Buffer.from(generateSampleWavBuffer('human_live'));
    const replayBuf = Buffer.from(generateSampleWavBuffer('speaker_replay'));

    const cloneAnalyzed = analyzeWavBuffer(cloneBuf, 'file_upload');
    const humanAnalyzed = analyzeWavBuffer(humanBuf, 'microphone');
    const replayAnalyzed = analyzeWavBuffer(replayBuf, 'file_upload');

    assert.equal(cloneAnalyzed.isWav, true);
    assert.equal(cloneAnalyzed.sampleRate, 16000);
    assert.ok(cloneAnalyzed.metrics.durationSeconds >= 2.2);

    assert.equal(humanAnalyzed.isWav, true);
    assert.equal(humanAnalyzed.sampleRate, 16000);
    assert.ok(humanAnalyzed.metrics.durationSeconds >= 2.2);

    assert.equal(replayAnalyzed.isWav, true);
    assert.equal(replayAnalyzed.sampleRate, 16000);
    assert.ok(replayAnalyzed.metrics.durationSeconds >= 2.2);

    const cloneBio = inspectWavBiometrics(cloneBuf);
    const humanBio = inspectWavBiometrics(humanBuf);
    assert.ok(cloneBio !== null);
    assert.ok(humanBio !== null);

    // AI clone exhibits hyper-stabilized F0 pitch (< 0.8% jitter) and compressed crest factor
    assert.ok(
      cloneBio.pitchJitter < 0.008,
      `Expected ai_clone pitchJitter < 0.008, got ${cloneBio.pitchJitter}`
    );
    assert.ok(
      cloneBio.crestFactor < 1.95,
      `Expected ai_clone crestFactor < 1.95, got ${cloneBio.crestFactor}`
    );

    // Live human exhibits natural vocal-cord jitter (>= 1.5%), plosive crest (>= 2.2), and syllable energy modulation (>= 0.2)
    assert.ok(
      humanBio.pitchJitter >= 0.015,
      `Expected human_live pitchJitter >= 0.015, got ${humanBio.pitchJitter}`
    );
    assert.ok(
      humanBio.crestFactor >= 2.2,
      `Expected human_live crestFactor >= 2.2, got ${humanBio.crestFactor}`
    );
    assert.ok(
      humanBio.energyVariance >= 0.2,
      `Expected human_live energyVariance >= 0.2, got ${humanBio.energyVariance}`
    );

    // Speaker replay exhibits elevated upper-band harmonic energy & compressed crest
    assert.ok(
      replayAnalyzed.metrics.highFreqRatio > 0.22,
      `Expected speaker_replay highFreqRatio > 0.22, got ${replayAnalyzed.metrics.highFreqRatio}`
    );
  });
});
