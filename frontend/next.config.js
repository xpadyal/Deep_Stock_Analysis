/** @type {import('next').NextConfig} */
const nextConfig = {
  // App directory is stable in Next.js 14
  // experimental: { appDir: true } is no longer needed

  images: {
    domains: [],
  },

  // Environment variables (must be strings). Provide safe defaults to avoid Next.js warnings.
  env: {
    NEXT_PUBLIC_API_URL: String(process.env.NEXT_PUBLIC_API_URL || ''),
    NEXT_PUBLIC_APP_ENV: String(process.env.NEXT_PUBLIC_APP_ENV || (process.env.NODE_ENV || 'development')),
  },

  // Note: Headers and rewrites are disabled for static export and will be handled by CDN/web server

  // Webpack configuration
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
      }
    }

    return config
  },

  // Build-time configuration
  generateBuildId: async () => {
    return process.env.BUILD_ID || 'development'
  },

  // Compression
  compress: true,

  // Power optimizations
  poweredByHeader: false,

  // React strict mode
  reactStrictMode: true,

  // SWC minification
  swcMinify: true,

  // ESLint configuration
  eslint: {
    dirs: ['components', 'hooks', 'lib', 'types', 'app', 'pages'],
  },

  // TypeScript configuration
  typescript: {
    ignoreBuildErrors: false,
  },
}

module.exports = nextConfig