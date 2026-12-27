import { createFileRoute } from '@tanstack/react-router';
import { EntryEditor } from '~/components/entry-editor';
import { recordLoader, savedSearch } from '~/lib/admin-record';
import { apiFetch, type Category, type EntryDetail } from '~/lib/api';

export const Route = createFileRoute('/admin/catatan/$id')({
  validateSearch: savedSearch,
  loader: async ({ params }) => {
    const [entry, categories] = await Promise.all([recordLoader<EntryDetail>('/admin/entries', params.id), apiFetch<{ data: Category[] }>('/categories')]);
    return { entry, categories: categories.data };
  },
  // Editor memegang isinya sendiri. Memuat ulang diam-diam bisa menimpa versi yang sedang diedit.
  staleTime: Infinity,
  gcTime: 0,
  component: function EditorPage() {
    const { entry, categories } = Route.useLoaderData();
    return <EntryEditor key={entry?.id ?? 'baru'} entry={entry} categories={categories} justCreated={Route.useSearch().tersimpan === true} />;
  },
});
