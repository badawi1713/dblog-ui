import { LockKeyIcon } from '@phosphor-icons/react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { ApiError, apiFetch } from '~/lib/api';
import { CodeField, Dialog, digits, focusInvalid, PasswordField } from './form';

/** Di samping judul Profil, supaya tidak perlu digulir sampai bawah untuk menemukannya. */
export function PasswordButton({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState('');
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <p role="status" className="font-bold text-primary">{notice}</p>
      <button type="button" className="button button-quiet px-4" onClick={() => { setNotice(''); setOpen(true); }}><LockKeyIcon aria-hidden size={20} />Ganti Password</button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Ganti Password">
        <p className="mt-3 text-muted">Setelah password diganti, perangkat lain yang masih login otomatis keluar.</p>
        <PasswordForm email={email} onCancel={() => setOpen(false)} onDone={() => { setOpen(false); setNotice('Password sudah diganti.'); }} />
      </Dialog>
    </div>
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
