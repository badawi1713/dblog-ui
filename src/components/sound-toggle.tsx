import { SpeakerHighIcon, SpeakerSlashIcon } from '@phosphor-icons/react';
import { getRouteApi } from '@tanstack/react-router';
import { useState } from 'react';
import { play, setMuted } from '~/lib/sound';

const root = getRouteApi('__root__');

export function SoundToggle() {
  const [silent, setSilent] = useState(root.useLoaderData({ select: (config) => config.silent }));
  function toggle() {
    const next = !silent;
    setSilent(next);
    setMuted(next);
    // Contoh bunyinya langsung terdengar saat dinyalakan.
    if (!next) void play('tombol');
  }
  const label = silent ? 'Nyalakan suara' : 'Matikan suara';
  const Icon = silent ? SpeakerSlashIcon : SpeakerHighIcon;
  return (
    <button type="button" onClick={toggle} aria-label={label} title={label}
      className="grid size-11 place-items-center rounded-control text-muted hover:bg-raised hover:text-ink active:translate-y-px">
      <Icon aria-hidden size={20} />
    </button>
  );
}
