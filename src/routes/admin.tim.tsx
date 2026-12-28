import { createFileRoute, Link, Outlet } from '@tanstack/react-router';
import { Gender, Sprite, TypeTags } from '~/components/pokemon-team';
import { ListNotice } from '~/components/record-dialog';
import { AdminSkeleton } from '~/components/skeletons';
import { Stamps } from '~/components/stamps';
import { apiFetch, type AdminTeamMember } from '~/lib/api';
import { TEAM_SIZE } from '~/lib/pokemon';

export const Route = createFileRoute('/admin/tim')({
  loader: async () => (await apiFetch<{ data: AdminTeamMember[] }>('/admin/team')).data,
  pendingComponent: AdminSkeleton,
  component: function AdminTeam() {
    const team = Route.useLoaderData();
    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl">Tim Pokémon</h1>
          {team.length < TEAM_SIZE && <Link to="/admin/tim/$id" params={{ id: 'baru' }} resetScroll={false} className="button button-primary"><span>Tambah<span className="max-sm:sr-only"> Pokémon</span></span></Link>}
        </div>
        <p className="mt-3 text-muted">{team.length} dari {TEAM_SIZE} terisi. Tampil di halaman Profil.</p>
        {team.length > 0 ? (
          <ol className="mt-6 divide-y-2 divide-line border-y-2 border-line">
            {team.map((member) => (
              <li key={member.id} className="group relative flex items-center gap-4 py-4">
                <Sprite pokemon={member} className="size-18 shrink-0" />
                <div className="min-w-0">
                  <Link to="/admin/tim/$id" params={{ id: member.id }} resetScroll={false} className="text-lg font-bold wrap-anywhere after:absolute after:inset-0 group-hover:text-primary group-hover:underline">{member.position}. {member.nickname ? `${member.nickname} (${member.name})` : member.name}</Link>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2"><Gender value={member.gender} /><TypeTags types={member.types} /></div>
                  <Stamps record={member} />
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-6 border-y-2 border-line py-10 text-lg text-muted">Belum ada Pokémon. Mulai dari starter-mu.</p>
        )}
        <Outlet />
        <ListNotice />
      </>
    );
  },
});
