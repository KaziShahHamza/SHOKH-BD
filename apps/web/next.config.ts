// Next.js configuration for the SEVEN WEAR storefront and admin panel.
// Enables AVIF/WebP image optimization and remote patterns for Cloudinary and Unsplash.

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@shokh/shared'],
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 3600,
    deviceSizes: [390, 640, 768, 1024, 1280, 1536],
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
};

export default nextConfig;
