import type { NextConfig } from 'next';
import { legacyRedirects, TEASER_ASSET_CACHE_CONTROL } from './teasers-hoteles/routes.ts';

const nextConfig: NextConfig = {
  output: 'standalone',
  async redirects() {
    return legacyRedirects.map((redirect) => ({
      source: redirect.source,
      destination: redirect.destination,
      statusCode: redirect.statusCode,
    }));
  },
  async headers() {
    return [
      {
        source: '/teasers/assets/:path*',
        headers: [
          { key: 'Cache-Control', value: TEASER_ASSET_CACHE_CONTROL },
        ],
      },
    ];
  },
};

export default nextConfig;
