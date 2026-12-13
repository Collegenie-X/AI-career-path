/** @type {import('next').NextConfig} */
const backendOrigin =
  process.env.BACKEND_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  'http://127.0.0.1:8000';

const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return {
      afterFiles: [
        {
          source: '/api/v1/:path*',
          destination: `${backendOrigin}/api/v1/:path*`,
        },
      ],
      // 커리어 탐색 = 모바일 앱 웹 빌드(public/career-explore, scripts/sync-career-explore.mjs).
      // 정적 파일(_expo/·assets/)은 그대로 나가고, /career-explore/find·/star/tech 같은
      // 앱 안 경로만 SPA 진입점(index.html)으로 돌린다.
      fallback: [
        { source: '/career-explore', destination: '/career-explore/index.html' },
        { source: '/career-explore/:path*', destination: '/career-explore/index.html' },
      ],
    };
  },
};

export default nextConfig;
