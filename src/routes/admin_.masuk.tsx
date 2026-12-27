import { createFileRoute, Link, redirect, useRouter } from '@tanstack/react-router';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { CodeField, digits, Field, focusInvalid, PasswordField } from '~/components/form';
import { Scenery, Stars } from '~/components/scenery';
import { ThemeToggle } from '~/components/theme-toggle';
import { ApiError, apiFetch } from '~/lib/api';
import { adminPath } from '~/lib/error-state';
import { site } from '~/lib/site';

export const Route = createFileRoute('/admin_/masuk')({
  // Kuncinya selalu diisi, karena router menggabungkan hasil ini dengan nilai mentah dari alamat.
  validateSearch: (raw: Record<string, unknown>): { ke?: string } => ({ ke: adminPath(raw.ke) }),
  // Yang sudah login langsung dibawa ke admin. Kalau pengecekannya gagal, formnya tetap tampil.
  beforeLoad: async ({ search }) => {
    const signedIn = await apiFetch('/auth/me').then(() => true, () => false);
    if (signedIn) throw redirect({ to: search.ke ?? '/admin', replace: true });
  },
  head: () => ({ meta: [{ title: `Masuk | ${site.name}` }, { name: 'robots', content: 'noindex, nofollow' }] }),
  component: Login,
});

function Login() {
  const router = useRouter();
  const { ke = '/admin' } = Route.useSearch();
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, setPending] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!error || !form.current) return;
    // Kode yang ditolak tidak bisa dipakai ulang, jadi dikosongkan.
    if (error.status === 401) {
      form.current.querySelector<HTMLInputElement>('[name=code]')!.value = '';
      form.current.querySelector<HTMLInputElement>('[name=password]')!.focus();
    } else focusInvalid(form.current);
  }, [error]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ ...values, code: digits(values.code) }) });
      router.history.push(ke);
    } catch (e) {
      setError(e as ApiError);
      setPending(false);
    }
  }

  // Pesan 401 umum adalah "perlu masuk dulu", yang membingungkan di halaman masuk itu sendiri.
  // Pesan 401 umum adalah "perlu masuk dulu", yang membingungkan di halaman masuk itu sendiri. Galat 422 sudah tampil di isiannya.
  const message = error?.status === 401 ? 'Email, password, atau kodenya nggak cocok. Kalau kodenya sudah dipakai, tunggu kode berikutnya.' : error?.status === 422 ? null : error?.message;
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-sky">
      <Stars className="inset-x-0 top-0 h-1/2" />
      <header className="shell relative z-1 flex h-16 items-center justify-between gap-4 sm:h-24">
        <Link to="/" className="flex min-h-11 items-center gap-2.5 font-display text-2xl font-bold hover:text-primary"><img src={site.icon} alt="" width={36} height={36} />{site.name}</Link>
        <ThemeToggle />
      </header>
      <main className="relative z-1 mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-6">
        <div className="rounded-panel bg-paper px-6 py-8 sm:px-10 sm:py-10">
          <h1 className="text-section">Masuk ke Admin</h1>
          {/* method="post" menjaga kata sandi tidak masuk ke alamat kalau JavaScript belum siap. */}
          <form ref={form} method="post" onSubmit={submit} className="mt-6 space-y-5" noValidate>
            {message && <p role="alert" className="rounded-control border border-danger p-3 text-danger">{message}</p>}
            <Field label="Email" errors={error?.details.email}>
              {(props) => <input {...props} name="email" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required className="field" />}
            </Field>
            <PasswordField label="Password" name="password" autoComplete="current-password" errors={error?.details.password} />
            <CodeField errors={error?.details.code} />
            <button disabled={pending} className="button button-primary w-full">{pending ? 'Sebentar...' : 'Masuk'}</button>
          </form>
          <details className="mt-4">
            <summary className="flex min-h-11 w-fit items-center font-bold underline underline-offset-4">Lupa password?</summary>
            <p className="mt-1 text-muted">Demi keamanan, password cuma bisa direset langsung dari server. Langkahnya ada di README backend, bagian keamanan.</p>
          </details>
        </div>
      </main>
      <Scenery className="h-28 sm:h-[max(9rem,9vw)]" />
    </div>
  );
}
