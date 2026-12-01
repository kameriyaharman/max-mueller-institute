/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ['pg', 'sanitize-html', 'cheerio', 'nodemailer', 'pdf-lib'],
  experimental: { serverActions: { bodySizeLimit: '6mb' } },
  // Old-site URL redirects live in the database (Admin → Redirects), so page URLs can be changed freely
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'X-Site-Source', value: 'github-main' },
    ] }];
  },
};
export default nextConfig;
