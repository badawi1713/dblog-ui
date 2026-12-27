import { Link } from '@tanstack/react-router';
import { mediaUrl, type ProjectSummary } from '~/lib/api';

export const TagRow = ({ names, label }: { names: string[]; label: string }) => (
  <ul aria-label={label} className="flex flex-wrap gap-2">
    {names.map((name) => <li key={name} className="rounded-pill bg-moss px-3.5 py-1 font-bold">{name}</li>)}
  </ul>
);

/** Proyek pertama mengambil lebar penuh, sisanya berpasangan. Urutannya diatur pemilik di admin. */
export function ProjectList({ projects, heading: Heading = 'h3' }: { projects: ProjectSummary[]; heading?: 'h2' | 'h3' }) {
  return (
    <ul className="grid gap-8 md:grid-cols-2">
      {projects.map((project, index) => {
        const wide = index === 0 || (index === projects.length - 1 && index % 2 === 1);
        return (
          <li key={project.id} className={`panel group relative overflow-hidden hover:border-primary ${wide ? 'grid md:col-span-2 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]' : ''}`}>
            {project.cover ? (
              <img src={mediaUrl(project.cover.id)} alt={project.cover.alt} width={project.cover.width} height={project.cover.height} loading={index === 0 ? undefined : 'lazy'} className={`aspect-16/10 w-full object-cover ${wide ? 'h-full' : ''}`} />
            ) : (
              <span aria-hidden className={`stripes grid aspect-16/10 w-full place-items-center bg-hill font-display text-display font-bold text-ink ${wide ? 'h-full' : ''}`}>{project.title.slice(0, 1).toUpperCase()}</span>
            )}
            <div className={`min-w-0 p-6 sm:p-8 ${wide ? 'self-center lg:p-12' : ''}`}>
              <Heading className={wide ? 'text-section' : 'text-title'}>
                <Link to="/proyek/$slug" params={{ slug: project.slug }} className="decoration-2 underline-offset-8 after:absolute after:inset-0 group-hover:underline">{project.title}</Link>
              </Heading>
              <p className="mt-2 text-muted">{[project.year, project.role].filter(Boolean).join(', ')}</p>
              {project.summary && <p className={`mt-4 ${wide ? 'text-lead' : 'text-lg'}`}>{project.summary}</p>}
              {project.stack.length > 0 && <div className="mt-6"><TagRow names={project.stack} label="Teknologi" /></div>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
