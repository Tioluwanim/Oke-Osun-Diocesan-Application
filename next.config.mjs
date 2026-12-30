/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: ['storage.googleapis.com', 'res.cloudinary.com', 'i.ytimg.com'].map((hostname) => ({ protocol: 'https', hostname })),
  },
  async redirects() {
    // Calendar entries once listed twice now point at the one that was kept.
    const merged = [['evt-camp-glory-2026', 'evt-youth-conference-2026'], ['evt-joint-women-conference-2026', 'evt-mothers-convention-2026'], ['evt-diocesan-harvest-2026', 'evt-harvest-2026']];
    return [
      { source: '/programs', destination: '/events', permanent: true },
      { source: '/programs/:id/register/:path*', destination: '/programs/:id', permanent: false },
      ...merged.map(([from, to]) => ({ source: `/events/${from}`, destination: `/events/${to}`, permanent: true })),
    ];
  },
  async headers() {
    const headers = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }];
    return ['/admin/:path*', '/api/:path*', '/support/verify'].map((source) => ({ source, headers }));
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
};

export default nextConfig;
