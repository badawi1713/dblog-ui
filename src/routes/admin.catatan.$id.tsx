import { createFileRoute } from '@tanstack/react-router';
import { AdminSkeleton } from '~/components/skeletons';
import { EntryEditor } from '~/components/entry-editor';
import { recordLoader, savedSearch } from '~/lib/admin-record';
import { type AdminBook, type AdminCourse, apiFetch, type Category, type EntryDetail } from '~/lib/api';

export const Route = createFileRoute('/admin/catatan/$id')({
  validateSearch: savedSearch,
  loader: async ({ params }) => {
    const [entry, categories, books, courses] = await Promise.all([recordLoader<EntryDetail>('/admin/entries', params.id), apiFetch<{ data: Category[] }>('/categories'), apiFetch<{ data: AdminBook[] }>('/admin/books'), apiFetch<{ data: AdminCourse[] }>('/admin/courses')]);
    return { entry, categories: categories.data, books: books.data, courses: courses.data };
  },
  // Editor memegang isinya sendiri. Memuat ulang diam-diam bisa menimpa versi yang sedang diedit.
  staleTime: Infinity,
  gcTime: 0,
  pendingComponent: AdminSkeleton,
  component: function EditorPage() {
    const { entry, categories, books, courses } = Route.useLoaderData();
    return <EntryEditor key={entry?.id ?? 'baru'} entry={entry} categories={categories} books={books} courses={courses} justCreated={Route.useSearch().tersimpan === true} />;
  },
});
