import { createFileRoute } from '@tanstack/react-router';
import { type CourseForm, CourseInputs, coursePayload, toCourseForm } from '~/components/course-fields';
import { StudyBar } from '~/components/course-progress';
import { MissingRecord, RecordDialog, useBackToList } from '~/components/record-dialog';
import { useRecordForm } from '~/components/record-form';
import { recordLoader } from '~/lib/admin-record';
import { type AdminCourse, apiFetch } from '~/lib/api';

export const Route = createFileRoute('/admin/kuliah/$id')({
  loader: ({ params }) => recordLoader<AdminCourse>('/admin/courses', params.id),
  staleTime: Infinity,
  gcTime: 0,
  pendingComponent: () => null,
  notFoundComponent: () => <MissingRecord list="/admin/kuliah" />,
  component: function CoursePage() {
    const course = Route.useLoaderData();
    return <CourseEditor key={course?.id ?? 'baru'} course={course} />;
  },
});

function CourseEditor({ course }: { course: AdminCourse | null }) {
  const { done } = useBackToList('/admin/kuliah');
  const record = useRecordForm<CourseForm, AdminCourse>({
    initial: toCourseForm(course),
    record: course,
    save: async (form, saved) => (await apiFetch<{ data: AdminCourse }>(saved ? `/admin/courses/${saved.id}` : '/admin/courses', {
      method: saved ? 'PUT' : 'POST',
      body: JSON.stringify({ ...coursePayload(form), ...(saved ? { updated_at: saved.updated_at } : {}) }),
    })).data,
    onSaved: ({ name }) => done(`Tersimpan: ${name}`),
    remove: async ({ id, name }) => {
      await apiFetch(`/admin/courses/${id}`, { method: 'DELETE' });
      await done(`Dihapus: ${name}`);
    },
  });
  const { form, set, saved, details } = record;
  return (
    <RecordDialog title={saved ? 'Edit mata kuliah' : 'Mata kuliah baru'} list="/admin/kuliah" record={record} deleting={{ button: 'Hapus mata kuliah', title: 'Hapus mata kuliah ini?', text: `"${saved?.name}" akan hilang dari daftar. Mata kuliah yang masih dipakai catatan nggak bisa dihapus.` }}>
      <CourseInputs form={form} set={set} errors={details} />
      {saved && <StudyBar passed={saved.passed} lessons={saved.lessons} minutes={saved.minutes} />}
    </RecordDialog>
  );
}
