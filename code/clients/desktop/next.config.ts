import path from 'node:path';
import { fileURLToPath } from 'node:url';

import type { NextConfig } from 'next';

import { withRouting } from '@sellgar/app/next';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const nextConfig: NextConfig = {
  output: 'standalone',
  distDir:
    process.env.NODE_ENV === 'development'
      ? (process.env.NEXT_DEV_DIST_DIR ?? '.next')
      : (process.env.NEXT_BUILD_DIST_DIR ?? '.next'),
  poweredByHeader: false,
  logging: { incomingRequests: { ignore: [/^\/orders(?:\/|\?)/, /^\/sign-in(?:\?|$)/] } },
  allowedDevOrigins: ['127.0.0.1'],
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'dev.sellgar.ru', pathname: '/api/client/v1/files/**', search: '' },
      { protocol: 'https', hostname: 'cdn.dev.sellgar.ru', pathname: '/images/*', search: '' },
      { protocol: 'https', hostname: 'cdn.dev.sellgar.ru', pathname: '/files/**', search: '' },
      { protocol: 'https', hostname: 'cdn.sellgar.ru', pathname: '/images/*', search: '' },
      { protocol: 'https', hostname: 'cdn.sellgar.ru', pathname: '/files/**', search: '' },
      ...(process.env.NODE_ENV === 'development'
        ? [
            { protocol: 'http' as const, hostname: 'localhost', port: '8088', pathname: '/images/*', search: '' },
            { protocol: 'http' as const, hostname: 'localhost', port: '8088', pathname: '/files/**', search: '' },
            {
              protocol: 'http' as const,
              hostname: 'localhost',
              port: '4030',
              pathname: '/v1/files/content/**',
              search: '',
            },
          ]
        : []),
    ],
    // Dev DNS resolves this gateway to the private address of our K3s VM.
    dangerouslyAllowLocalIP: true,
    maximumRedirects: 0,
  },
  outputFileTracingRoot: root,
  turbopack: { root },
};

export default withRouting(nextConfig, { application: './src/application/desktop.application.ts' });
