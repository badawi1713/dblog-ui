import type { CSSProperties } from 'react';

/** Giliran muncul untuk animate-pop-in. Kalender memakai baris + kolom, jadi tanggalnya muncul menyerong. */
export const order = (i: number) => ({ '--i': i }) as CSSProperties;
