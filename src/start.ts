import { createCsrfMiddleware, createMiddleware, createStart } from '@tanstack/react-start';
import { setResponseHeaders } from '@tanstack/react-start/server';
import { contentSecurityPolicy } from './lib/csp';

/** Nonce baru untuk setiap permintaan. Script yang disisipkan orang lain tidak punya nonce ini, jadi browser menolaknya. */
const security = createMiddleware().server(({ next }) => {
  const nonce = import.meta.env.DEV ? undefined : btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
  setResponseHeaders(new Headers({
    'content-security-policy': contentSecurityPolicy(nonce),
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'strict-origin-when-cross-origin',
  }));
  return next({ context: { nonce } });
});

/** Server function hanya boleh dipanggil dari website ini sendiri. Permintaan dari situs lain dijawab 403. */
const csrf = createCsrfMiddleware({ filter: (ctx) => ctx.handlerType === 'serverFn' });

export const startInstance = createStart(() => ({ requestMiddleware: [security, csrf] }));
