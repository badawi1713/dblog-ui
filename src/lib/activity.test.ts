import { expect, test } from 'vitest';
import { changedFields, headline } from './activity';

test('kalimatnya menyebut jenis data', () => {
  expect(headline({ action: 'updated', type: 'project' })).toBe('Mengubah proyek');
  expect(headline({ action: 'created', type: 'media' })).toBe('Mengupload gambar');
  expect(headline({ action: 'login_failed', type: 'user' })).toBe('Gagal login ke admin');
});

test('perubahan ditulis dari dan menjadi, tanpa nilai yang disembunyikan', () => {
  expect(changedFields({
    action: 'updated',
    old_values: { title: 'Sama', status: 'privat', stack: [], body_md: { length: 1200 }, birth_date: null },
    new_values: { title: 'Sama', status: 'publik', stack: ['React', 'Vite'], body_md: { length: 1200 }, birth_date: null },
  })).toEqual([
    { key: 'status', label: 'Status', values: { from: 'privat', to: 'publik' } },
    { key: 'stack', label: 'Teknologi', values: { from: 'kosong', to: 'React, Vite' } },
    { key: 'body_md', label: 'Isi', values: { from: '1.200 karakter', to: '1.200 karakter' } },
    { key: 'birth_date', label: 'Tanggal lahir', values: null },
  ]);
  expect(changedFields({ action: 'updated', old_values: null, new_values: { name: 'x' } })).toEqual([]);
});
