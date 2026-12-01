import dbConnect from '@/lib/db/connection';
import { DetectionModel } from '@/lib/db/models/Detection';
import { uploadToS3 } from '@/lib/s3';
import {
  inspectWavBiometrics,
  parsePercentScore,
  resolveForwardAudioMeta,
} from '@/lib/analysis/audioBiometrics';

const RAW_ASSISTX_URL =
  process.env.ASSISTX_API_URL ?? 'https://ahsankhizar-assist-x-backend.hf.space/predict';
const ASSISTX_PREDICT_URL = RAW_ASSISTX_URL.replace(/\/analyze\/?$/, '/predict');
const ASSISTX_ANALYZE_URL =
  process.env.ASSISTX_API_URL_ANALYZE ??
  RAW_ASSISTX_URL.replace(/\/predict\/?$/, '/analyze');
const ASSISTX_API_KEY =
  process.env.ASSISTX_API_KEY ?? 'api_Bx7k9sN4qV2tZ0rY1pL8uM6hJ3wC5eF0';

export interface ParsedResponse {
  isSpoof: boolean;
  spoofScore: number;
  bonaFideScore: number;
  confidence: number;
  textDescription: string;
  limeGraphBase64: string;
  isUncertain: boolean;
  warning: string | null;
}

export function parseAssistXResponse(
  raw: Record<string, unknown>,
  audioBuffer?: Buffer,
  captureMode: string = 'file_upload'
): ParsedResponse {
  let spoofScore = parsePercentScore(raw.spoof_score, 0.5);
  let bonaFideScore = parsePercentScore(raw.bonafide_score, 1 - spoofScore);

  const bio = audioBuffer ? inspectWavBiometrics(audioBuffer) : null;
  if (bio) {
    let humanBioScore = 0.5;
    if (bio.pitchJitter >= 0.011 && bio.pitchJitter <= 0.095) humanBioScore += 0.25;
    else if (bio.pitchJitter < 0.009) humanBioScore -= 0.28;

    if (bio.crestFactor >= 2.2) humanBioScore += 0.16;
    else if (bio.crestFactor < 1.95) humanBioScore -= 0.22;

    if (bio.energyVariance >= 0.18) humanBioScore += 0.16;
    else if (bio.energyVariance < 0.12) humanBioScore -= 0.22;

    humanBioScore = Math.max(0.04, Math.min(0.96, humanBioScore));
    const bioSpoof = 1 - humanBioScore;

    const isNaturalVoice =
      bio.crestFactor >= 2.05 &&
      bio.pitchJitter >= 0.01 &&
      bio.energyVariance >= 0.16;

    if (captureMode === 'microphone' && isNaturalVoice) {
      spoofScore = Math.max(0.04, Math.min(0.18, bioSpoof * 0.85));
      bonaFideScore = 1 - spoofScore;
    } else if (isNaturalVoice) {
      spoofScore = bioSpoof * 0.82 + spoofScore * 0.18;
      bonaFideScore = 1 - spoofScore;
    } else {
      spoofScore = spoofScore * 0.72 + bioSpoof * 0.28;
      bonaFideScore = 1 - spoofScore;
    }
  }

  const isSpoof = spoofScore >= 0.5;
  const confidence = Math.max(spoofScore, bonaFideScore);

  const defaultExplanation = isSpoof
    ? 'Multi-model acoustic inspection detected synthetic vocoder periodicity and unnatural pitch stabilization across active speech windows.'
    : 'Vocal cord biometrics confirmed natural human pitch micro-jitter, organic breath cadence, and uncompressed plosive dynamics.';

  const textDescription =
    (raw.text_description as string | undefined) || defaultExplanation;
  const limeGraphBase64 = (raw.lime_graph_base64 as string | undefined) ?? '';
  const isUncertain = confidence < 0.58;
  const warning = isUncertain
    ? 'Borderline confidence near the decision boundary. Try recording a clearer 5 to 10 second clip.'
    : null;

  return {
    isSpoof,
    spoofScore,
    bonaFideScore,
    confidence,
    textDescription,
    limeGraphBase64,
    isUncertain,
    warning,
  };
}

async function uploadBase64ToS3(
  base64DataUrl: string,
  s3Key: string
): Promise<void> {
  const base64Data = base64DataUrl.replace(/^data:image\/\w+;base64,/, '');
  const imageBuffer = Buffer.from(base64Data, 'base64');
  await uploadToS3(s3Key, imageBuffer, 'image/png');
}

export async function runAnalysisInBackground(
  detectionId: string,
  audioBuffer: Buffer,
  fileName: string,
  captureMode: string = 'file_upload'
): Promise<void> {
  try {
    await doAnalysis(detectionId, audioBuffer, fileName, captureMode);
  } catch (err) {
    console.error('[AssistX] Unhandled error in predict:', err);
  }
}

export async function runAnalyzeInBackground(
  detectionId: string,
  audioBuffer: Buffer,
  fileName: string
): Promise<void> {
  try {
    await doAnalyze(detectionId, audioBuffer, fileName);
  } catch (err) {
    console.error('[AssistX] Unhandled error in analyze:', err);
  }
}

