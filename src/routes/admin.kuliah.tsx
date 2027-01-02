import { createFileRoute, Link, Outlet } from '@tanstack/react-router';
import { StudyBar } from '~/components/course-progress';
import { ListNotice } from '~/components/record-dialog';
import { AdminSkeleton } from '~/components/skeletons';
import { Stamps } from '~/components/stamps';
import { type AdminCourse, apiFetch } from '~/lib/api';

export const Route = createFileRoute('/admin/kuliah')({
  loader: async () => (await apiFetch<{ data: AdminCourse[] }>('/admin/courses')).data,
  pendingComponent: AdminSkeleton,
  component: function AdminCourses() {
    const courses = Route.useLoaderData();
    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl">Mata kuliah</h1>
          <Link to="/admin/kuliah/$id" params={{ id: 'baru' }} resetScroll={false} className="button button-primary"><span>Tambah<span className="max-sm:sr-only"> mata kuliah</span></span></Link>
        </div>
        {courses.length === 0 && <p className="mt-6 text-lg text-muted">Belum ada mata kuliah. Tambah satu, lalu pilih di catatan berkategori Belajar.</p>}
        {courses.length > 0 && (
          <ul className="mt-6 divide-y-2 divide-line border-y-2 border-line">
            {courses.map((course) => (
              <li key={course.id} className="group relative grid items-center gap-x-8 gap-y-3 py-4 sm:grid-cols-[minmax(0,1fr)_16rem]">
                <div className="min-w-0">
                  <Link to="/admin/kuliah/$id" params={{ id: course.id }} resetScroll={false} className="text-lg font-bold wrap-anywhere after:absolute after:inset-0 group-hover:text-primary group-hover:underline">{course.name}</Link>
                  <p className="text-muted">{course.entry_count} catatan</p>
                  <Stamps record={course} />
                </div>
                <StudyBar passed={course.passed} lessons={course.lessons} minutes={course.minutes} />
              </li>
            ))}
          </ul>
        )}
        <Outlet />
        <ListNotice />
      </>
    );
  },
});
