import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@football/shared'],
  async rewrites() {
    const apiTarget = process.env.API_PROXY_TARGET ?? 'http://localhost:5000';
    return [
      {
        source: '/api/:path*',
        destination: `${apiTarget}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
