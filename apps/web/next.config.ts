import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ['@rankhub/types', '@rankhub/validation'],
  async headers() {
    return [
      {
        source: '/(dashboard|my-exams|my-preparation|my-tests|test-history|analytics|leaderboard|predicted-rank|daily-targets|bookmarks|saved-questions|my-study-material|notifications|profile|settings|test|test-result)/:path*',
        headers: [
          { key: 'Cache-Control', value: 'private, no-store, max-age=0' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
    ];
  },
};

export default nextConfig;
