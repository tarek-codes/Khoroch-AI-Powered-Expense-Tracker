/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  distDir: process.env.NEXT_DIST_DIR || '.next',
  poweredByHeader: false, // don't advertise the framework
  productionBrowserSourceMaps: true, // readable stack traces and a clean Lighthouse source-maps audit
  // Barrel imports (icons, charts, design system) otherwise pull in thousands of modules per page.
  experimental: { optimizePackageImports: ['@phosphor-icons/react', 'recharts', 'motion'] },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },
};

module.exports = nextConfig;
