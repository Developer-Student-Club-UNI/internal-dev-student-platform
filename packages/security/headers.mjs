/**
 * @repo/security/headers
 * Cabeceras HTTP OWASP Top 10 obligatorias para todas las aplicaciones Next.js del IDP.
 * Mitiga XSS, Clickjacking, MIME-Sniffing, Data Exfiltration y downgrade HTTPS.
 */
export function getSecurityHeaders(options = {}) {
  const allowedConnectOrigins = Array.isArray(options.allowedConnectOrigins)
    ? options.allowedConnectOrigins.join(' ')
    : '';
  const allowedMediaOrigins = Array.isArray(options.allowedMediaOrigins)
    ? options.allowedMediaOrigins.join(' ')
    : process.env.NEXT_PUBLIC_MEDIA_URL || '';
  const envApiOrigin = process.env.NEXT_PUBLIC_API_URL
    ? (() => {
        try {
          return new URL(process.env.NEXT_PUBLIC_API_URL).origin;
        } catch {
          return '';
        }
      })()
    : '';

  const cspDirectives = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://accounts.google.com",
    "style-src 'self' 'unsafe-inline' https://accounts.google.com",
    `img-src 'self' data: blob: https://*.cloudfront.net https://*.amazonaws.com https://*.googleusercontent.com ${allowedMediaOrigins}`.trim(),
    "font-src 'self' data: https://fonts.gstatic.com",
    "frame-src 'self' https://accounts.google.com",
    `connect-src 'self' https://gersonzz.xyz https://*.amplifyapp.com https://*.cloudfront.net https://accounts.google.com ${envApiOrigin} ${allowedConnectOrigins}`
      .replace(/\s+/g, ' ')
      .trim(),
    "frame-ancestors 'none'",
    "form-action 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    'upgrade-insecure-requests',
  ].join('; ');

  return [
    {
      key: 'Content-Security-Policy',
      value: cspDirectives,
    },
    {
      key: 'X-Frame-Options',
      value: 'DENY',
    },
    {
      key: 'X-Content-Type-Options',
      value: 'nosniff',
    },
    {
      key: 'Referrer-Policy',
      value: 'strict-origin-when-cross-origin',
    },
    {
      key: 'Permissions-Policy',
      value:
        'camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=()',
    },
    {
      key: 'Strict-Transport-Security',
      value: 'max-age=63072000; includeSubDomains; preload',
    },
    {
      key: 'Cross-Origin-Opener-Policy',
      value: 'same-origin-allow-popups',
    },
    {
      key: 'Cross-Origin-Resource-Policy',
      value: 'same-origin',
    },
    {
      key: 'X-DNS-Prefetch-Control',
      value: 'off',
    },
  ];
}

export default getSecurityHeaders;
