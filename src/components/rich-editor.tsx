import {
  ArrowUUpLeftIcon, ArrowUUpRightIcon, CodeBlockIcon, CodeIcon, type Icon, ImageIcon, LinkIcon, ListBulletsIcon, ListNumbersIcon,
  MinusIcon, QuotesIcon, TableIcon, TextBIcon, TextHOneIcon, TextHThreeIcon, TextHTwoIcon, TextItalicIcon, TextStrikethroughIcon,
} from '@phosphor-icons/react';
import { type ChainedCommands, type Editor, Extension } from '@tiptap/core';
import { Placeholder } from '@tiptap/extensions';
import { Markdown } from '@tiptap/markdown';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import { Suggestion } from '@tiptap/suggestion';
import { type Ref, useImperativeHandle, useMemo, useRef, useState } from 'react';
import type { Cover } from '~/lib/api';
import { mediaUrl } from '~/lib/api';
import { contentExtensions } from '~/lib/editor-extensions';
import { isSafeLink } from '~/lib/markdown';

export interface RichEditorHandle { insertImage: (image: Cover) => void }
interface Block { label: string; hint: string; Icon: Icon; run: (chain: ChainedCommands) => void; active?: (editor: Editor) => boolean }
interface SlashState { items: Block[]; index: number; left: number; top: number; pick: (item: Block) => void }

