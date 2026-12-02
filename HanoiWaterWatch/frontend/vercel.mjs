const originError = 'Set HWW_API_ORIGIN to the HTTPS origin of the FastAPI service.';
let upstream;
try {
  upstream = new URL(process.env.HWW_API_ORIGIN ?? '');
} catch {
  throw new Error(originError);
}
if (upstream.protocol !== 'https:' || upstream.username || upstream.password ||
    upstream.pathname !== '/' || upstream.search || upstream.hash) {
  throw new Error(originError);
}

export const config = {
  framework: 'vite',
  installCommand: 'npm ci',
  buildCommand: 'npm run build',
  outputDirectory: 'dist',
  rewrites: [
    { source: '/api/:path*', destination: `${upstream.origin}/api/:path*` },
    { source: '/:path((?!api(?:/|$)|assets(?:/|$)|models(?:/|$)|.*\\.[^/]+$).*)', destination: '/index.html' },
  ],
  headers: [
    {
      source: '/api/:path*',
      headers: [{ key: 'x-vercel-enable-rewrite-caching', value: '0' }],
    },
    {
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        {
          key: 'Content-Security-Policy',
          value: "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://tile.openstreetmap.org; connect-src 'self'; frame-ancestors 'self'",
        },
      ],
    },
  ],
};
