import { NextRequest, NextResponse } from 'next/server';
import {
  MAX_PROXY_IMAGE_BYTES,
  isAllowedImageContentType,
  validateProxyImageUrl,
} from '@/lib/security/proxyImageGuard';

const PROXY_FETCH_TIMEOUT_MS = 10_000;

async function readResponseWithLimit(
  response: Response,
  maxBytes: number
): Promise<Uint8Array | null> {
  const declaredLength = response.headers.get('content-length');
  if (declaredLength) {
    const parsedLength = Number.parseInt(declaredLength, 10);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      return null;
    }
  }

  if (!response.body) {
    const buf = new Uint8Array(await response.arrayBuffer());
    return buf.byteLength > maxBytes ? null : buf;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => {});
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return combined;
}

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get('url');
  const validation = validateProxyImageUrl(rawUrl);

  if (!validation.allowed) {
    return new NextResponse(validation.reason, { status: validation.status });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), PROXY_FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(validation.url.toString(), {
      method: 'GET',
      redirect: 'error',
      signal: controller.signal,
    });

    if (!response.ok) {
      await response.body?.cancel().catch(() => {});
      return new NextResponse('Failed to fetch image', { status: response.status });
    }

    const contentType = response.headers.get('content-type');
    if (!isAllowedImageContentType(contentType)) {
      await response.body?.cancel().catch(() => {});
      return new NextResponse('Upstream resource is not a supported raster image.', {
        status: 415,
      });
    }

    const bytes = await readResponseWithLimit(response, MAX_PROXY_IMAGE_BYTES);
    if (!bytes) {
      return new NextResponse('Image exceeds maximum allowed proxy size.', {
        status: 413,
      });
    }

    const normalizedType = contentType!.split(';', 1)[0].trim();

    return new NextResponse(Buffer.from(bytes), {
      headers: {
        'Content-Type': normalizedType,
        'Cache-Control': 'public, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    const isAbort = error instanceof Error && error.name === 'AbortError';
    if (isAbort) {
      return new NextResponse('Upstream image request timed out.', { status: 504 });
    }
    console.error('Proxy image error:', error);
    return new NextResponse('Failed to proxy upstream image.', { status: 502 });
  } finally {
    clearTimeout(timeout);
  }
}