// Judul halaman sudah h1, jadi "Judul" di sini tampil sebagai h2 di website.
const blocks = (askImage: () => void): Block[] => [
  { label: 'Judul', hint: 'Bagian besar', Icon: TextHOneIcon, run: (c) => c.toggleHeading({ level: 1 }).run(), active: (e) => e.isActive('heading', { level: 1 }) },
  { label: 'Subjudul', hint: 'Bagian di dalam judul', Icon: TextHTwoIcon, run: (c) => c.toggleHeading({ level: 2 }).run(), active: (e) => e.isActive('heading', { level: 2 }) },
  { label: 'Judul kecil', hint: 'Bagian paling kecil', Icon: TextHThreeIcon, run: (c) => c.toggleHeading({ level: 3 }).run(), active: (e) => e.isActive('heading', { level: 3 }) },
  { label: 'Daftar poin', hint: 'Tanpa urutan', Icon: ListBulletsIcon, run: (c) => c.toggleBulletList().run(), active: (e) => e.isActive('bulletList') },
  { label: 'Daftar nomor', hint: 'Berurutan', Icon: ListNumbersIcon, run: (c) => c.toggleOrderedList().run(), active: (e) => e.isActive('orderedList') },
  { label: 'Kutipan', hint: 'Kalimat orang lain', Icon: QuotesIcon, run: (c) => c.toggleBlockquote().run(), active: (e) => e.isActive('blockquote') },
  { label: 'Blok kode', hint: 'Beberapa baris kode', Icon: CodeBlockIcon, run: (c) => c.toggleCodeBlock().run(), active: (e) => e.isActive('codeBlock') },
  { label: 'Gambar', hint: 'Upload dari perangkat', Icon: ImageIcon, run: (c) => { c.run(); askImage(); } },
  { label: 'Tabel', hint: 'Misalnya set dan beban', Icon: TableIcon, run: (c) => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
  { label: 'Garis pemisah', hint: 'Memisahkan dua bagian', Icon: MinusIcon, run: (c) => c.setHorizontalRule().run() },
];
const marks = [
  { label: 'Tebal', Icon: TextBIcon, name: 'bold', run: (c: ChainedCommands) => c.toggleBold().run() },
  { label: 'Miring', Icon: TextItalicIcon, name: 'italic', run: (c: ChainedCommands) => c.toggleItalic().run() },
  { label: 'Coret', Icon: TextStrikethroughIcon, name: 'strike', run: (c: ChainedCommands) => c.toggleStrike().run() },
  { label: 'Kode', Icon: CodeIcon, name: 'code', run: (c: ChainedCommands) => c.toggleCode().run() },
] as const;
const tableActions = [
  ['Tambah baris', (c: ChainedCommands) => c.addRowAfter().run()],
  ['Tambah kolom', (c: ChainedCommands) => c.addColumnAfter().run()],
  ['Hapus baris', (c: ChainedCommands) => c.deleteRow().run()],
  ['Hapus kolom', (c: ChainedCommands) => c.deleteColumn().run()],
  ['Hapus tabel', (c: ChainedCommands) => c.deleteTable().run()],
] as const;

const LOOKS_LIKE_MARKDOWN = /^(#{1,6} |[-*] |\d+\. |> |```|\|.+\|)|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)/m;
const imageOf = (files: FileList | undefined) => [...(files ?? [])].find((file) => file.type.startsWith('image/'));

export function RichEditor({ ref, label, value, describedBy, onChange, onImage }: {
  ref: Ref<RichEditorHandle>; label: string; value: string; describedBy: string | undefined;
  onChange: (markdown: string) => void; onImage: (file?: File) => void;
}) {
  const [slash, setSlash] = useState<SlashState | null>(null);
  const [linking, setLinking] = useState(false);
  // Tiptap menyimpan fungsi dari render pertama, jadi versi terbaru dibaca lewat ref.
  const latest = useRef({ onChange, onImage, slash });
  latest.current = { onChange, onImage, slash };
  const items = useMemo(() => blocks(() => latest.current.onImage()), []);

  const editor: Editor = useEditor({
    extensions: useMemo(() => [
      ...contentExtensions,
      Markdown,
      Placeholder.configure({ placeholder: 'Mulai nulis, atau ketik / buat nambah judul, daftar, gambar, atau tabel' }),
      slashMenu(items, () => latest.current.slash, setSlash),
    ], [items]),
    content: value,
    contentType: 'markdown',
    injectCSS: false,
    onUpdate: ({ editor: e }) => latest.current.onChange(e.getMarkdown()),
    editorProps: {
      attributes: { role: 'textbox', 'aria-multiline': 'true', 'aria-label': label, class: 'prose', ...(describedBy ? { 'aria-describedby': describedBy } : {}) },
      handlePaste: (_view, event): boolean => {
        const image = imageOf(event.clipboardData?.files);
        if (image) { latest.current.onImage(image); return true; }
        const text = event.clipboardData?.getData('text/plain') ?? '';
        if (event.clipboardData?.getData('text/html') || !LOOKS_LIKE_MARKDOWN.test(text) || editor.isActive('codeBlock')) return false;
        return editor.commands.insertContent(text, { contentType: 'markdown' });
      },
      handleDrop: (_view, event) => {
        const image = imageOf(event.dataTransfer?.files);
        if (!image) return false;
        latest.current.onImage(image);
        return true;
      },
    },
  });

  useImperativeHandle(ref, () => ({
    insertImage: ({ id, width, height, alt }) => {
      // Kurung siku di keterangan akan memutus sintaks gambar Markdown.
      // Disisipkan setelah teks yang terpilih, supaya teks itu tidak tertimpa.
      editor.chain().focus().setTextSelection(editor.state.selection.to).setImage({ src: `${mediaUrl(id)}#${width}x${height}`, alt: alt.replace(/[[\]\\]/g, '') }).run();
    },
  }), [editor]);

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      marks: marks.map(({ name }) => e.isActive(name)),
      blocks: items.map((item) => item.active?.(e) ?? false),
      link: e.isActive('link'), table: e.isActive('table'), undo: e.can().undo(), redo: e.can().redo(),
    }),
  });
  const chain = () => editor.chain().focus();
  const markButtons = marks.map(({ label: name, Icon: MarkIcon, run }, i) => (
    <Tool key={name} label={name} pressed={state.marks[i]!} onClick={() => run(chain())}><MarkIcon aria-hidden size={20} /></Tool>
  ));
  const linkButton = <Tool label="Link" pressed={state.link} onClick={() => setLinking(true)}><LinkIcon aria-hidden size={20} /></Tool>;

  return (
    <div className="rounded-image border-2 border-field bg-paper focus-within:border-primary">
      <div role="toolbar" aria-label="Format tulisan" className="sticky top-0 z-10 rounded-t-image border-b border-line bg-raised p-1.5">
        {/* Di HP cukup satu baris yang digeser, supaya tulisannya tetap kelihatan di atas keyboard. Jaraknya membuat ikon di ujung terpotong, tanda masih ada lanjutannya. */}
        <div className="flex gap-0.5 max-sm:gap-1.5 max-sm:overflow-x-auto max-sm:overscroll-x-contain sm:flex-wrap">
          <Tool label="Undo" disabled={!state.undo} onClick={() => chain().undo().run()}><ArrowUUpLeftIcon aria-hidden size={20} /></Tool>
          <Tool label="Redo" disabled={!state.redo} onClick={() => chain().redo().run()}><ArrowUUpRightIcon aria-hidden size={20} /></Tool>
          {markButtons}
          {linkButton}
          {items.map(({ label: name, Icon: BlockIcon, run, active }, i) => (
            <Tool key={name} label={name} pressed={active ? state.blocks[i]! : undefined} onClick={() => run(chain())}><BlockIcon aria-hidden size={20} /></Tool>
          ))}
        </div>
        {state.table && (
          <div className="mt-1 flex flex-wrap gap-1 border-t border-line pt-1">
            {tableActions.map(([name, run]) => <button key={name} type="button" onClick={() => run(chain())} className="min-h-11 rounded-control px-3 font-semibold hover:bg-moss">{name}</button>)}
          </div>
        )}
        {linking && <LinkBar editor={editor} onClose={() => { setLinking(false); editor.commands.focus(); }} />}
      </div>
      <BubbleMenu editor={editor} shouldShow={({ editor: e, state: s }) => !s.selection.empty && !e.isActive('image') && !e.isActive('codeBlock')}
        className="z-20 flex gap-0.5 rounded-image border-2 border-line bg-raised p-1 max-sm:hidden">
        {markButtons}{linkButton}
      </BubbleMenu>
      <EditorContent editor={editor} className="px-4 py-5 sm:px-6" />
      {slash && slash.items.length > 0 && (
        <ul role="listbox" aria-label="Sisipkan" className="fixed z-30 max-h-72 w-72 overflow-y-auto rounded-image border-2 border-line bg-raised p-1.5" style={{ left: slash.left, top: slash.top }}>
          {slash.items.map((item, i) => (
            <li key={item.label} role="option" aria-selected={i === slash.index} onMouseDown={(e) => { e.preventDefault(); slash.pick(item); }}
              ref={i === slash.index ? (node) => node?.scrollIntoView({ block: 'nearest' }) : undefined}
              className="flex min-h-12 cursor-pointer items-center gap-3 rounded-control px-3 hover:bg-moss aria-selected:bg-moss">
              <item.Icon aria-hidden size={22} className="shrink-0 text-primary" />
              <span><span className="block leading-tight font-bold">{item.label}</span><span className="block text-sm text-muted">{item.hint}</span></span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Tool({ label, pressed, disabled, onClick, children }: { label: string; pressed?: boolean | undefined; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    // mousedown dicegah supaya pilihan teks di editor tidak hilang saat tombol ditekan.
    <button type="button" title={label} aria-label={label} aria-pressed={pressed} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={onClick}
      className="grid size-11 shrink-0 place-items-center rounded-control hover:bg-moss lg:w-[38px] active:translate-y-px disabled:opacity-40 aria-pressed:bg-primary aria-pressed:text-on-primary">{children}</button>
  );
}

function LinkBar({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const [url, setUrl] = useState<string>(() => editor.getAttributes('link').href ?? '');
  const [wrong, setWrong] = useState(false);
  function apply() {
    const typed = url.trim();
    const href = /^[\w-]+(\.[\w-]+)+(\/|$)/.test(typed) ? `https://${typed}` : typed;
    if (!isSafeLink(href)) return setWrong(true);
    const selection = editor.state.selection;
    const link = editor.chain().focus().extendMarkRange('link');
    if (selection.empty && !editor.isActive('link')) link.insertContent({ type: 'text', text: href, marks: [{ type: 'link', attrs: { href } }] }).run();
    else link.setLink({ href }).run();
    onClose();
  }
  return (
    <div className="mt-1 flex flex-wrap items-center gap-2 border-t border-line p-1 pt-2">
      {/* Bukan <form>, karena editor ini berada di dalam form catatan. */}
      <input autoFocus aria-label="Alamat link" aria-invalid={wrong} inputMode="url" placeholder="https://" value={url} onChange={(e) => { setUrl(e.target.value); setWrong(false); }}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } if (e.key === 'Escape') { e.preventDefault(); onClose(); } }} className="field min-w-0 flex-1 basis-52" />
      <button type="button" className="button button-primary" onClick={apply}>Pasang</button>
      {editor.isActive('link') && <button type="button" className="button button-quiet" onClick={() => { editor.chain().focus().extendMarkRange('link').unsetLink().run(); onClose(); }}>Lepas</button>}
      <button type="button" className="button button-quiet" onClick={onClose}>Batal</button>
      {wrong && <p role="alert" className="basis-full text-danger">Alamatnya harus diawali https://, mailto:, atau / buat halaman di website ini.</p>}
    </div>
  );
}

function slashMenu(all: Block[], current: () => SlashState | null, set: (state: SlashState | null) => void) {
  return Extension.create({
    name: 'slashMenu',
    addProseMirrorPlugins() {
      return [Suggestion<Block, Block>({
        editor: this.editor,
        char: '/',
        allow: ({ state }) => !state.selection.$from.parent.type.spec.code,
        items: ({ query }) => all.filter((item) => item.label.toLowerCase().includes(query.toLowerCase())),
        command: ({ editor, range, props }) => props.run(editor.chain().focus().deleteRange(range)),
        render: () => {
          const show = ({ items, clientRect, command }: { items: Block[]; clientRect?: (() => DOMRect | null) | null; command: (item: Block) => void }) => {
            const rect = clientRect?.();
            if (!rect) return set(null);
            const below = rect.bottom + 296 < innerHeight;
            set({ items, index: 0, pick: command, left: Math.max(8, Math.min(rect.left, innerWidth - 296)), top: below ? rect.bottom + 8 : Math.max(8, rect.top - 296) });
          };
          return {
            onStart: show,
            onUpdate: show,
            onExit: () => set(null),
            onKeyDown: ({ event }) => {
              const state = current();
              if (!state || state.items.length === 0) return false;
              if (event.key === 'Escape') { set(null); return true; }
              if (event.key === 'Enter' || event.key === 'Tab') { state.pick(state.items[state.index]!); return true; }
              const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
              if (!step) return false;
              set({ ...state, index: (state.index + step + state.items.length) % state.items.length });
              return true;
            },
          };
        },
      })];
    },
  });
}
