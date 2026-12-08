/** @type {import('next').NextConfig} */
const nextConfig = {
  // Netlify's Next.js runtime handles server rendering and route optimization.
  // Do not set `output: 'standalone'` here; that mode is intended for container hosts.
  reactStrictMode: true,
  swcMinify: true,
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = { fs: false, net: false, tls: false };
    }
    return config;
  },
};

export default nextConfig;
