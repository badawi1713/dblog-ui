import type { ReactNode } from 'react';

/** Kerangka saat halaman dimuat. Ukurannya mengikuti isi aslinya, supaya halaman tidak bergeser waktu datanya datang. */
const Bone = ({ className }: { className: string }) => <span className={`block animate-bone bg-line ${className}`} />;
const many = (count: number, item: (i: number) => ReactNode) => Array.from({ length: count }, (_, i) => item(i));

function Loading({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">Sebentar, lagi dibuka...</span>
      <div aria-hidden>{children}</div>
    </div>
  );
}

const Lines = ({ count = 4 }: { count?: number }) => <div className="space-y-3">{many(count, (i) => <Bone key={i} className={`h-5 rounded-control ${i === count - 1 ? 'w-3/5' : 'w-full'}`} />)}</div>;

function Rows({ count }: { count: number }) {
  return (
    <div className="divide-y-2 divide-line border-y-2 border-line">
      {many(count, (i) => (
        <div key={i} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-4 py-6 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:gap-x-8 sm:py-7 sm:pr-6">
          <Bone className="h-9 w-14 rounded-control sm:h-14 sm:w-28" />
          <div className="space-y-3"><Bone className="h-7 w-2/3 rounded-control" /><Bone className="h-5 w-full max-w-md rounded-control" /><Bone className="h-6 w-48 rounded-control" /></div>
          <Bone className="hidden size-36 rounded-control sm:block" />
        </div>
      ))}
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <Loading>
      <div className="bg-sky">
        <div className="shell grid items-center gap-x-16 gap-y-10 pt-8 pb-16 lg:grid-cols-2 lg:pt-4 lg:pb-32">
          <div className="space-y-6 rounded-[40px] bg-paper p-8 sm:p-12"><Bone className="h-14 w-4/5 rounded-control" /><Lines /><Bone className="h-11 w-40 rounded-pill" /></div>
          <div className="panel p-5 sm:p-7">
            <Bone className="h-14 w-3/5 rounded-control" />
            <div className="mt-8 grid grid-cols-7 gap-1 sm:gap-1.5">{many(35, (i) => <Bone key={i} className="h-12 rounded-control sm:h-16" />)}</div>
          </div>
        </div>
      </div>
      <div className="shell mt-(--section-gap-s)"><Bone className="mb-10 h-12 w-72 max-w-full rounded-control" /><Rows count={3} /></div>
    </Loading>
  );
}

export function LogSkeleton() {
  return (
    <Loading className="pb-24">
      <div className="shell grid items-end gap-x-16 gap-y-10 pt-8 pb-12 sm:pt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"><Bone className="h-16 w-40 rounded-control" /><Bone className="h-13 rounded-control" /></div>
      <div className="scallop [--edge:var(--color-moss)]"><div className="shell flex flex-wrap gap-4 py-7">{many(6, (i) => <Bone key={i} className="h-11 w-28 rounded-pill" />)}</div></div>
      <div className="shell mt-24 grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]"><Bone className="h-12 w-64 max-w-full rounded-control" /><Rows count={4} /></div>
    </Loading>
  );
}

/** Satu catatan atau satu proyek. Dipakai juga untuk halaman lain yang tidak punya kerangka sendiri. */
export function DetailSkeleton() {
  return (
    <Loading className="shell pt-6 pb-24 sm:pt-12">
      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-end">
        <Bone className="h-24 w-48 rounded-image sm:h-32 lg:h-44 lg:w-72" />
        <div className="space-y-5"><Bone className="h-14 w-4/5 rounded-control" /><Bone className="h-6 w-3/5 rounded-control" /><Bone className="h-7 w-52 rounded-control" /></div>
      </div>
      <Bone className="mt-16 h-72 rounded-panel sm:h-96" />
    </Loading>
  );
}

export function ProfileSkeleton() {
  return (
    <Loading>
      <div className="bg-sky">
        <div className="shell grid items-start gap-x-20 gap-y-12 pt-8 pb-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:pt-6 lg:pb-32">
          <div className="space-y-6 rounded-[40px] bg-paper p-8 sm:p-12"><Bone className="h-16 w-1/2 rounded-control" /><Lines count={7} /></div>
          <div className="panel mx-auto w-full max-w-md p-6"><div className="grid grid-cols-[minmax(0,6fr)_minmax(0,5fr)] gap-5"><Bone className="aspect-4/5 rounded-control" /><Lines count={4} /></div><Bone className="mt-6 h-9 rounded-control" /></div>
        </div>
      </div>
      <div className="shell mt-(--section-gap-s)"><Bone className="mb-10 h-12 w-72 max-w-full rounded-control" /><Bone className="h-80 rounded-panel" /></div>
    </Loading>
  );
}

export function ProjectsSkeleton() {
  return (
    <Loading className="shell pt-8 sm:pt-16">
      <Bone className="mb-12 h-16 w-52 rounded-control" /><Bone className="h-80 rounded-panel" />
      <div className="mt-8 grid gap-8 lg:grid-cols-2"><Bone className="h-72 rounded-panel" /><Bone className="h-72 rounded-panel" /></div>
    </Loading>
  );
}

export function MadingSkeleton() {
  return (
    <Loading className="shell pt-8 pb-24 sm:pt-16">
      <Bone className="h-16 w-56 rounded-control" />
      <div className="mt-12 grid items-start gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]">
        <Bone className="h-128 rounded-panel" />
        <div className="space-y-8"><Bone className="h-44 rounded-panel" /><Bone className="h-96 rounded-panel" /></div>
      </div>
    </Loading>
  );
}

export function AdminSkeleton() {
  return (
    <Loading className="shell py-6">
      <Bone className="h-10 w-52 rounded-control" />
      <div className="mt-8 space-y-4">{many(6, (i) => <Bone key={i} className="h-16 rounded-control" />)}</div>
    </Loading>
  );
}
