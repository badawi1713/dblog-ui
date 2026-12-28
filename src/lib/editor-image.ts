import type { NodeViewRenderer } from '@tiptap/core';
import { clampPercent, marginOf, readLayout, writeLayout } from './image-layout';

/** Gambar di editor dengan pegangan di sudutnya untuk mengubah ukuran. Bagian lainnya bisa diseret untuk dipindah. */
export const imageView: NodeViewRenderer = ({ node, getPos, editor }) => {
  const dom = document.createElement('div');
  const frame = document.createElement('span');
  const image = document.createElement('img');
  const handle = document.createElement('span');
  dom.className = 'editor-image';
  handle.className = 'editor-image-handle';
  handle.title = 'Seret untuk mengubah ukuran';
  frame.append(image, handle);
  dom.append(frame);
  let current = node;

  function show(percent = readLayout(current.attrs.src as string)?.percent ?? null) {
    const src = current.attrs.src as string;
    const layout = readLayout(src);
    if (image.getAttribute('src') !== src.split('#')[0]) image.src = src.split('#')[0]!;
    image.alt = (current.attrs.alt as string | null) ?? '';
    if (layout) { image.width = layout.width; image.height = layout.height; }
    dom.dataset.align = layout?.align ?? 'kiri';
    frame.style.margin = marginOf(layout?.align ?? 'kiri');
    frame.style.width = percent === null ? '' : `${percent}%`;
    dom.toggleAttribute('data-sized', percent !== null);
  }
  show();

  handle.addEventListener('pointerdown', (down) => {
    down.preventDefault();
    const src = current.attrs.src as string;
    const layout = readLayout(src) ?? { width: image.naturalWidth, height: image.naturalHeight, percent: null, align: 'kiri' as const };
    const start = frame.getBoundingClientRect().width;
    const full = dom.getBoundingClientRect().width;
    // Pegangannya ada di sisi yang bebas. Gambar di tengah melebar ke dua arah sekaligus.
    const pull = { kiri: 1, tengah: 2, kanan: -1 }[layout.align];
    let percent = clampPercent((start / full) * 100);
    const move = (event: PointerEvent) => { percent = clampPercent(((start + (event.clientX - down.clientX) * pull) / full) * 100); show(percent); };
    const stop = (event: PointerEvent) => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', stop);
      handle.removeEventListener('pointercancel', stop);
      const pos = getPos();
      if (event.type === 'pointercancel' || pos === undefined || !layout.width) return show();
      editor.chain().setNodeSelection(pos).updateAttributes('image', { src: writeLayout(src, { ...layout, percent }) }).run();
    };
    handle.setPointerCapture(down.pointerId);
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', stop);
    handle.addEventListener('pointercancel', stop);
  });

  return {
    dom,
    update: (next) => { if (next.type !== current.type) return false; current = next; show(); return true; },
    stopEvent: (event) => event.target === handle,
    ignoreMutation: () => true,
  };
};
