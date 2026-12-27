/** Tanpa nonce hanya dipakai saat dev, karena Vite menyisipkan script sebaris dan memakai WebSocket. */
export function contentSecurityPolicy(nonce: string | undefined): string {
  return Object.entries({
    'default-src': "'self'",
    'script-src': nonce ? `'self' 'nonce-${nonce}'` : "'self' 'unsafe-inline'",
    'script-src-attr': "'none'",
    'style-src': "'self' 'unsafe-inline'",
    'img-src': "'self' data:",
    'font-src': "'self' data:",
    'connect-src': nonce ? "'self'" : "'self' ws:",
    // Halaman ini tidak memuat iframe, dan tidak boleh dimuat di dalam iframe situs lain.
    'frame-src': "'none'",
    'frame-ancestors': "'none'",
    'object-src': "'none'",
    'base-uri': "'none'",
    // Form tidak bisa mengirim kata sandi ke situs lain.
    'form-action': "'self'",
  }).map(([name, value]) => `${name} ${value}`).join('; ');
}
