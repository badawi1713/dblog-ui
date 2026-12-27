import { Link, useRouter } from '@tanstack/react-router';
import { ApiError } from '~/lib/api';

export function NotFoundPage() {
  return (
    <div className="shell pt-12 pb-24">
      <p aria-hidden className="figure-number text-figure text-primary">404</p>
      <h1 className="mt-8 text-section">Catatan ini tidak ada</h1>
      <p className="mt-4 text-lead text-muted">Mungkin alamatnya salah ketik, atau catatannya sudah ditarik.</p>
      <p className="mt-8"><Link to="/arsip" className="button button-primary">Buka arsip</Link></p>
    </div>
  );
}

export function ErrorPage({ error }: { error: unknown }) {
  const router = useRouter();
  return (
    <div className="shell pt-16 pb-24" role="alert">
      <h1 className="text-section">Halaman gagal dimuat</h1>
      <p className="mt-4 text-lg text-muted">{error instanceof ApiError ? error.message : 'Terjadi kesalahan. Coba muat ulang.'}</p>
      <p className="mt-6"><button type="button" className="button button-primary" onClick={() => router.invalidate()}>Coba lagi</button></p>
    </div>
  );
}

export function PendingPage() {
  return <p role="status" className="shell pt-12 text-lg text-muted">Memuat catatan...</p>;
}
