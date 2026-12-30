import {
  AlignCenterHorizontalIcon, AlignLeftIcon, AlignRightIcon, ArrowDownIcon, ArrowUpIcon, MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon,
  ArrowUUpLeftIcon, ArrowUUpRightIcon, CodeBlockIcon, CodeIcon, HighlighterIcon, type Icon, ImageIcon, LinkIcon, ListBulletsIcon, ListNumbersIcon,
  MinusIcon, QuotesIcon, TableIcon, TextHOneIcon, TextHThreeIcon, TextHTwoIcon,
} from '@phosphor-icons/react';
import { type ChainedCommands, type Editor, Extension } from '@tiptap/core';
import { Placeholder } from '@tiptap/extensions';
import { Markdown } from '@tiptap/markdown';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import { Suggestion } from '@tiptap/suggestion';
import { type Ref, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { contentExtensions } from '~/lib/editor-extensions';
import { type Align, readLayout, writeLayout } from '~/lib/image-layout';
import { type Highlight, HIGHLIGHTS, isSafeLink } from '~/lib/markdown';
import { PokeballIcon } from './pokeball-icon';
import { basicMarks, EmojiPanel, EmojiTool, type MarkTool, Tool } from './editor-tools';

export interface RichEditorHandle { insertImage: (image: { src: string; alt: string }) => void }
interface Block { label: string; hint: string; Icon: Icon | typeof PokeballIcon; run: (chain: ChainedCommands) => void; active?: (editor: Editor) => boolean }
interface SlashState { items: Block[]; index: number; left: number; top: number; pick: (item: Block) => void }

// Judul halaman sudah h1, jadi "Judul" di sini tampil sebagai h2 di website.
const blocks = (askImage: () => void, askPokemon: () => void): Block[] => [
  { label: 'Judul', hint: 'Bagian besar', Icon: TextHOneIcon, run: (c) => c.toggleHeading({ level: 1 }).run(), active: (e) => e.isActive('heading', { level: 1 }) },
  { label: 'Subjudul', hint: 'Bagian di dalam judul', Icon: TextHTwoIcon, run: (c) => c.toggleHeading({ level: 2 }).run(), active: (e) => e.isActive('heading', { level: 2 }) },
  { label: 'Judul kecil', hint: 'Bagian paling kecil', Icon: TextHThreeIcon, run: (c) => c.toggleHeading({ level: 3 }).run(), active: (e) => e.isActive('heading', { level: 3 }) },
  { label: 'Daftar poin', hint: 'Tanpa urutan', Icon: ListBulletsIcon, run: (c) => c.toggleBulletList().run(), active: (e) => e.isActive('bulletList') },
  { label: 'Daftar nomor', hint: 'Berurutan', Icon: ListNumbersIcon, run: (c) => c.toggleOrderedList().run(), active: (e) => e.isActive('orderedList') },
  { label: 'Kutipan', hint: 'Kalimat orang lain', Icon: QuotesIcon, run: (c) => c.toggleBlockquote().run(), active: (e) => e.isActive('blockquote') },
  { label: 'Blok kode', hint: 'Beberapa baris kode', Icon: CodeBlockIcon, run: (c) => c.toggleCodeBlock().run(), active: (e) => e.isActive('codeBlock') },
  { label: 'Gambar', hint: 'Upload dari perangkat', Icon: ImageIcon, run: (c) => { c.run(); askImage(); } },
  { label: 'Pokémon', hint: 'Sprite kecil', Icon: PokeballIcon, run: (c) => { c.run(); askPokemon(); } },
  { label: 'Tabel', hint: 'Misalnya set dan beban', Icon: TableIcon, run: (c) => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
  { label: 'Garis pemisah', hint: 'Memisahkan dua bagian', Icon: MinusIcon, run: (c) => c.setHorizontalRule().run() },
];
const marks: MarkTool[] = [...basicMarks, { label: 'Kode', Icon: CodeIcon, name: 'code', run: (c) => c.toggleCode().run() }];
const tableActions = [
  ['Tambah baris', (c: ChainedCommands) => c.addRowAfter().run()],
  ['Tambah kolom', (c: ChainedCommands) => c.addColumnAfter().run()],
  ['Hapus baris', (c: ChainedCommands) => c.deleteRow().run()],
  ['Hapus kolom', (c: ChainedCommands) => c.deleteColumn().run()],
  ['Hapus tabel', (c: ChainedCommands) => c.deleteTable().run()],
] as const;

const LOOKS_LIKE_MARKDOWN = /^(#{1,6} |[-*] |\d+\. |> |```|\|.+\|)|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)/m;
const imageOf = (files: FileList | undefined) => [...(files ?? [])].find((file) => file.type.startsWith('image/'));

export function RichEditor({ ref, label, value, describedBy, onChange, onImage, onPokemon }: {
  ref: Ref<RichEditorHandle>; label: string; value: string; describedBy: string | undefined;
  onChange: (markdown: string) => void; onImage: (file?: File) => void; onPokemon: () => void;
}) {
  const [slash, setSlash] = useState<SlashState | null>(null);
  const [linking, setLinking] = useState(false);
  const [picking, setPicking] = useState(false);
  const [marking, setMarking] = useState(false);
  // Tiptap menyimpan fungsi dari render pertama, jadi versi terbaru dibaca lewat ref.
  const latest = useRef({ onChange, onImage, onPokemon, slash });
  latest.current = { onChange, onImage, onPokemon, slash };
  const items = useMemo(() => blocks(() => latest.current.onImage(), () => latest.current.onPokemon()), []);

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
      handleDrop: (_view, event, _slice, moved) => {
        // Gambar yang diseret dari dalam editor juga dibawa Chrome sebagai file, padahal hanya dipindah.
        if (moved) return false;
        const image = imageOf(event.dataTransfer?.files);
        if (!image) return false;
        latest.current.onImage(image);
        return true;
      },
    },
  });

  useImperativeHandle(ref, () => ({
    insertImage: ({ src, alt }) => {
      // Disisipkan setelah teks yang terpilih, supaya teks itu tidak tertimpa.
      editor.chain().focus().setTextSelection(editor.state.selection.to).setImage({ src, alt }).run();
    },
  }), [editor]);

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      marks: marks.map(({ name }) => e.isActive(name)),
      blocks: items.map((item) => item.active?.(e) ?? false),
      align: e.isActive('image') ? readLayout(String(e.getAttributes('image').src))?.align : undefined, up: canShift(e, -1), down: canShift(e, 1),
      highlight: e.isActive('highlight') ? e.getAttributes('highlight').color as Highlight : undefined,
      link: e.isActive('link'), table: e.isActive('table'), undo: e.can().undo(), redo: e.can().redo(),
    }),
  });
  const chain = () => editor.chain().focus();
  const markButtons = marks.map(({ label: name, Icon: MarkIcon, run }, i) => (
    <Tool key={name} label={name} pressed={state.marks[i]!} onClick={() => run(chain())}><MarkIcon aria-hidden size={20} /></Tool>
  ));
  const highlightButton = <Tool label="Stabilo" pressed={Boolean(state.highlight)} expanded={marking} onClick={() => setMarking(!marking)}><HighlighterIcon aria-hidden size={20} /></Tool>;
  const linkButton = <Tool label="Link" pressed={state.link} onClick={() => setLinking(true)}><LinkIcon aria-hidden size={20} /></Tool>;

  return (
    <div className="rounded-image border-2 border-field bg-paper focus-within:border-primary">
      <div role="toolbar" aria-label="Format tulisan" className="sticky top-0 z-10 rounded-t-image border-b border-line bg-raised p-1.5">
        {/* Di HP cukup satu baris yang digeser, supaya tulisannya tetap kelihatan di atas keyboard. Jaraknya membuat ikon di ujung terpotong, tanda masih ada lanjutannya. */}
        <div className="flex gap-0.5 max-sm:gap-1.5 max-sm:overflow-x-auto max-sm:overscroll-x-contain sm:flex-wrap">
          <Tool label="Undo" disabled={!state.undo} onClick={() => chain().undo().run()}><ArrowUUpLeftIcon aria-hidden size={20} /></Tool>
          <Tool label="Redo" disabled={!state.redo} onClick={() => chain().redo().run()}><ArrowUUpRightIcon aria-hidden size={20} /></Tool>
          {markButtons}
          {highlightButton}
          {linkButton}
          <EmojiTool open={picking} onToggle={() => setPicking(!picking)} />
          {items.map(({ label: name, Icon: BlockIcon, run, active }, i) => (
            <Tool key={name} label={name} pressed={active ? state.blocks[i]! : undefined} onClick={() => run(chain())}><BlockIcon aria-hidden size={20} /></Tool>
          ))}
        </div>
        {state.table && (
          <div className="mt-1 flex flex-wrap gap-1 border-t border-line pt-1">
            {tableActions.map(([name, run]) => <button key={name} type="button" onClick={() => run(chain())} className="min-h-11 rounded-control px-3 font-semibold hover:bg-moss">{name}</button>)}
          </div>
        )}
        {marking && <HighlightBar current={state.highlight} onClose={() => { setMarking(false); editor.commands.focus(); }}
          onPick={(color) => { if (color) chain().setMark('highlight', { color }).run(); else chain().extendMarkRange('highlight').unsetMark('highlight').run(); setMarking(false); }} />}
        {picking && <EmojiPanel editor={editor} onClose={() => { setPicking(false); editor.commands.focus(); }} />}
        {linking && <LinkBar editor={editor} onClose={() => { setLinking(false); editor.commands.focus(); }} />}
      </div>
      <BubbleMenu editor={editor} shouldShow={({ editor: e, state: s }) => !s.selection.empty && !e.isActive('image') && !e.isActive('codeBlock')}
        className="z-20 flex gap-0.5 rounded-image border-2 border-line bg-raised p-1 max-sm:hidden">
        {markButtons}{highlightButton}{linkButton}
      </BubbleMenu>
      <BubbleMenu editor={editor} pluginKey="menuGambar" updateDelay={0} shouldShow={({ editor: e }) => e.isActive('image')} className="z-20 flex max-w-[calc(100vw-24px)] flex-wrap gap-0.5 rounded-image border-2 border-line bg-raised p-1">
        <Tool label="Rata kiri" pressed={state.align === 'kiri'} onClick={() => arrange(editor, { align: 'kiri' })}><AlignLeftIcon aria-hidden size={20} /></Tool>
        <Tool label="Rata tengah" pressed={state.align === 'tengah'} onClick={() => arrange(editor, { align: 'tengah' })}><AlignCenterHorizontalIcon aria-hidden size={20} /></Tool>
        <Tool label="Rata kanan" pressed={state.align === 'kanan'} onClick={() => arrange(editor, { align: 'kanan' })}><AlignRightIcon aria-hidden size={20} /></Tool>
        <Tool label="Kecilkan" onClick={() => arrange(editor, { step: -10 })}><MagnifyingGlassMinusIcon aria-hidden size={20} /></Tool>
        <Tool label="Besarkan" onClick={() => arrange(editor, { step: 10 })}><MagnifyingGlassPlusIcon aria-hidden size={20} /></Tool>
        <Tool label="Pindah ke atas" disabled={!state.up} onClick={() => shift(editor, -1)}><ArrowUpIcon aria-hidden size={20} /></Tool>
        <Tool label="Pindah ke bawah" disabled={!state.down} onClick={() => shift(editor, 1)}><ArrowDownIcon aria-hidden size={20} /></Tool>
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

/** Mengatur gambar yang sedang dipilih. Ukuran awalnya dihitung dari yang terlihat di layar. */
function arrange(editor: Editor, { align, step = 0 }: { align?: Align; step?: number }) {
  const { from } = editor.state.selection;
  const box = editor.view.nodeDOM(from) as HTMLElement;
  const image = box.querySelector('img')!;
  const src = String(editor.getAttributes('image').src);
  const layout = readLayout(src) ?? { width: image.naturalWidth, height: image.naturalHeight, percent: null, align: 'kiri' as const };
  if (!layout.width) return;
  const percent = (layout.percent ?? (image.getBoundingClientRect().width / box.getBoundingClientRect().width) * 100) + step;
  editor.chain().updateAttributes('image', { src: writeLayout(src, { ...layout, percent, align: align ?? layout.align }) }).setNodeSelection(from).focus().run();
}
const neighbor = (editor: Editor, by: 1 | -1) => {
  const { $from } = editor.state.selection;
  const at = $from.index() + by;
  const next = $from.parent.maybeChild(at);
  // Editor selalu menyediakan paragraf kosong di akhir, dan itu bukan bagian tulisan.
  return next?.type.name === 'paragraph' && next.childCount === 0 && at === $from.parent.childCount - 1 ? null : next;
};
const canShift = (editor: Editor, by: 1 | -1) => editor.isActive('image') && neighbor(editor, by) !== null;
/** Menukar tempat dengan bagian di atas atau di bawahnya. Untuk layar sentuh dan keyboard, yang tidak bisa menyeret. */
function shift(editor: Editor, by: 1 | -1) {
  const next = neighbor(editor, by);
  const { from, to } = editor.state.selection;
  const node = editor.state.doc.nodeAt(from);
  if (!next || !node) return;
  const target = from + next.nodeSize * by;
  editor.chain().command(({ tr }) => { tr.delete(from, to).insert(target, node); return true; }).setNodeSelection(target).focus().scrollIntoView().run();
}

const swatches: Record<Highlight, { label: string; className: string }> = {
  kuning: { label: 'Kuning', className: 'bg-tile-yellow' }, hijau: { label: 'Hijau', className: 'bg-tile-green' },
  biru: { label: 'Biru', className: 'bg-tile-sky' }, pink: { label: 'Pink', className: 'bg-tile-pink' },
};
function HighlightBar({ current, onPick, onClose }: { current: Highlight | undefined; onPick: (color: Highlight | null) => void; onClose: () => void }) {
  return (
    <div role="group" aria-label="Warna stabilo" className="mt-1 flex flex-wrap gap-2 border-t border-line p-1 pt-2"
      onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); } }}>
      {HIGHLIGHTS.map((color) => (
        <button key={color} type="button" aria-pressed={current === color} onMouseDown={(e) => e.preventDefault()} onClick={() => onPick(color)}
          className={`min-h-11 rounded-control border-2 border-transparent px-4 font-semibold text-tile-ink active:translate-y-px aria-pressed:border-ink aria-pressed:underline ${swatches[color].className}`}>{swatches[color].label}</button>
      ))}
      {current && <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => onPick(null)} className="button button-quiet">Hapus stabilo</button>}
    </div>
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
