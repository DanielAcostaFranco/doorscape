import type { NextConfig } from 'next';

// GITHUB_PAGES=1 builds a static site for https://<user>.github.io/doorscape/ (see .github/workflows/pages.yml).
const pages = process.env.GITHUB_PAGES === '1';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  env: { NEXT_PUBLIC_BASE_PATH: pages ? '/doorscape' : '' },
  ...(pages && { output: 'export', basePath: '/doorscape', trailingSlash: true, images: { unoptimized: true } }),
};

export default nextConfig;
