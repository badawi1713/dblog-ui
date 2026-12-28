import { createFileRoute, Link, Outlet } from '@tanstack/react-router';
import { ListNotice } from '~/components/record-dialog';
import { AdminSkeleton } from '~/components/skeletons';
import { CategoryTile } from '~/components/category';
import { Stamps } from '~/components/stamps';
import { type AdminCategory, apiFetch } from '~/lib/api';

export const Route = createFileRoute('/admin/kategori')({
  loader: async () => (await apiFetch<{ data: AdminCategory[] }>('/admin/categories')).data,
  pendingComponent: AdminSkeleton,
  component: function AdminCategories() {
    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl">Kategori</h1>
          <Link to="/admin/kategori/$id" params={{ id: 'baru' }} resetScroll={false} className="button button-primary"><span>Tambah<span className="max-sm:sr-only"> kategori</span></span></Link>
        </div>
        <ul className="mt-6 divide-y-2 divide-line border-y-2 border-line">
          {Route.useLoaderData().map((category) => (
            <li key={category.id} className="group relative flex items-center gap-4 py-4">
              <CategoryTile category={category} className="size-12 rounded-control" size={26} />
              <div className="min-w-0">
                <Link to="/admin/kategori/$id" params={{ id: category.id }} resetScroll={false} className="text-lg font-bold wrap-anywhere after:absolute after:inset-0 group-hover:text-primary group-hover:underline">{category.name}</Link>
                <p className="text-muted">{category.entry_count} catatan{category.show_in_gallery ? ', tampil di galeri' : ''}</p>
                <Stamps record={category} />
              </div>
            </li>
          ))}
        </ul>
        <Outlet />
        <ListNotice />
      </>
    );
  },
});
