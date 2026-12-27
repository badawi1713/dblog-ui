import { createSerializationAdapter } from '@tanstack/react-router';
import { createCsrfMiddleware, createMiddleware, createStart } from '@tanstack/react-start';
import { setResponseHeaders } from '@tanstack/react-start/server';
import { ApiError } from './lib/api';
import { contentSecurityPolicy } from './lib/csp';

/** Tanpa ini status galatnya hilang di perjalanan ke browser, dan halaman errornya berganti isi saat React menyala. */
const apiError = createSerializationAdapter({
  key: 'api-error',
  test: (value): value is ApiError => value instanceof ApiError,
  toSerializable: ({ status, message }) => ({ status, message }),
  fromSerializable: ({ status, message }) => new ApiError(status, message),
});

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

export const startInstance = createStart(() => ({ serializationAdapters: [apiError], requestMiddleware: [security, csrf] }));
