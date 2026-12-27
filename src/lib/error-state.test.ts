import { describe, expect, it } from 'vitest';
import { ApiError } from './api';
import { adminPath, errorState } from './error-state';

describe('errorState', () => {
  it('memilih halaman dari statusnya', () => {
    expect([401, 403, 429, 500, 502, 503].map((status) => errorState(new ApiError(status, 'x')).code)).toEqual(['401', '403', '429', '500', '500', '500']);
    expect(errorState(new ApiError(401, 'x')).action).toBe('login');
    expect(errorState(new ApiError(0, 'x'))).toMatchObject({ code: '', title: 'Nggak bisa nyambung' });
  });

  it('tidak pernah menampilkan pesan asli dari galat yang tidak dikenal', () => {
    for (const error of [new Error('select * from users'), 'rahasia', null, undefined]) {
      const state = errorState(error);
      expect(state.code).toBe('500');
      expect(state.text).not.toMatch(/select|rahasia/);
    }
  });

  it('menawarkan muat ulang saat file versi lama sudah tidak ada', () => {
    expect(errorState(new TypeError('Failed to fetch dynamically imported module: /assets/a.js')).action).toBe('muat-ulang');
  });
});

it('adminPath hanya menerima halaman admin di website ini', () => {
  expect(['/admin', '/admin/profil', '/admin/catatan/0190-ab'].map(adminPath)).toEqual(['/admin', '/admin/profil', '/admin/catatan/0190-ab']);
  for (const value of ['//jahat.example', 'https://jahat.example/admin', '/admin/../..', '/admin//jahat.example', '/admin/masuk', '/administrator', '/', 1, undefined]) expect(adminPath(value)).toBeUndefined();
});
