import { MoonIcon, SunIcon } from '@phosphor-icons/react';
import { THEME_COOKIE, type Theme } from '~/lib/config';

function currentTheme(): Theme {
  const chosen = document.documentElement.dataset.theme;
  if (chosen) return chosen as Theme;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang';
}

/** Pilihan disimpan di cookie supaya server langsung mengirim tema yang benar, tanpa kedip. */
export function ThemeToggle() {
  function toggle() {
    const next: Theme = currentTheme() === 'gelap' ? 'terang' : 'gelap';
    const apply = () => { document.documentElement.dataset.theme = next; };
    if (document.startViewTransition) document.startViewTransition(apply);
    else apply();
    document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
  }
  return (
    <button type="button" data-suara-tombol onClick={toggle} aria-label="Ganti tema terang atau gelap"
      className="-mr-3 grid size-11 place-items-center rounded-control text-muted hover:bg-raised hover:text-ink active:translate-y-px">
      <SunIcon aria-hidden size={20} className="sun" />
      <MoonIcon aria-hidden size={20} className="moon" />
    </button>
  );
}
