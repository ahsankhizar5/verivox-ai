import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { NextRequest } from 'next/server';
import { POST as liveScanPost } from '@/app/api/live-scan/route';
import { GET as verifyGet, POST as verifyPost } from '@/app/api/v1/verify/route';
import { GET as proxyImageGet } from '@/app/api/proxy-image/route';
import { getAssistXConfig } from '@/lib/analysis/assistx';

const originalFetch = globalThis.fetch;
const originalTimeoutEnv = process.env.LIVE_SCAN_UPSTREAM_TIMEOUT_MS;
const originalApiKeyEnv = process.env.ASSISTX_API_KEY;

function makeSmallWavBytes(): Buffer {
  const sampleRate = 16000;
  const numSamples = 4000; // 0.25s
  const dataSize = numSamples * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0, 4, 'ascii');
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8, 4, 'ascii');
  buf.write('fmt ', 12, 4, 'ascii');
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36, 4, 'ascii');
  buf.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < numSamples; i++) {
    const v = Math.sin((2 * Math.PI * 190 * i) / sampleRate) * 0.6;
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  return buf;
}

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalTimeoutEnv === undefined) {
    delete process.env.LIVE_SCAN_UPSTREAM_TIMEOUT_MS;
  } else {
    process.env.LIVE_SCAN_UPSTREAM_TIMEOUT_MS = originalTimeoutEnv;
  }
  if (originalApiKeyEnv === undefined) {
    delete process.env.ASSISTX_API_KEY;
  } else {
    process.env.ASSISTX_API_KEY = originalApiKeyEnv;
  }
});

describe('getAssistXConfig security hardening', () => {
  it('returns null apiKey when ASSISTX_API_KEY is unset or blank and contains no hardcoded secret', () => {
    const unsetCfg = getAssistXConfig({} as NodeJS.ProcessEnv);
    assert.equal(unsetCfg.apiKey, null);
    assert.equal(
      unsetCfg.predictUrl,
      'https://ahsankhizar-assist-x-backend.hf.space/predict'
    );
    assert.equal(
      unsetCfg.analyzeUrl,
      'https://ahsankhizar-assist-x-backend.hf.space/analyze'
    );

    const blankCfg = getAssistXConfig({ ASSISTX_API_KEY: '   ' } as unknown as NodeJS.ProcessEnv);
    assert.equal(blankCfg.apiKey, null);

    const customCfg = getAssistXConfig({
      ASSISTX_API_URL: 'https://custom-engine.example.com/analyze',
      ASSISTX_API_KEY: '  live_secret_token  ',
    } as unknown as NodeJS.ProcessEnv);
    assert.equal(customCfg.predictUrl, 'https://custom-engine.example.com/predict');
    assert.equal(customCfg.analyzeUrl, 'https://custom-engine.example.com/analyze');
    assert.equal(customCfg.apiKey, 'live_secret_token');
  });

  it('omits X-API-Key header and falls back cleanly without throwing 500 when ASSISTX_API_KEY is unset', async () => {
    delete process.env.ASSISTX_API_KEY;
    let capturedHeaders: HeadersInit | undefined;

    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      capturedHeaders = init?.headers;
      return new Response(JSON.stringify({ detail: 'Unauthorized' }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      });
    }) as typeof fetch;

    const form = new FormData();
    form.append('file', new File([new Uint8Array(makeSmallWavBytes())], 'mic.wav', { type: 'audio/wav' }));
    form.append('captureMode', 'microphone');

    const res = await liveScanPost(
      new NextRequest('http://localhost:3000/api/live-scan', {
        method: 'POST',
        body: form,
      })
    );

    assert.equal(res.status, 200);
    const headerRecord = (capturedHeaders ?? {}) as Record<string, string>;
    assert.equal(headerRecord['X-API-Key'], undefined);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.equal(json.data.upstreamStatus, 'biometric_fallback');
  });
});

