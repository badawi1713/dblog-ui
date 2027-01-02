import { CaretLeftIcon } from '@phosphor-icons/react';
import { Link, useRouter } from '@tanstack/react-router';

/** Kembali ke halaman sebelumnya di website ini, jadi filter dan posisi gulirnya tetap. Yang membuka link-nya langsung diantar ke `to`. */
export function BackLink({ to, className = '' }: { to: '/' | '/arsip' | '/proyek'; className?: string }) {
  const router = useRouter();
  return (
    // z-1, karena kotak nomor catatan yang besar melebar sampai ke atas tombol ini.
    <Link to={to} className={`relative z-1 -ml-2 flex min-h-11 w-fit items-center gap-1 rounded-control pr-3 pl-1 font-bold hover:text-primary hover:underline active:translate-y-px ${className}`}
      onClick={(event) => {
        // Klik dengan Ctrl atau Cmd tetap membuka tab baru.
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !router.history.canGoBack()) return;
        event.preventDefault();
        router.history.back();
      }}><CaretLeftIcon aria-hidden size={20} weight="bold" />Kembali</Link>
  );
}
