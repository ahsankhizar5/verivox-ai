const DEFAULT_ALLOWED_HOST_PATTERNS = ['*.amazonaws.com'];

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/avif',
]);

export const MAX_PROXY_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

function isIpOrLocalHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/\.$/, '');
  if (!lower) return true;

  if (
    lower === 'localhost' ||
    lower.endsWith('.localhost') ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }

  // IPv6 literals appear wrapped in brackets or contain colons
  if (lower.startsWith('[') || lower.includes(':')) {
    return true;
  }

  // Standard dotted-quad IPv4 or numeric/hex/octal shorthand IPv4 hosts
  if (/^\d+(\.\d+){0,3}$/.test(lower) || /^0x[0-9a-f]+$/i.test(lower)) {
    return true;
  }

  return false;
}

function matchesHostPattern(hostname: string, pattern: string): boolean {
  const normalizedHost = hostname.toLowerCase().replace(/\.$/, '');
  const normalizedPattern = pattern.trim().toLowerCase().replace(/\.$/, '');
  if (!normalizedPattern) return false;

  if (normalizedPattern.startsWith('*.')) {
    const suffix = normalizedPattern.slice(1); // includes leading dot, e.g. ".amazonaws.com"
    return (
      normalizedHost.length > suffix.length &&
      normalizedHost.endsWith(suffix)
    );
  }

  return normalizedHost === normalizedPattern;
}

export function getAllowedProxyImageHosts(extraHostsEnv?: string): string[] {
  const raw = extraHostsEnv ?? process.env.PROXY_IMAGE_ALLOWED_HOSTS ?? '';
  const extras = raw
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  return [...DEFAULT_ALLOWED_HOST_PATTERNS, ...extras];
}

export function validateProxyImageUrl(
  rawUrl: string | null | undefined,
  extraHostsEnv?: string
): { allowed: true; url: URL } | { allowed: false; status: number; reason: string } {
  if (!rawUrl || !rawUrl.trim()) {
    return { allowed: false, status: 400, reason: 'Missing URL parameter.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { allowed: false, status: 400, reason: 'Invalid image URL.' };
  }

  if (parsed.protocol !== 'https:') {
    return {
      allowed: false,
      status: 403,
      reason: 'Only HTTPS image URLs are allowed.',
    };
  }

  if (parsed.username || parsed.password) {
    return {
      allowed: false,
      status: 403,
      reason: 'Credentials in image URLs are not allowed.',
    };
  }

  if (parsed.port && parsed.port !== '443') {
    return {
      allowed: false,
      status: 403,
      reason: 'Non-standard ports are not allowed.',
    };
  }

  if (isIpOrLocalHostname(parsed.hostname)) {
    return {
      allowed: false,
      status: 403,
      reason: 'IP literals and local hostnames are blocked.',
    };
  }

  const allowedPatterns = getAllowedProxyImageHosts(extraHostsEnv);
  const isAllowedHost = allowedPatterns.some((pattern) =>
    matchesHostPattern(parsed.hostname, pattern)
  );
  if (!isAllowedHost) {
    return {
      allowed: false,
      status: 403,
      reason: 'Image host is not in the allowed storage host list.',
    };
  }

  return { allowed: true, url: parsed };
}

export function isAllowedImageContentType(contentType: string | null): boolean {
  if (!contentType) return false;
  const mime = contentType.split(';', 1)[0].trim().toLowerCase();
  return ALLOWED_IMAGE_MIME_TYPES.has(mime);
}
