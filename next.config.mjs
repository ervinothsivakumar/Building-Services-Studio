/** @type {import('next').NextConfig} */
export default {
  serverExternalPackages: ['@electric-sql/pglite', 'pg'],
  // Vercel limits a request to 4.5 MB. Raise MAX_UPLOAD_MB only on a host without that limit.
  experimental: { serverActions: { bodySizeLimit: `${Number(process.env.MAX_UPLOAD_MB || 4) + 1}mb` } },
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'same-origin' } ] }];
  },
};
