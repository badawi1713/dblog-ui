import { Link } from '@tanstack/react-router';

const tab = 'flex min-h-11 items-center rounded-control border-2 border-line px-3 sm:px-4 font-bold hover:bg-moss aria-[current=page]:border-primary aria-[current=page]:text-primary';

export const MadingTabs = () => (
  <nav aria-label="Bagian Mading" className="flex flex-wrap gap-2">
    <Link to="/admin/mading" activeOptions={{ exact: true, includeSearch: false }} className={tab}>Papan</Link>
    <Link to="/admin/mading/kalender" className={tab}>Kalender</Link>
    <Link to="/admin/mading/target" className={tab}>Target</Link>
    <Link to="/admin/mading/saran" activeOptions={{ includeSearch: false }} className={tab}>Saran</Link>
  </nav>
);
