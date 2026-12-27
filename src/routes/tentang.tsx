import { createFileRoute, redirect } from '@tanstack/react-router';

/** Alamat lama halaman Profil. */
export const Route = createFileRoute('/tentang')({
  beforeLoad: () => { throw redirect({ to: '/profil', statusCode: 301 }); },
});
