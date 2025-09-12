/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    domains: ['localhost', '127.0.0.1'],
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  },
  // experimental: {
  //   allowedDevOrigins: ['127.0.0.1:3000', 'localhost:3000'], // Deprecated in Next.js 14+
  // },
}

module.exports = nextConfig