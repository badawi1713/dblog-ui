import { useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { mediaUrl } from '~/lib/api';
import { survivesVisualEditor } from '~/lib/editor-extensions';
import { renderMarkdown } from '~/lib/markdown';
import { SPRITE_SIZE, spriteUrl } from '~/lib/pokemon';
import { ImageDialog } from './image-dialog';
import { PokemonDialog } from './pokemon-picker';
import { RichEditor, type RichEditorHandle } from './rich-editor';

type Mode = 'visual' | 'markdown' | 'pratinjau';
const modes: Record<Mode, string> = { visual: 'Visual', markdown: 'Markdown', pratinjau: 'Preview' };

export function BodyField({ label, value, onChange, errors }: { label: string; value: string; onChange: (value: string) => void; errors?: string[] | undefined }) {
  const id = useId();
  const editor = useRef<RichEditorHandle>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const cursor = useRef<number | null>(null);
  const [mode, setMode] = useState<Mode>(() => (survivesVisualEditor(value) ? 'visual' : 'markdown'));
  const [locked, setLocked] = useState(mode === 'markdown');
  const [picking, setPicking] = useState<{ file: File | undefined } | null>(null);
  const [catching, setCatching] = useState(false);
  const describedBy = errors?.length ? `${id}-error` : undefined;

  function choose(next: Mode) {
    // Tulisan yang tidak bisa dijaga utuh tidak dibuka di editor visual, supaya tidak berubah diam-diam.
    const unsafe = next === 'visual' && !survivesVisualEditor(value);
    setLocked(unsafe);
    if (!unsafe) setMode(next);
  }
  function insert(url: string, width: number, height: number, description: string) {
    // Kurung siku di keterangan akan memutus sintaks gambar Markdown.
    const image = { src: `${url}#${width}x${height}`, alt: description.replace(/[[\]\\]/g, '') };
    if (mode === 'visual') return editor.current?.insertImage(image);
    const at = cursor.current ?? value.length;
    const text = `\n\n![${image.alt}](${image.src})\n\n`;
    onChange(value.slice(0, at) + text + value.slice(at));
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold">{label}</span>
        <div role="group" aria-label={`Cara menulis ${label.toLowerCase()}`} className="flex flex-wrap gap-1">
          {(Object.keys(modes) as Mode[]).map((key) => (
            <button key={key} type="button" aria-pressed={mode === key} onClick={() => choose(key)}
              className="min-h-11 rounded-pill px-4 font-semibold text-muted hover:text-ink aria-pressed:bg-moss aria-pressed:text-ink">{modes[key]}</button>
          ))}
        </div>
      </div>
      {locked && <p role="status" className="mb-3 text-muted">Ada format yang belum bisa dibuka di editor visual, jadi tulisan ini dibuka sebagai Markdown.</p>}
      {mode === 'visual' && <RichEditor ref={editor} label={label} value={value} describedBy={describedBy} onChange={onChange} onImage={(file) => setPicking({ file })} onPokemon={() => setCatching(true)} />}
      {mode === 'markdown' && (
        <>
          <textarea ref={textarea} aria-label={label} aria-invalid={Boolean(errors?.length)} aria-describedby={describedBy} value={value} onChange={(e) => onChange(e.target.value)} rows={18}
            className="field field-sizing-content min-h-96 resize-y font-code leading-relaxed" />
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" onClick={() => { cursor.current = textarea.current?.selectionStart ?? null; setPicking({ file: undefined }); }} className="button button-quiet">Sisipkan gambar</button>
            <button type="button" onClick={() => { cursor.current = textarea.current?.selectionStart ?? null; setCatching(true); }} className="button button-quiet">Sisipkan Pokémon</button>
          </div>
        </>
      )}
      {mode === 'pratinjau' && <div className="prose min-h-96 rounded-image border-2 border-line p-5" dangerouslySetInnerHTML={{ __html: renderMarkdown(value) || '<p>Belum ada isi.</p>' }} />}
      {errors?.length ? <p id={`${id}-error`} className="mt-1.5 text-danger">{errors.join(' ')}</p> : null}
      {/* Dipindah ke body, karena form unggah tidak boleh berada di dalam form lain. */}
      {createPortal(<ImageDialog open={picking !== null} file={picking?.file} title="Sisipkan gambar" onClose={() => setPicking(null)} onUploaded={({ id: image, width, height, alt }) => insert(mediaUrl(image), width, height, alt)} />, document.body)}
      {createPortal(<PokemonDialog open={catching} onClose={() => setCatching(false)} onPicked={({ number, name }) => insert(spriteUrl(number), SPRITE_SIZE, SPRITE_SIZE, name)} />, document.body)}
    </div>
  );
}
