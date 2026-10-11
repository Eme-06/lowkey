import type { NextConfig } from 'next';

// Exportación estática: se publica como archivos (Cloudflare Pages) sin servidor.
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