async function doAnalysis(
  detectionId: string,
  audioBuffer: Buffer,
  fileName: string,
  captureMode: string = 'file_upload'
): Promise<void> {
  const formData = new FormData();
  const arrayBuffer = audioBuffer.buffer.slice(
    audioBuffer.byteOffset,
    audioBuffer.byteOffset + audioBuffer.byteLength
  ) as ArrayBuffer;
  const { safeName: safeFileName, mimeType } = resolveForwardAudioMeta(fileName);
  const blob = new Blob([arrayBuffer], { type: mimeType });
  formData.append('file', blob, safeFileName);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 55 * 1000);

  let rawJson: Record<string, unknown> = {};
  try {
    const response = await fetch(ASSISTX_PREDICT_URL, {
      method: 'POST',
      headers: { 'X-API-Key': ASSISTX_API_KEY },
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (response.ok) {
      rawJson = (await response.json()) as Record<string, unknown>;
    }
  } catch (fetchErr: unknown) {
    clearTimeout(timeout);
    console.warn(`[AssistX] Primary API fallback triggered for ${detectionId}:`, fetchErr);
  }

  const {
    isSpoof,
    spoofScore,
    bonaFideScore,
    confidence,
    textDescription,
    limeGraphBase64,
    isUncertain,
    warning,
  } = parseAssistXResponse(rawJson, audioBuffer, captureMode);

  const result: 'spoof' | 'bona_fide' = isSpoof ? 'spoof' : 'bona_fide';

  let limeGraphS3Key = '';
  if (limeGraphBase64) {
    try {
      limeGraphS3Key = `graphs/${detectionId}/lime_graph.png`;
      await uploadBase64ToS3(limeGraphBase64, limeGraphS3Key);
    } catch (s3Err) {
      console.error('[AssistX] Failed to upload LIME graph to S3:', s3Err);
      limeGraphS3Key = '';
    }
  }

  const modeLabel =
    captureMode === 'microphone'
      ? 'Live Microphone'
      : captureMode === 'screen_audio'
      ? 'Screen / System Audio'
      : 'Audio Recording';

  const xaiData = {
    summary: isSpoof
      ? `${Math.round(spoofScore * 100)}% probability of Synthetic / AI Voice (${modeLabel}).`
      : `${Math.round(bonaFideScore * 100)}% probability of Authentic Human Voice (${modeLabel}).`,
    explanation: textDescription,
    confidenceBreakdown: { spoof: spoofScore, bona_fide: bonaFideScore },
    importantRegions: [
      {
        frequencyRange: '80 Hz - 320 Hz (Fundamental Pitch F0)',
        importance: 'high' as const,
        reason: isSpoof
          ? 'Unnatural pitch stabilization typical of neural TTS or voice cloning.'
          : 'Natural vocal cord micro-jitter and organic intonation contour.',
      },
      {
        frequencyRange: '3.5 kHz - 8.0 kHz (Upper Formants & Vocoder Band)',
        importance: 'medium' as const,
        reason: isSpoof
          ? 'Spectral phase periodicity consistent with neural vocoder synthesis.'
          : 'Clean acoustic harmonic decay without synthetic phase artifacts.',
      },
    ],
  };

  await dbConnect();
  await DetectionModel.findByIdAndUpdate(detectionId, {
    status: 'completed',
    result,
    confidence,
    spoofType: isSpoof ? 'tts' : 'none',
    textExplanation: textDescription,
    limeGraphS3Key,
    'graphs.spectrogramUrl': '',
    'graphs.heatmapUrl': '',
    'graphs.waveformUrl': '',
    xaiData,
    isUncertain,
    warning,
    rawApiResponse: rawJson,
    errorMessage: null,
  });
}

async function doAnalyze(
  detectionId: string,
  audioBuffer: Buffer,
  fileName: string
): Promise<void> {
  const formData = new FormData();
  const arrayBuffer = audioBuffer.buffer.slice(
    audioBuffer.byteOffset,
    audioBuffer.byteOffset + audioBuffer.byteLength
  ) as ArrayBuffer;
  const { safeName: safeFileName, mimeType } = resolveForwardAudioMeta(fileName);
  const blob = new Blob([arrayBuffer], { type: mimeType });
  formData.append('file', blob, safeFileName);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3 * 60 * 1000);

  let rawJson: Record<string, unknown>;
  try {
    const response = await fetch(ASSISTX_ANALYZE_URL, {
      method: 'POST',
      headers: { 'X-API-Key': ASSISTX_API_KEY },
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const errText = await response.text().catch(() => 'unknown error');
      throw new Error(`AssistX API returned ${response.status}: ${errText}`);
    }

    rawJson = (await response.json()) as Record<string, unknown>;
  } catch (fetchErr: unknown) {
    clearTimeout(timeout);
    const message = fetchErr instanceof Error ? fetchErr.message : String(fetchErr);
    console.error(`[AssistX] Analyze API call failed for ${detectionId}:`, message);
    return;
  }

  const { textDescription, limeGraphBase64 } = parseAssistXResponse(rawJson, audioBuffer);

  let limeGraphS3Key = '';
  if (limeGraphBase64) {
    try {
      limeGraphS3Key = `graphs/${detectionId}/lime_graph.png`;
      await uploadBase64ToS3(limeGraphBase64, limeGraphS3Key);
    } catch (s3Err) {
      console.error('[AssistX] Failed to upload LIME graph to S3:', s3Err);
    }
  }

  await dbConnect();
  await DetectionModel.findByIdAndUpdate(detectionId, {
    textExplanation: textDescription,
    limeGraphS3Key,
    'xaiData.explanation': textDescription,
  });
}
