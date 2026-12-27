import { notFound } from '@tanstack/react-router';
import { ApiError, apiFetch } from './api';

export const savedSearch = (raw: Record<string, unknown>): { tersimpan?: true } => (raw.tersimpan ? { tersimpan: true } : {});

/** "baru" membuka form kosong. Id yang salah bentuk (422) sama artinya dengan tidak ada. */
export async function recordLoader<T>(path: string, id: string): Promise<T | null> {
  if (id === 'baru') return null;
  try {
    return (await apiFetch<{ data: T }>(`${path}/${encodeURIComponent(id)}`)).data;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 422)) throw notFound();
    throw error;
  }
}
