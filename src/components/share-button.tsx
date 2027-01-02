import { CheckIcon, ShareNetworkIcon } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';

const SHOWN_MS = 3000;

/** Di layar sentuh membuka menu berbagi bawaan HP. Di laptop menu itu jarang memuat aplikasi chat, jadi link-nya langsung disalin. */
export function ShareButton({ title, query = '', label = 'Bagikan' }: { title: string; /** Pembeda pratinjaunya, misalnya "?target=1". Bukan "#", karena bagian itu tidak pernah sampai ke server. */ query?: string; label?: string }) {
  const [result, setResult] = useState<'copied' | 'failed' | null>(null);
  useEffect(() => {
    if (result !== 'copied') return;
    const timer = setTimeout(() => setResult(null), SHOWN_MS);
    return () => clearTimeout(timer);
  }, [result]);

  async function share() {
    // Tanpa ?query yang sedang terbuka, supaya yang dibagikan selalu alamat bersihnya.
    const url = location.origin + location.pathname + query;
    if (matchMedia('(pointer: coarse)').matches && 'share' in navigator) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // Menunya ditutup sendiri oleh pengunjung.
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setResult('copied');
    } catch {
      setResult('failed');
    }
  }

  const Icon = result === 'copied' ? CheckIcon : ShareNetworkIcon;
  return (
    <div>
      <button type="button" onClick={share} className="button button-quiet min-w-40"><Icon aria-hidden size={20} weight="bold" />{result === 'copied' ? 'Link disalin' : label}</button>
      <p role="status" className={result === 'failed' ? 'mt-2 text-danger' : 'sr-only'}>{result === 'failed' ? 'Belum bisa disalin. Salin dari kolom alamat browser, ya.' : result === 'copied' ? 'Link disalin' : ''}</p>
    </div>
  );
}