describe('POST /api/live-scan', () => {
  it('returns 400 when file is missing or empty, and rejects unsupported extensions', async () => {
    const emptyForm = new FormData();
    const resMissing = await liveScanPost(
      new NextRequest('http://localhost:3000/api/live-scan', {
        method: 'POST',
        body: emptyForm,
      })
    );
    assert.equal(resMissing.status, 400);

    const zeroForm = new FormData();
    zeroForm.append('file', new File([], 'empty.wav', { type: 'audio/wav' }));
    const resEmpty = await liveScanPost(
      new NextRequest('http://localhost:3000/api/live-scan', {
        method: 'POST',
        body: zeroForm,
      })
    );
    assert.equal(resEmpty.status, 400);

    const badExtForm = new FormData();
    badExtForm.append('file', new File([new Uint8Array([1, 2, 3])], 'script.js', { type: 'text/javascript' }));
    const resBadExt = await liveScanPost(
      new NextRequest('http://localhost:3000/api/live-scan', {
        method: 'POST',
        body: badExtForm,
      })
    );
    assert.equal(resBadExt.status, 400);
  });

  it('forwards original MP3 extension/MIME and trusts cloud score without bogus PCM override', async () => {
    let capturedFileName = '';
    let capturedMimeType = '';

    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      const form = init?.body as FormData;
      const forwarded = form.get('file') as File;
      capturedFileName = forwarded.name;
      capturedMimeType = forwarded.type;
      return new Response(
        JSON.stringify({
          spoof_score: '94.00%',
          bonafide_score: '6.00%',
          predicted_label: 'spoof',
          debug: { audio: { scored_window_spoof_spread: 0.004 } },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      );
    }) as typeof fetch;

    const form = new FormData();
    const fakeMp3 = new Uint8Array(1024).fill(0x55);
    form.append('file', new File([fakeMp3], 'sample_clone.mp3', { type: 'audio/mpeg' }));

    const res = await liveScanPost(
      new NextRequest('http://localhost:3000/api/live-scan', {
        method: 'POST',
        body: form,
      })
    );
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(capturedFileName, 'sample_clone.mp3');
    assert.equal(capturedMimeType, 'audio/mpeg');
    assert.equal(json.success, true);
    assert.equal(json.data.verdict, 'spoofed');
    assert.equal(json.data.upstreamStatus, 'cloud_ensemble');
    assert.ok(json.data.spoofScore >= 0.9);
  });

  it('aborts hung upstream inference cleanly and falls back safely even with malformed client features', async () => {
    process.env.LIVE_SCAN_UPSTREAM_TIMEOUT_MS = '500';
    let abortSignalSeen = false;

    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          abortSignalSeen = true;
          const abortErr = new Error('The operation was aborted');
          abortErr.name = 'AbortError';
          reject(abortErr);
        });
      });
    }) as typeof fetch;

    const form = new FormData();
    form.append('file', new File([new Uint8Array(makeSmallWavBytes())], 'mic.wav', { type: 'audio/wav' }));
    form.append('captureMode', 'microphone');
    // Malformed client features with missing fields & string NaN should be ignored cleanly
    form.append('features', JSON.stringify({ crestFactor: 'NaN', pitchJitterEstimate: null }));

    const res = await liveScanPost(
      new NextRequest('http://localhost:3000/api/live-scan', {
        method: 'POST',
        body: form,
      })
    );

    assert.equal(abortSignalSeen, true);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.equal(json.data.upstreamStatus, 'biometric_fallback');
    assert.ok(Number.isFinite(json.data.confidence));
    assert.equal(json.data.temporalSegments.length, 8);
  });
});

describe('GET/POST /api/v1/verify', () => {
  it('returns operational metadata on GET and validates presets on JSON POST', async () => {
    const getRes = await verifyGet();
    assert.equal(getRes.status, 200);
    const getJson = await getRes.json();
    assert.equal(getJson.status, 'operational');

    const badPresetRes = await verifyPost(
      new NextRequest('http://localhost:3000/api/v1/verify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ preset: 'unknown_mode' }),
      })
    );
    assert.equal(badPresetRes.status, 400);

    const humanRes = await verifyPost(
      new NextRequest('http://localhost:3000/api/v1/verify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ preset: 'human_mic' }),
      })
    );
    assert.equal(humanRes.status, 200);
    const humanJson = await humanRes.json();
    assert.equal(humanJson.data.verdict, 'authentic');
  });

  it('propagates non-2xx HTTP status codes from multipart live-scan errors', async () => {
    const form = new FormData();
    form.append('file', new File([], 'empty.wav', { type: 'audio/wav' }));

    const res = await verifyPost(
      new NextRequest('http://localhost:3000/api/v1/verify', {
        method: 'POST',
        body: form,
      })
    );
    assert.equal(res.status, 400);
    const json = await res.json();
    assert.equal(json.success, false);
    assert.ok(json.requestId);
  });
});

describe('GET /api/proxy-image', () => {
  it('blocks SSRF targets without issuing outbound fetch requests', async () => {
    let fetchCalled = false;
    globalThis.fetch = (async () => {
      fetchCalled = true;
      return new Response('should not run', { status: 200 });
    }) as typeof fetch;

    const ssrfRes = await proxyImageGet(
      new NextRequest(
        'http://localhost:3000/api/proxy-image?url=http%3A%2F%2F169.254.169.254%2Flatest%2Fmeta-data%2F'
      )
    );
    assert.equal(ssrfRes.status, 403);
    assert.equal(fetchCalled, false);
  });

  it('rejects non-image upstream content types and proxies valid S3 PNG images securely', async () => {
    const s3Url = encodeURIComponent(
      'https://verivox-audio-files.s3.us-east-1.amazonaws.com/graphs/123/lime.png'
    );

    globalThis.fetch = (async () => {
      return new Response('<html>not an image</html>', {
        status: 200,
        headers: { 'content-type': 'text/html' },
      });
    }) as typeof fetch;

    const badTypeRes = await proxyImageGet(
      new NextRequest(`http://localhost:3000/api/proxy-image?url=${s3Url}`)
    );
    assert.equal(badTypeRes.status, 415);

    let capturedRedirect: RequestRedirect | undefined;
    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      capturedRedirect = init?.redirect;
      return new Response(pngBytes, {
        status: 200,
        headers: { 'content-type': 'image/png' },
      });
    }) as typeof fetch;

    const okRes = await proxyImageGet(
      new NextRequest(`http://localhost:3000/api/proxy-image?url=${s3Url}`)
    );
    assert.equal(okRes.status, 200);
    assert.equal(capturedRedirect, 'error');
    assert.equal(okRes.headers.get('content-type'), 'image/png');
    assert.equal(okRes.headers.get('x-content-type-options'), 'nosniff');
    const body = new Uint8Array(await okRes.arrayBuffer());
    assert.deepEqual(body, pngBytes);
  });
});
