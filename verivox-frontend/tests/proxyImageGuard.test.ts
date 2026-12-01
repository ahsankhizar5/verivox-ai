import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  isAllowedImageContentType,
  validateProxyImageUrl,
} from '@/lib/security/proxyImageGuard';

describe('proxyImageGuard SSRF and content-type validation', () => {
  it('allows valid HTTPS AWS S3 image URLs', () => {
    const res = validateProxyImageUrl(
      'https://verivox-audio-files.s3.us-east-1.amazonaws.com/graphs/abc/lime_graph.png?X-Amz-Signature=123'
    );
    assert.equal(res.allowed, true);
  });

  it('supports optional extra allowlisted domains via PROXY_IMAGE_ALLOWED_HOSTS', () => {
    const res = validateProxyImageUrl(
      'https://cdn.verivox.studio/reports/graph.png',
      'cdn.verivox.studio, *.r2.cloudflarestorage.com'
    );
    assert.equal(res.allowed, true);

    const wildcardRes = validateProxyImageUrl(
      'https://bucket.r2.cloudflarestorage.com/graph.webp',
      'cdn.verivox.studio, *.r2.cloudflarestorage.com'
    );
    assert.equal(wildcardRes.allowed, true);
  });

  it('blocks SSRF targets: metadata IPs, localhost, IPv6 loopback, non-HTTPS, and credentials', () => {
    const blockedUrls = [
      'http://169.254.169.254/latest/meta-data/',
      'https://169.254.169.254/latest/meta-data/',
      'http://127.0.0.1:8000/healthz',
      'https://localhost/secret.png',
      'https://[::1]/secret.png',
      'http://verivox-audio-files.s3.amazonaws.com/graph.png',
      'file:///etc/passwd',
      'https://user:pass@verivox-audio-files.s3.amazonaws.com/graph.png',
      'https://verivox-audio-files.s3.amazonaws.com:8443/graph.png',
      'https://evil.example.com/amazonaws.com/graph.png',
      'https://amazonaws.com.evil.com/graph.png',
    ];

    for (const candidate of blockedUrls) {
      const result = validateProxyImageUrl(candidate);
      assert.equal(result.allowed, false, `Expected URL to be blocked: ${candidate}`);
    }
  });

  it('returns 400 for missing or malformed URLs', () => {
    const missing = validateProxyImageUrl('');
    assert.equal(missing.allowed, false);
    if (!missing.allowed) assert.equal(missing.status, 400);

    const malformed = validateProxyImageUrl('not a url');
    assert.equal(malformed.allowed, false);
    if (!malformed.allowed) assert.equal(malformed.status, 400);
  });

  it('allows only safe raster image content types and blocks SVG/HTML', () => {
    assert.equal(isAllowedImageContentType('image/png'), true);
    assert.equal(isAllowedImageContentType('image/jpeg; charset=binary'), true);
    assert.equal(isAllowedImageContentType('image/webp'), true);
    assert.equal(isAllowedImageContentType('image/svg+xml'), false);
    assert.equal(isAllowedImageContentType('text/html; charset=utf-8'), false);
    assert.equal(isAllowedImageContentType('application/json'), false);
    assert.equal(isAllowedImageContentType(null), false);
  });
});
