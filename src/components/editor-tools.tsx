import { type Icon, SmileyIcon, TextBIcon, TextItalicIcon, TextStrikethroughIcon } from '@phosphor-icons/react';
import type { ChainedCommands, Editor } from '@tiptap/core';
import type { ReactNode } from 'react';
import { emojiGroups } from '~/lib/emoji';

export interface MarkTool { label: string; Icon: Icon; name: string; run: (chain: ChainedCommands) => void }
/** Format yang ada di semua editor. */
export const basicMarks: MarkTool[] = [
  { label: 'Tebal', Icon: TextBIcon, name: 'bold', run: (c) => c.toggleBold().run() },
  { label: 'Miring', Icon: TextItalicIcon, name: 'italic', run: (c) => c.toggleItalic().run() },
  { label: 'Coret', Icon: TextStrikethroughIcon, name: 'strike', run: (c) => c.toggleStrike().run() },
];

export function Tool({ label, pressed, expanded, disabled, className = '', onClick, children }: { label: string; pressed?: boolean | undefined; expanded?: boolean; disabled?: boolean; className?: string; onClick: () => void; children: ReactNode }) {
  return (
    // mousedown dicegah supaya pilihan teks di editor tidak hilang saat tombol ditekan.
    <button type="button" title={label} aria-label={label} aria-pressed={pressed} aria-expanded={expanded} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={onClick}
      className={`grid size-11 shrink-0 place-items-center rounded-control hover:bg-moss lg:w-[38px] active:translate-y-px disabled:opacity-40 aria-expanded:bg-moss aria-pressed:bg-primary aria-pressed:text-on-primary ${className}`}>{children}</button>
  );
}

export const EmojiTool = ({ open, onToggle }: { open: boolean; onToggle: () => void }) => <Tool label="Emoji" expanded={open} onClick={onToggle}><SmileyIcon aria-hidden size={20} /></Tool>;

/** Tetap terbuka setelah memilih, supaya bisa menambah beberapa emoji sekaligus. Escape menutupnya tanpa menutup dialog. */
export const EmojiPanel = ({ editor, onClose }: { editor: Editor; onClose: () => void }) => (
  <div role="group" aria-label="Pilih emoji" className="mt-1 max-h-52 overflow-y-auto overscroll-contain border-t border-line pt-1"
    onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); } }}>
    {emojiGroups.map(({ label, items }) => (
      <div key={label}>
        <p className="px-2 pt-1.5 text-sm text-muted">{label}</p>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))]">
          {items.map(([emoji, name]) => (
            <button key={emoji} type="button" title={name} aria-label={name} onMouseDown={(e) => e.preventDefault()} onClick={() => editor.commands.insertContent(emoji)}
              className="grid h-11 place-items-center rounded-control text-2xl hover:bg-moss active:translate-y-px">{emoji}</button>
          ))}
        </div>
      </div>
    ))}
  </div>
);
