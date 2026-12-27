import { type FormEvent, useEffect, useRef, useState } from 'react';
import { ApiError, apiFetch } from '~/lib/api';
import { CodeField, Dialog, digits, focusInvalid, PasswordField } from './form';

export function PasswordCard({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState('');
  return (
    <section aria-labelledby="judul-keamanan" className="mt-12 border-t-2 border-line pt-8">
      <h2 id="judul-keamanan" className="text-title">Keamanan Akun</h2>
      <p className="mt-2 max-w-[60ch] text-muted">Setelah password diganti, perangkat lain yang masih login otomatis keluar.</p>
      <button type="button" className="button button-quiet mt-4" onClick={() => { setNotice(''); setOpen(true); }}>Ganti Password</button>
      <p role="status" className="mt-3 font-bold text-primary">{notice}</p>
      <Dialog open={open} onClose={() => setOpen(false)} title="Ganti Password">
        <PasswordForm email={email} onCancel={() => setOpen(false)} onDone={() => { setOpen(false); setNotice('Password sudah diganti.'); }} />
      </Dialog>
    </section>
  );
}

function PasswordForm({ email, onCancel, onDone }: { email: string; onCancel: () => void; onDone: () => void }) {
  const form = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, setPending] = useState(false);
  useEffect(() => { focusInvalid(form.current); }, [error]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setPending(true);
    setError(null);
    try {
      await apiFetch('/auth/password', { method: 'PUT', body: JSON.stringify({ current_password: values.current_password, new_password: values.new_password, code: digits(values.code) }) });
      onDone();
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError(0, 'Belum tersimpan. Coba lagi.'));
      setPending(false);
    }
  }
  return (
    <form ref={form} method="post" onSubmit={submit} noValidate className="mt-4 space-y-5">
      {error && error.status !== 422 && <p role="alert" className="rounded-control border border-danger p-3 text-danger">{error.status === 401 ? 'Login-mu sudah habis waktunya. Login lagi, lalu ulangi.' : error.message}</p>}
      {/* Pengelola password memakai isian ini untuk tahu akun mana yang diperbarui. */}
      <input type="email" name="email" autoComplete="username" value={email} readOnly hidden />
      <PasswordField label="Password lama" name="current_password" autoComplete="current-password" errors={error?.details.current_password} />
      <PasswordField label="Password baru" name="new_password" autoComplete="new-password" hint="Minimal 12 karakter." errors={error?.details.new_password} />
      <CodeField errors={error?.details.code} />
      <div className="flex justify-end gap-3">
        <button type="button" className="button button-quiet" onClick={onCancel}>Batal</button>
        <button disabled={pending} className="button button-primary">{pending ? 'Sebentar...' : 'Simpan Password'}</button>
      </div>
    </form>
  );
}
