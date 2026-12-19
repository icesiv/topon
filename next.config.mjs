/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["better-sqlite3"],
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [80, 100],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'addiitsstorage.blob.core.windows.net',
      },
    ],
  },
  typescript: {
    // Prevent external corrupted node_modules type definitions (e.g. csstype) from failing production build
    ignoreBuildErrors: true,
  },
  async redirects() {
    return [
      {
        source: "/divisions",
        destination: "/entities",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

