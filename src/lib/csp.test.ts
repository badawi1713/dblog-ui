import { expect, it } from 'vitest';
import { contentSecurityPolicy } from './csp';

it('menolak script tanpa nonce, iframe dua arah, dan form ke situs lain', () => {
  const policy = contentSecurityPolicy('abc');
  expect(policy).toContain("script-src 'self' 'nonce-abc';");
  expect(policy.match(/script-src [^;]+/)![0]).not.toContain('unsafe-inline');
  for (const rule of ["frame-src 'none'", "frame-ancestors 'none'", "form-action 'self'", "object-src 'none'", "base-uri 'none'"]) expect(policy).toContain(rule);
});
