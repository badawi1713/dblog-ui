import { PlusIcon } from '@phosphor-icons/react';
import { type FormEvent, useState } from 'react';
import { type AdminCourse, type ApiError, apiFetch, type EntryDetail } from '~/lib/api';
import { formatDuration } from '~/lib/book';
import { passedElsewhere } from '~/lib/course';
import { StudyBar } from './course-progress';
import { Dialog, Field } from './form';

/** Mata kuliah, lama belajar, dan pertemuan yang lulus hari itu. Progresnya dihitung dari semua catatan mata kuliah yang sama. */
export function CourseFields({ courses, courseId, lessonsPassed, minutesStudied, loaded, errors, onPick, onLessons, onMinutes, onAdd }: {
  courses: AdminCourse[]; courseId: string; lessonsPassed: string; minutesStudied: string; loaded: EntryDetail | null; errors: Record<string, string[]>;
  onPick: (id: string) => void; onLessons: (lessons: string) => void; onMinutes: (minutes: string) => void; onAdd: () => void;
}) {
  const course = courses.find(({ id }) => id === courseId);
  const before = course ? passedElsewhere(course, loaded) : 0;
  const today = Math.max(0, Math.trunc(Number(lessonsPassed)) || 0);
  const left = course?.lessons ? course.lessons - before : null;
  const minutes = Number(minutesStudied);
  return (
    <div className="space-y-4 rounded-control border-2 border-line bg-raised p-4">
      <Field label="Mata kuliah" errors={errors.course_id}>
        {(props) => (
          <div className="flex gap-2">
            <select {...props} value={courseId} onChange={(e) => onPick(e.target.value)} className="field text-ellipsis">
              <option value="">Tanpa mata kuliah</option>
              {courses.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
            <button type="button" aria-label="Tambah mata kuliah" title="Tambah mata kuliah" onClick={onAdd} className="grid size-11 shrink-0 place-items-center rounded-control border-2 border-field hover:bg-moss active:translate-y-px"><PlusIcon aria-hidden size={20} weight="bold" /></button>
          </div>
        )}
      </Field>
      {course && (
        <>
          <Field label="Lama belajar (menit)" hint={Number.isInteger(minutes) && minutes >= 60 ? `Sama dengan ${formatDuration(minutes)}.` : 'Kali ini saja. Boleh dikosongkan.'} errors={errors.minutes_studied}>
            {(props) => <input {...props} type="number" inputMode="numeric" min={1} max={1440} value={minutesStudied} onChange={(e) => onMinutes(e.target.value)} className="field" />}
          </Field>
          <Field label="Pertemuan yang lulus" hint={left === 0 ? 'Semua pertemuannya sudah lulus.' : 'Kali ini saja. Kosongkan kalau belum ada yang lulus.'} errors={errors.lessons_passed}>
            {(props) => <input {...props} type="number" inputMode="numeric" min={1} max={Math.max(1, left ?? 1000)} value={lessonsPassed} onChange={(e) => onLessons(e.target.value)} className="field" />}
          </Field>
          <StudyBar passed={course.lessons === null ? before + today : Math.min(course.lessons, before + today)} lessons={course.lessons} />
        </>
      )}
    </div>
  );
}

export interface CourseForm { name: string; lessons: string }
export const toCourseForm = (course: AdminCourse | null): CourseForm => ({ name: course?.name ?? '', lessons: course?.lessons?.toString() ?? '' });
export const coursePayload = ({ name, lessons }: CourseForm) => ({ name, lessons: lessons.trim() ? Number(lessons) : null });

export function CourseInputs({ form, set, errors }: { form: CourseForm; set: <K extends keyof CourseForm>(key: K, value: CourseForm[K]) => void; errors: Record<string, string[]> }) {
  return (
    <>
      <Field label="Nama mata kuliah" errors={errors.name}>{(props) => <input {...props} value={form.name} maxLength={80} onChange={(e) => set('name', e.target.value)} className="field font-bold" />}</Field>
      <Field label="Jumlah pertemuan" hint="Kosongkan kalau tidak ada jumlah tetap. Yang tampil cukup total waktunya." errors={errors.lessons}>{(props) => <input {...props} type="number" inputMode="numeric" min={1} max={1000} value={form.lessons} onChange={(e) => set('lessons', e.target.value)} className="field" />}</Field>
    </>
  );
}

/** Dipasang di luar <form> catatan, karena memuat form sendiri. */
export function CourseDialog({ open, onClose, onAdded }: { open: boolean; onClose: () => void; onAdded: (course: AdminCourse) => void }) {
  return <Dialog open={open} onClose={onClose} title="Mata kuliah baru"><NewCourse onAdded={onAdded} /></Dialog>;
}

function NewCourse({ onAdded }: { onAdded: (course: AdminCourse) => void }) {
  const [form, setForm] = useState(() => toCourseForm(null));
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      onAdded((await apiFetch<{ data: AdminCourse }>('/admin/courses', { method: 'POST', body: JSON.stringify(coursePayload(form)) })).data);
    } catch (e) {
      setError(e as ApiError);
      setPending(false);
    }
  }
  return (
    <form onSubmit={submit} noValidate className="mt-3 space-y-5">
      <CourseInputs form={form} set={(key, value) => setForm((old) => ({ ...old, [key]: value }))} errors={error?.details ?? {}} />
      {error && <p role="alert" className="text-danger">{error.message}</p>}
      <button disabled={pending} className="button button-primary">{pending ? 'Menyimpan…' : 'Simpan mata kuliah'}</button>
    </form>
  );
}
