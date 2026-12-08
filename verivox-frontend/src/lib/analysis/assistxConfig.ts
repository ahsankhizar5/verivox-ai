export interface AssistXConfig {
  predictUrl: string;
  analyzeUrl: string;
  apiKey: string | null;
}

const DEFAULT_ASSISTX_PREDICT_URL =
  'https://ahsankhizar-assist-x-backend.hf.space/predict';

export function getAssistXConfig(
  env: NodeJS.ProcessEnv = process.env
): AssistXConfig {
  const rawUrl = (env.ASSISTX_API_URL || '').trim() || DEFAULT_ASSISTX_PREDICT_URL;
  const predictUrl = rawUrl.replace(/\/analyze\/?$/, '/predict');
  const analyzeUrl =
    (env.ASSISTX_API_URL_ANALYZE || '').trim() ||
    rawUrl.replace(/\/predict\/?$/, '/analyze');
  const trimmedKey = (env.ASSISTX_API_KEY || '').trim();

  return {
    predictUrl,
    analyzeUrl,
    apiKey: trimmedKey.length > 0 ? trimmedKey : null,
  };
}
