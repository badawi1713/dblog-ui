import { createFileRoute } from '@tanstack/react-router';
import { pageHead, siteUrlOf } from '~/lib/seo';
import { site } from '~/lib/site';

export const Route = createFileRoute('/tentang')({
  head: ({ matches }) => pageHead(siteUrlOf(matches), { title: 'Tentang', description: `Tentang ${site.name}. ${site.description}`, path: '/tentang' }),
  component: () => (
    <div className="shell max-w-[760px] pt-6 sm:pt-10">
      <h1 className="text-4xl font-semibold sm:text-5xl">Tentang</h1>
      <div className="prose mt-8">{site.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
    </div>
  ),
});
