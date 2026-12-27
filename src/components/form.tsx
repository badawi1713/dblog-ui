import { type ReactNode, useEffect, useId, useRef } from 'react';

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
      <label htmlFor={id} className="mb-1.5 block font-medium">{label}</label>
      {children({ id, 'aria-invalid': invalid, 'aria-describedby': described })}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">{hint}</p>}
      {invalid && <p id={`${id}-error`} className="mt-1.5 text-danger">{errors!.join(' ')}</p>}
    </div>
  );
}

/** Memakai <dialog> bawaan browser: fokus terkurung di dalam dan Escape menutupnya. */
export function Dialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);
  return (
    <dialog ref={ref} aria-labelledby={titleId} onClose={onClose}
      className="m-auto w-[min(480px,calc(100%-32px))] rounded-image border border-line bg-paper p-6 text-ink backdrop:bg-black/50">
      <h2 id={titleId} className="text-xl font-semibold">{title}</h2>
      {open && children}
    </dialog>
  );
}
