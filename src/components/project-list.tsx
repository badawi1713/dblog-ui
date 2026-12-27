import { Link } from '@tanstack/react-router';
import { Scenery } from './scenery';
import { mediaSrcSet, mediaUrl, type ProjectSummary } from '~/lib/api';

export const TagRow = ({ names, label }: { names: string[]; label: string }) => (
  <ul aria-label={label} className="flex flex-wrap gap-2">
    {names.map((name) => <li key={name} className="rounded-pill bg-moss px-3.5 py-1 font-bold">{name}</li>)}
  </ul>
);

/** Di layar lebar, teksnya bisa lebih tinggi dari gambarnya. Gambarnya diberi bingkai supaya tetap utuh, bukan dipotong mengikuti tinggi kartu. */
const framed = 'w-full lg:m-6 lg:w-[calc(100%-3rem)] lg:self-center lg:rounded-image';

/** Proyek pertama mengambil lebar penuh, sisanya berpasangan. Urutannya diatur pemilik di admin. */
export function ProjectList({ projects, heading: Heading = 'h3' }: { projects: ProjectSummary[]; heading?: 'h2' | 'h3' }) {
  return (
    <ul className="grid gap-8 md:grid-cols-2">
      {projects.map((project, index) => {
        const wide = index === 0 || (index === projects.length - 1 && index % 2 === 1);
        return (
          <li key={project.id} className={`panel group relative overflow-hidden hover:border-primary ${wide ? 'grid md:col-span-2 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]' : ''}`}>
            {project.cover ? (
              <img src={mediaUrl(project.cover.id)} srcSet={mediaSrcSet(project.cover)} sizes={wide ? '(min-width: 64rem) 680px, 100vw' : '(min-width: 48rem) 50vw, 100vw'} alt={project.cover.alt} width={project.cover.width} height={project.cover.height} loading={index === 0 ? undefined : 'lazy'} className={`aspect-16/10 object-cover ${wide ? framed : 'w-full'}`} />
            ) : (
              // Tanpa gambar, proyek memakai papan huruf di atas bukit, bukan tangkapan layar karangan.
              <span aria-hidden className={`relative block aspect-16/10 overflow-hidden bg-sky ${wide ? framed : 'w-full'}`}>
                <Scenery className="absolute inset-x-0 bottom-0 h-1/2" />
                <span className="absolute top-[18%] left-1/2 grid size-24 -translate-x-1/2 -rotate-3 place-items-center rounded-panel border-4 border-paper bg-sign pt-2 font-display text-section font-bold text-tile-ink sm:size-32">{project.title.slice(0, 1).toUpperCase()}</span>
              </span>
            )}
            <div className={`min-w-0 p-6 sm:p-8 ${wide ? 'self-center lg:py-12 lg:pr-12' : ''}`}>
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
