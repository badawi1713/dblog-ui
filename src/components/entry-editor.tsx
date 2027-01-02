import { useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { type AdminBook, type AdminCourse, apiFetch, type Category, type Cover, type EntryDetail, type Status } from '~/lib/api';
import { BOOK_CATEGORY } from '~/lib/book';
import { COURSE_CATEGORY } from '~/lib/course';
import { clock, formatNumber, today } from '~/lib/format';
import { BodyField } from './body-field';
import { BookDialog, BookFields } from './book-fields';
import { CourseDialog, CourseFields } from './course-fields';
import { Field } from './form';
import { errorsOf, PictureField, SaveBar, splitNames, usePicture, useRecordForm } from './record-form';
import { StatusField } from './status-field';

interface Form {
  title: string; excerpt: string; body_md: string; category: string; status: Status;
  entry_date: string; entry_time: string; calories: string; book_id: string; pages_read: string; minutes_read: string;
  course_id: string; lessons_passed: string; minutes_studied: string; tags: string; cover: Cover | null;
}

const toForm = (entry: EntryDetail | null, categories: Category[]): Form => ({
  title: entry?.title ?? '',
  excerpt: entry?.excerpt ?? '',
  body_md: entry?.body_md ?? '',
  category: entry?.category.slug ?? categories[0]?.slug ?? '',
  status: entry?.status ?? 'privat',
  entry_date: entry?.entry_date ?? today(),
  entry_time: entry ? entry.entry_time ?? '' : clock(),
  calories: entry?.calories?.toString() ?? '',
  book_id: entry?.book?.id ?? '',
  pages_read: entry?.pages_read?.toString() ?? '',
  minutes_read: entry?.minutes_read?.toString() ?? '',
  course_id: entry?.course?.id ?? '',
  lessons_passed: entry?.lessons_passed?.toString() ?? '',
  minutes_studied: entry?.minutes_studied?.toString() ?? '',
  tags: entry?.tags.map((tag) => tag.name).join(', ') ?? '',
  cover: entry?.cover ?? null,
});

/** Sama seperti buku: pindah kategori atau memilih tanpa mata kuliah melepas semua isiannya. */
function studyOf({ category, course_id, lessons_passed, minutes_studied }: Omit<Form, 'cover' | 'tags'>) {
  const on = category === COURSE_CATEGORY && course_id !== '';
  const number = (value: string) => (on && value.trim() ? Number(value) : null);
  return { course_id: on ? course_id : null, lessons_passed: number(lessons_passed), minutes_studied: number(minutes_studied) };
}

const toPayload = ({ cover, tags, ...form }: Form) => ({
  ...form,
  entry_time: form.entry_time || null,
  calories: form.calories.trim() ? Number(form.calories) : null,
  // Pindah ke kategori lain melepas bukunya, karena isiannya tidak terlihat lagi.
  book_id: (form.category === BOOK_CATEGORY && form.book_id) || null,
  pages_read: form.category === BOOK_CATEGORY && form.book_id && form.pages_read.trim() ? Number(form.pages_read) : null,
  minutes_read: form.category === BOOK_CATEGORY && form.book_id && form.minutes_read.trim() ? Number(form.minutes_read) : null,
  ...studyOf(form),
  tags: splitNames(tags),
  cover_id: cover?.id ?? null,
});

export function EntryEditor({ entry, categories, books: initialBooks, courses: initialCourses, justCreated }: { entry: EntryDetail | null; categories: Category[]; books: AdminBook[]; courses: AdminCourse[]; justCreated: boolean }) {
  const router = useRouter();
  const record = useRecordForm<Form, EntryDetail>({
    initial: toForm(entry, categories),
    record: entry,
    justCreated,
    save: async (form, saved) => (await apiFetch<{ data: EntryDetail }>(saved ? `/admin/entries/${saved.id}` : '/admin/entries', {
      method: saved ? 'PATCH' : 'POST',
      body: JSON.stringify({ ...toPayload(form), ...(saved ? { updated_at: saved.updated_at } : {}) }),
    })).data,
    onCreated: ({ id }) => router.navigate({ to: '/admin/catatan/$id', params: { id }, search: { tersimpan: true }, replace: true, ignoreBlocker: true }),
    remove: async ({ id }) => {
      await apiFetch(`/admin/entries/${id}`, { method: 'DELETE' });
      await router.navigate({ to: '/admin', ignoreBlocker: true });
    },
  });
  const { form, set, saved, details } = record;
  // Dimuat bersama daftar buku dan mata kuliah. Total di daftar itu berisi isian catatan ini saat dimuat, bukan yang baru disimpan.
  const [loaded] = useState(entry);
  const [books, setBooks] = useState(initialBooks);
  const [addingBook, setAddingBook] = useState(false);
  const [courses, setCourses] = useState(initialCourses);
  const [addingCourse, setAddingCourse] = useState(false);
  // Judul otomatis hanya mengisi judul yang kosong atau judul otomatis sebelumnya, tidak pernah tulisan sendiri.
  function pickBook(id: string, list = books) {
    const autoTitle = (bookId: string) => { const book = list.find((one) => one.id === bookId); return book ? `Baca ${book.title}` : ''; };
    if (!form.title.trim() || form.title === autoTitle(form.book_id)) set('title', autoTitle(id));
    set('book_id', id);
  }
  const cover = usePicture('Gambar cover', (image) => set('cover', image));
  return (
    <>
      <form onSubmit={record.submit} inert={record.frozen} noValidate className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-6">
          <h1 className="text-4xl">{saved ? (saved.number === null ? 'Edit catatan' : `Edit ${formatNumber(saved.number)}`) : 'Catatan baru'}</h1>
          <Field label="Judul" errors={details.title}>
            {(props) => <input {...props} value={form.title} maxLength={200} onChange={(e) => set('title', e.target.value)} className="field text-xl font-bold" />}
          </Field>
          <BodyField label="Isi" value={form.body_md} onChange={(value) => set('body_md', value)} errors={details.body_md} />
        </div>
        {/* Di tablet isian pendeknya dua kolom, supaya tidak memanjang selebar layar. */}
        <div className="grid min-w-0 content-start gap-6 sm:max-lg:grid-cols-2 lg:pt-[60px]">
          <StatusField value={form.status} onChange={(status) => set('status', status)} />
          <div className="min-w-0 space-y-6">
            <Field label="Kategori" hint="Daftarnya bisa diatur di tab Kategori." errors={details.category}>
              {(props) => (
                <select {...props} value={form.category} onChange={(e) => set('category', e.target.value)} className="field">
                  {categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
                </select>
              )}
            </Field>
            {form.category === BOOK_CATEGORY && (
              <BookFields books={books} bookId={form.book_id} pagesRead={form.pages_read} minutesRead={form.minutes_read} loaded={loaded} errors={details}
                onPick={pickBook} onPages={(pages) => set('pages_read', pages)} onMinutes={(minutes) => set('minutes_read', minutes)} onAdd={() => setAddingBook(true)} />
            )}
            {form.category === COURSE_CATEGORY && (
              <CourseFields courses={courses} courseId={form.course_id} lessonsPassed={form.lessons_passed} minutesStudied={form.minutes_studied} loaded={loaded} errors={details}
                onPick={(id) => set('course_id', id)} onLessons={(lessons) => set('lessons_passed', lessons)} onMinutes={(minutes) => set('minutes_studied', minutes)} onAdd={() => setAddingCourse(true)} />
            )}
          </div>
          <div className="grid grid-cols-2 items-start gap-3">
            <Field label="Tanggal" errors={details.entry_date}>
              {(props) => <input {...props} type="date" value={form.entry_date} onChange={(e) => set('entry_date', e.target.value)} className="field" />}
            </Field>
            <Field label="Jam" hint="Boleh dikosongkan." errors={details.entry_time}>
              {(props) => <input {...props} type="time" value={form.entry_time} onChange={(e) => set('entry_time', e.target.value)} className="field" />}
            </Field>
          </div>
          {(form.category === 'gym' || form.calories || details.calories) && (
            <Field label="Kalori" hint="Perkiraan dalam kkal. Terisi otomatis dari impor Hevy, boleh diganti atau dikosongkan." errors={details.calories}>
              {(props) => <input {...props} type="number" inputMode="numeric" min={1} max={10_000} value={form.calories} onChange={(e) => set('calories', e.target.value)} className="field" />}
            </Field>
          )}
          <Field label="Tag" hint="Pisahkan pakai koma, maksimal 10." errors={errorsOf(details, 'tags')}>
            {(props) => <input {...props} value={form.tags} onChange={(e) => set('tags', e.target.value)} className="field" />}
          </Field>
          <Field label="Cuplikan" hint="Muncul di daftar catatan dan hasil pencarian Google." errors={details.excerpt}>
            {(props) => <textarea {...props} rows={3} maxLength={300} value={form.excerpt} onChange={(e) => set('excerpt', e.target.value)} className="field" />}
          </Field>
          <PictureField label="Gambar cover" noun="cover" value={form.cover} errors={details.cover_id} onOpen={cover.open} onClear={() => set('cover', null)} />
        </div>
        <SaveBar record={record} publicUrl={saved?.status === 'publik' && `/catatan/${saved.slug}`}
          deleting={{ button: 'Hapus catatan', title: 'Hapus catatan ini?', text: `"${saved?.title}" akan hilang dari website dan dari daftar admin.` }} />
      </form>
      {cover.dialog}
      <BookDialog open={addingBook} onClose={() => setAddingBook(false)} onAdded={(book) => {
        const list = [book, ...books];
        setBooks(list);
        pickBook(book.id, list);
        setAddingBook(false);
      }} />
      <CourseDialog open={addingCourse} onClose={() => setAddingCourse(false)} onAdded={(course) => {
        setCourses([course, ...courses]);
        set('course_id', course.id);
        setAddingCourse(false);
      }} />
    </>
  );
}
