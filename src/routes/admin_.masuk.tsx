import { createFileRoute, useRouter } from '@tanstack/react-router';
import { type FormEvent, useState } from 'react';
import { Field } from '~/components/form';
import { ApiError, apiFetch } from '~/lib/api';
import { site } from '~/lib/site';

export const Route = createFileRoute('/admin_/masuk')({
  head: () => ({ meta: [{ title: `Masuk | ${site.name}` }, { name: 'robots', content: 'noindex, nofollow' }] }),
  component: Login,
});

function Login() {
  const router = useRouter();
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ ...form, code: String(form.code).replace(/\s/g, '') }) });
      await router.navigate({ to: '/admin' });
    } catch (e) {
      setError(e as ApiError);
      setPending(false);
    }
  }

  // Pesan 401 umum adalah "perlu masuk dulu", yang membingungkan di halaman masuk itu sendiri.
  const message = error?.status === 401 ? 'Email, kata sandi, atau kodenya tidak cocok. Kode yang sudah dipakai harus ditunggu gantinya.' : error?.message;
  return (
    <main className="shell flex min-h-dvh max-w-md flex-col justify-center py-10">
      <h1 className="text-3xl font-semibold">Masuk ke {site.name}</h1>
      {/* method="post" menjaga kata sandi tidak masuk ke alamat kalau JavaScript belum siap. */}
      <form method="post" onSubmit={submit} className="mt-8 space-y-5" noValidate>
        {message && <p role="alert" className="rounded-control border border-danger p-3 text-danger">{message}</p>}
        <Field label="Email" errors={error?.details.email}>
          {(props) => <input {...props} name="email" type="email" autoComplete="username" required className="field" />}
        </Field>
        <Field label="Kata sandi" errors={error?.details.password}>
          {(props) => <input {...props} name="password" type="password" autoComplete="current-password" required className="field" />}
        </Field>
        <Field label="Kode authenticator" hint="6 angka dari aplikasi authenticator." errors={error?.details.code}>
          {(props) => <input {...props} name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required className="field tabular-nums" />}
        </Field>
        <button disabled={pending} className="button button-primary w-full">{pending ? 'Memeriksa...' : 'Masuk'}</button>
      </form>
    </main>
  );
}
