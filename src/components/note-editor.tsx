import { ArrowUUpLeftIcon, ArrowUUpRightIcon, ListBulletsIcon } from '@phosphor-icons/react';
import { ListItem } from '@tiptap/extension-list';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useMemo, useRef, useState } from 'react';
import { fromEditor, type NoteText, toEditor } from '~/lib/note-text';
import { basicMarks, EmojiPanel, EmojiTool, Tool } from './editor-tools';

const extensions = [
  // Hanya format yang bisa disimpan. Link, gambar, dan judul yang ditempel dari tempat lain masuk sebagai teks biasa.
  StarterKit.configure({ blockquote: false, code: false, codeBlock: false, heading: false, horizontalRule: false, link: false, listItem: false, orderedList: false, trailingNode: false, underline: false }),
  // Daftarnya satu tingkat, dan Tab tetap memindahkan fokus keyboard.
  ListItem.extend({ content: 'paragraph', addKeyboardShortcuts() { return { Enter: () => this.editor.commands.splitListItem(this.name) }; } }),
];

export interface NoteEditorProps { label: string; value: NoteText; onChange: (value: NoteText) => void; paper: string; invalid: boolean; describedBy: string }

/** Editor kecil di kertas Mading. Dimuat terpisah saat formnya dibuka, karena Tiptap cukup besar. */
export default function NoteEditor({ label, value, onChange, paper, invalid, describedBy }: NoteEditorProps) {
  const [picking, setPicking] = useState(false);
  const latest = useRef(onChange);
  latest.current = onChange;
  const editor = useEditor({
    extensions,
    content: useMemo(() => toEditor(value), []),
    autofocus: 'end',
    injectCSS: false,
    onUpdate: ({ editor: e }) => latest.current(fromEditor(e.getJSON())),
    editorProps: {
      // ProseMirror memakai Escape untuk memilih paragraf, padahal di sini tugasnya menutup dialog.
      handleDOMEvents: { keydown: (_, event) => event.key === 'Escape' },
      attributes: { role: 'textbox', 'aria-multiline': 'true', 'aria-label': label, 'aria-invalid': String(invalid), 'aria-describedby': describedBy },
    },
  });
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({ marks: basicMarks.map(({ name }) => e.isActive(name)), list: e.isActive('bulletList'), undo: e.can().undo(), redo: e.can().redo() }),
  });
  const chain = () => editor.chain().focus();
  return (
    <div className={`overflow-hidden rounded-md border-2 focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-primary ${invalid ? 'border-danger' : 'border-field'}`}>
      <div role="toolbar" aria-label="Format tulisan" className="border-b-2 border-field bg-raised p-0.5 sm:p-1">
        <div className="flex flex-wrap sm:gap-0.5">
          {basicMarks.map(({ label: name, Icon, run }, i) => <Tool key={name} label={name} pressed={state.marks[i]!} onClick={() => run(chain())}><Icon aria-hidden size={20} /></Tool>)}
          <Tool label="Daftar poin" pressed={state.list} onClick={() => chain().toggleBulletList().run()}><ListBulletsIcon aria-hidden size={20} /></Tool>
          <EmojiTool open={picking} onToggle={() => setPicking(!picking)} />
          {/* Di HP cukup lima tombol, supaya tetap satu baris. */}
          <Tool label="Undo" className="max-sm:hidden" disabled={!state.undo} onClick={() => chain().undo().run()}><ArrowUUpLeftIcon aria-hidden size={20} /></Tool>
          <Tool label="Redo" className="max-sm:hidden" disabled={!state.redo} onClick={() => chain().redo().run()}><ArrowUUpRightIcon aria-hidden size={20} /></Tool>
        </div>
        {picking && <EmojiPanel editor={editor} onClose={() => { setPicking(false); editor.commands.focus(); }} />}
      </div>
      <EditorContent editor={editor} className={`note-editor p-4 text-lg leading-snug text-tile-ink ${paper}`} />
    </div>
  );
}
