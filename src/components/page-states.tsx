import { Link, useLocation, useRouter, useRouterState } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { adminPath, errorState } from '~/lib/error-state';
import { Clouds, Scenery, Stars } from './scenery';

/** Penampang batang kayu dari logo, dilihat dari atas. Menggantikan angka nol di kode error. */
function TreeRings({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" className={className}>
      <circle cx="50" cy="50" r="48" className="fill-log-bark" />
      <circle cx="50" cy="50" r="40" className="fill-log-face" />
      <g fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-log-ring">
        <path d="M50 21a29 29 0 1 1-17 5.5" /><path d="M66 50a16 16 0 1 1-6-12.5" />
      </g>
      <circle cx="50" cy="50" r="4" className="fill-log-ring" />
    </svg>
  );
}

// Di kanan, supaya awannya tidak lewat di belakang angka.
const besideText = [[1000, 60, 0.9, 46], [1400, 110, 1.1, 54]];

/** Di website, langitnya diteruskan sampai bukit di footer (lihat .state-page di styles.css). Admin tidak punya footer, jadi bukitnya digambar di sini. */
function StatePage({ code, title, text, children, alert = false }: { code: string; title: string; text: string; children: ReactNode; alert?: boolean }) {
  const inAdmin = useLocation({ select: ({ pathname }) => pathname.startsWith('/admin') });
  return (
    <section role={alert ? 'alert' : undefined} className="state-page relative overflow-hidden bg-sky">
      <Stars className="top-0 right-0 bottom-1/2 left-3/4 sm:bottom-2/5 sm:left-1/2" />
      <Clouds at={besideText} />
      <div className="shell relative z-1 pt-10 pb-16 sm:pt-14">
        <p aria-hidden className="figure-number flex items-center gap-[0.04em] text-state text-primary">
          {code ? [...code].map((digit, i) => (digit === '0' ? <TreeRings key={i} className="size-[0.72em]" /> : <span key={i}>{digit}</span>)) : <TreeRings className="size-[0.72em]" />}
        </p>
        <h1 className="mt-6 text-section">{title}</h1>
        <p className="mt-3 max-w-[48ch] text-lead">{text}</p>
        <div className="mt-7 flex flex-wrap gap-3">{children}</div>
      </div>
      {inAdmin && <Scenery className="h-28 sm:h-[max(11rem,11.5vw)]" />}
    </section>
  );
}

export function NotFoundPage() {
  const inAdmin = useLocation({ select: ({ pathname }) => pathname.startsWith('/admin') });
  return (
    <StatePage code="404" title="Halamannya nggak ketemu" text="Mungkin alamatnya salah ketik, atau isinya sudah nggak ditampilkan.">
      <Link to={inAdmin ? '/admin' : '/arsip'} className="button button-primary">{inAdmin ? 'Buka Daftar Catatan' : 'Buka Log'}</Link>
      <Link to="/" className="button button-quiet">Ke Beranda</Link>
    </StatePage>
  );
}

export function ErrorPage({ error }: { error: unknown }) {
  const router = useRouter();
  const loading = useRouterState({ select: (state) => state.isLoading });
  const here = useLocation({ select: ({ pathname }) => adminPath(pathname) });
  const { action, ...state } = errorState(error);
  return (
    <StatePage {...state} alert>
      {action === 'login' && <Link to="/admin/masuk" search={here ? { ke: here } : {}} className="button button-primary">Login</Link>}
      {action === 'ulang' && <button type="button" disabled={loading} className="button button-primary" onClick={() => router.invalidate()}>{loading ? 'Sebentar...' : 'Coba lagi'}</button>}
      {action === 'muat-ulang' && <button type="button" className="button button-primary" onClick={() => window.location.reload()}>Muat Ulang</button>}
      <Link to="/" className="button button-quiet">Ke Beranda</Link>
    </StatePage>
  );
}
