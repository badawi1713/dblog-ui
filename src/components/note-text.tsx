import { Fragment, type ReactNode } from 'react';
import { noteBlocks, type NoteText as Text, type Segment } from '~/lib/note-text';

const tags = { b: 'strong', i: 'em', s: 's' } as const;
const Line = ({ segments }: { segments: Segment[] }) => segments.map(({ text, marks }, i) => (
  <Fragment key={i}>{marks.reduce<ReactNode>((inside, mark) => { const Tag = tags[mark]; return <Tag>{inside}</Tag>; }, text)}</Fragment>
));

/** Isinya selalu ditulis React sebagai teks, jadi HTML dari pengunjung tidak pernah dijalankan. */
export function NoteText({ note, className = '' }: { note: Text; className?: string }) {
  const blocks = noteBlocks(note);
  return (
    <div className={`text-lg leading-snug wrap-anywhere whitespace-pre-wrap ${className}`}>
      {blocks.map(({ list, lines }, i) => (list
        ? <ul key={i} className="list-disc pl-6">{lines.map((line, j) => <li key={j}><Line segments={line} /></li>)}</ul>
        : (
          <p key={i}>
            {lines.map((line, j) => <Fragment key={j}>{j > 0 && '\n'}<Line segments={line} /></Fragment>)}
            {/* Browser membuang baris kosong terakhir, padahal itu jarak ke daftar di bawahnya. */}
            {lines.at(-1)!.length === 0 && blocks[i + 1] && '\n'}
          </p>
        )))}
    </div>
  );
}
