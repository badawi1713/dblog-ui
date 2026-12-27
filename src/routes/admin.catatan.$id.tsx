import { createFileRoute } from '@tanstack/react-router';
import { EntryEditor } from '~/components/entry-editor';
import { recordLoader, savedSearch } from '~/lib/admin-record';
import type { EntryDetail } from '~/lib/api';

export const Route = createFileRoute('/admin/catatan/$id')({
  validateSearch: savedSearch,
  loader: ({ params }) => recordLoader<EntryDetail>('/admin/entries', params.id),
  // Editor memegang isinya sendiri. Memuat ulang diam-diam bisa menimpa versi yang sedang diedit.
  staleTime: Infinity,
  gcTime: 0,
  component: function EditorPage() {
    const entry = Route.useLoaderData();
    return <EntryEditor key={entry?.id ?? 'baru'} entry={entry} justCreated={Route.useSearch().tersimpan === true} />;
  },
});
