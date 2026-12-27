import { createFileRoute } from '@tanstack/react-router';
import { pageHead, siteUrlOf } from '~/lib/seo';
import { site } from '~/lib/site';

export const Route = createFileRoute('/tentang')({
  head: ({ matches }) => pageHead(siteUrlOf(matches), { title: 'Tentang', description: `Tentang ${site.name}. ${site.description}`, path: '/tentang' }),
  component: () => (
    <div className="shell grid gap-x-16 gap-y-10 pt-8 pb-24 sm:pt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <h1 className="text-display">Tentang</h1>
      <div className="space-y-6 font-serif text-title leading-relaxed">{site.about.map((paragraph) => <p key={paragraph} className="max-w-[45ch]">{paragraph}</p>)}</div>
    </div>
  ),
});
