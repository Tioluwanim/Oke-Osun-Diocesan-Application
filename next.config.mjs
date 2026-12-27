/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [{ protocol: 'https', hostname: 'storage.googleapis.com' }],
  },
  async redirects() {
    return [{ source: '/programs', destination: '/events', permanent: true }];
  },
  async headers() {
    const headers = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }];
    return ['/admin/:path*', '/api/:path*', '/support/verify', '/programs/:id/register/:path*'].map((source) => ({ source, headers }));
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
};

export default nextConfig;
