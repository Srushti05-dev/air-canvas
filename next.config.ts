import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Turbopack is the default in Next.js 16 — declare empty config to silence warning
  turbopack: {},

  // Security headers required for MediaPipe GPU / SharedArrayBuffer
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Cross-Origin-Embedder-Policy', value: 'require-corp' },
          { key: 'Permissions-Policy', value: 'camera=*, microphone=*' },
        ],
      },
    ];
  },
};

export default nextConfig;
