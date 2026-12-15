export default {
  async rewrites() {
    const origin = process.env.BACKEND_URL || 'http://127.0.0.1:3000';
    return [{ source: '/tracker-api/:path*', destination: origin + '/:path*' }];
  },
};
