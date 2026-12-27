import { EyeIcon, EyeSlashIcon } from '@phosphor-icons/react';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';

interface FieldProps {
  label: string;
  hint?: string;
  errors?: string[] | undefined;
  children: (props: { id: string; 'aria-invalid': boolean; 'aria-describedby': string | undefined }) => ReactNode;
}

export function Field({ label, hint, errors, children }: FieldProps) {
  const id = useId();
  const invalid = Boolean(errors?.length);
  const described = [hint && `${id}-hint`, invalid && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-bold">{label}</label>
      {children({ id, 'aria-invalid': invalid, 'aria-describedby': described })}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">{hint}</p>}
      {invalid && <p id={`${id}-error`} className="mt-1.5 text-danger">{errors!.join(' ')}</p>}
    </div>
  );
}

/** Password bisa dilihat sebentar untuk mengecek ketikan. Kembali tertutup saat formnya dikirim. */
export function PasswordField({ label, name, autoComplete, hint, errors }: { label: string; name: string; autoComplete: 'current-password' | 'new-password'; hint?: string; errors?: string[] | undefined }) {
  const [shown, setShown] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const form = input.current?.form;
    const hide = () => setShown(false);
    form?.addEventListener('submit', hide);
    return () => form?.removeEventListener('submit', hide);
  }, []);
  const Icon = shown ? EyeSlashIcon : EyeIcon;
  return (
    <Field label={label} errors={errors} {...(hint ? { hint } : {})}>
      {(props) => (
        <div className="relative">
          <input {...props} ref={input} name={name} type={shown ? 'text' : 'password'} autoComplete={autoComplete} autoCapitalize="none" spellCheck={false} required className="field pr-14" />
          <button type="button" aria-label={`${shown ? 'Sembunyikan' : 'Lihat'} ${label.toLowerCase()}`} aria-controls={props.id} onClick={() => setShown(!shown)}
            className="absolute inset-y-0 right-1 my-auto grid size-11 place-items-center rounded-control text-muted hover:text-ink active:translate-y-px"><Icon aria-hidden size={22} /></button>
        </div>
      )}
    </Field>
  );
}

export const CodeField = ({ errors }: { errors?: string[] | undefined }) => (
  <Field label="Kode authenticator" hint="6 angka dari aplikasi authenticator di HP-mu." errors={errors}>
    {(props) => <input {...props} name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required className="field tracking-widest tabular-nums" />}
  </Field>
);

/** Dipanggil setelah galatnya tampil, supaya keyboard dan pembaca layar langsung ada di isian yang perlu dibetulkan. */
export const focusInvalid = (form: HTMLFormElement | null) => form?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus();
export const digits = (value: unknown) => String(value).replace(/\s/g, '');

/** Memakai <dialog> bawaan browser: fokus terkurung di dalam dan Escape menutupnya. */
export function Dialog({ open, onClose, title, low = false, children }: { open: boolean; onClose: () => void; title: string; /** Menempel di bawah layar, dekat jempol. */ low?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);
  return (
    <dialog ref={ref} aria-labelledby={titleId} onClose={onClose}
      className={`${low ? 'mx-auto mt-auto mb-[max(16px,env(safe-area-inset-bottom))]' : 'm-auto'} w-[min(480px,calc(100%-32px))] rounded-panel border-2 border-line bg-paper p-6 text-ink backdrop:bg-scrim`}>
      <h2 id={titleId} className="text-title">{title}</h2>
      {open && children}
    </dialog>
  );
}
