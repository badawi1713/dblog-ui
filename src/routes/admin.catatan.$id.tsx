import { createFileRoute, notFound } from '@tanstack/react-router';
import { EntryEditor } from '~/components/entry-editor';
import { ApiError, apiFetch, type EntryDetail } from '~/lib/api';

export const Route = createFileRoute('/admin/catatan/$id')({
  validateSearch: (raw: Record<string, unknown>): { tersimpan?: true } => (raw.tersimpan ? { tersimpan: true } : {}),
  loader: async ({ params }) => {
    if (params.id === 'baru') return null;
    try {
      return (await apiFetch<{ data: EntryDetail }>(`/admin/entries/${encodeURIComponent(params.id)}`)).data;
    } catch (error) {
      if (error instanceof ApiError && (error.status === 404 || error.status === 422)) throw notFound();
      throw error;
    }
  },
  // Editor memegang isinya sendiri. Memuat ulang diam-diam bisa menimpa versi yang sedang diedit.
  staleTime: Infinity,
  gcTime: 0,
  component: function EditorPage() {
    const entry = Route.useLoaderData();
    const { tersimpan } = Route.useSearch();
    return <EntryEditor key={entry?.id ?? 'baru'} entry={entry} justCreated={tersimpan === true} />;
  },
});
