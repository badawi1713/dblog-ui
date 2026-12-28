import type { Zodiac } from '~/lib/api';

/** Lambang zodiak, semuanya digambar sendiri dengan satu garis. */
export const zodiacs: Record<Zodiac, { name: string; path: string }> = {
  aries: { name: 'Aries', path: 'M12 21V10.5C12 6 10 3.5 7.3 3.5S3.5 5.4 3.5 7.3 4.8 10 6 10M12 10.5C12 6 14 3.5 16.7 3.5s3.8 1.9 3.8 3.8S19.2 10 18 10' },
  taurus: { name: 'Taurus', path: 'M4.5 3C6 7.5 8.5 9 12 9s6-1.5 7.5-6M12 9a6 6 0 1 0 0 12 6 6 0 0 0 0-12' },
  gemini: { name: 'Gemini', path: 'M4 3.5c5 2.3 11 2.3 16 0M4 20.5c5-2.3 11-2.3 16 0M8.5 5v14M15.5 5v14' },
  cancer: { name: 'Cancer', path: 'M9 9.5a2.75 2.75 0 1 1-5.5 0 2.75 2.75 0 0 1 5.5 0C9 6 5.5 6 3.8 8.5 6 4 15 3 20.5 7M20.5 14.5a2.75 2.75 0 1 1-5.5 0 2.75 2.75 0 0 1 5.5 0M20.2 15.5C18 20 9 21 3.5 17' },
  leo: { name: 'Leo', path: 'M9 15.5a2.75 2.75 0 1 1-5.5 0 2.75 2.75 0 0 1 5.5 0C9 12.5 6.5 10.5 6.5 7.8a4.8 4.8 0 0 1 9.6 0c0 3.7-3.1 6.7-3.1 9.7 0 3.5 4.5 4 7 1.5' },
  virgo: { name: 'Virgo', path: 'M2.5 4.5c1.7 0 2.5 1 2.5 3V18M5 8c0-4.5 5-4.5 5 0v10M10 8c0-4.5 5-4.5 5 0v8c0 3 2 5 5 5M15 10.5c5-4 8.5 3-3 9.5' },
  libra: { name: 'Libra', path: 'M3.5 20.5h17M3.5 15.5H9c-6-4-3.5-11.5 3-11.5s9 7.5 3 11.5h5.5' },
  scorpio: { name: 'Scorpio', path: 'M2.5 4.5c1.7 0 2.5 1 2.5 3V18M5 8c0-4.5 5-4.5 5 0v10M10 8c0-4.5 5-4.5 5 0v8.5c0 2.3 1.5 3 5.5 3M18.5 16.5l3 3-3 3' },
  sagittarius: { name: 'Sagitarius', path: 'M4 20 20 4M11 4h9v9M6 11l7 7' },
  capricorn: { name: 'Capricorn', path: 'M3 4c2.5 0 3.5 1.5 3.5 4v7M6.5 9C6.5 3 13 3 13 9v7c0 3-1.5 5-4 5M13 15.5a3.5 3.5 0 1 1 3.5 3.5C14 19 13 17.5 13 15.5' },
  aquarius: { name: 'Aquarius', path: 'M2.5 10 6.5 6l3.5 4 3.5-4 3.5 4 4-4M2.5 18l4-4 3.5 4 3.5-4 3.5 4 4-4' },
  pisces: { name: 'Pisces', path: 'M5.5 3.5c4.6 5 4.6 12 0 17M18.5 3.5c-4.6 5-4.6 12 0 17M4 12h16' },
};

export const ZodiacIcon = ({ sign, size }: { sign: Zodiac; size: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={zodiacs[sign].path} />
  </svg>
);
