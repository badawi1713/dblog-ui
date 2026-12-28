import { TrashIcon } from '@phosphor-icons/react';
import { createFileRoute } from '@tanstack/react-router';
import { AdminSkeleton } from '~/components/skeletons';
import { BodyField } from '~/components/body-field';
import { Field } from '~/components/form';
import { PasswordButton } from '~/components/password-card';
import { ScrollArea } from '~/components/scroll-area';
import { errorsOf, PictureField, SaveBar, splitNames, usePicture, useRecordForm } from '~/components/record-form';
import { apiFetch, type AdminProfile, type ProfileLink } from '~/lib/api';

export const Route = createFileRoute('/admin/profil')({
  loader: async () => {
    const [profile, user] = await Promise.all([apiFetch<{ data: AdminProfile | null }>('/admin/profile'), apiFetch<{ data: { email: string } }>('/auth/me')]);
    return { profile: profile.data, email: user.data.email };
  },
  staleTime: Infinity,
  gcTime: 0,
  pendingComponent: AdminSkeleton,
  component: function ProfilePage() {
    const { profile, email } = Route.useLoaderData();
    return (
      <>
        {/* Di luar form profil, karena dialognya punya form sendiri. */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2"><h1 className="text-4xl">Profil</h1><PasswordButton email={email} /></div>
        <ProfileForm profile={profile} />
      </>
    );
  },
});

const toForm = (p: AdminProfile | null) => ({
  name: p?.name ?? '', headline: p?.headline ?? '', greeting: p?.greeting ?? '', favorite: p?.favorite ?? '', intro: p?.intro ?? '', about_md: p?.about_md ?? '',
  skills: p?.skills.join(', ') ?? '', links: p?.links ?? [], photo: p?.photo ?? null, birth_date: p?.birth_date ?? '', passport_badge: p?.passport_badge ?? 'Warga db-log', passport_shows: p?.passport_shows ?? 'umur',
});

function ProfileForm({ profile }: { profile: AdminProfile | null }) {
  const record = useRecordForm<ReturnType<typeof toForm>, AdminProfile>({
    initial: toForm(profile),
    record: profile,
    save: async ({ photo, skills, birth_date, ...form }, saved) => (await apiFetch<{ data: AdminProfile }>('/admin/profile', {
      method: 'PUT',
      body: JSON.stringify({ ...form, links: form.links.map(({ label, url }) => ({ label, url: url.trim() })), skills: splitNames(skills), photo_id: photo?.id ?? null, birth_date: birth_date || null, updated_at: saved?.updated_at ?? null }),
    })).data,
  });
  const { form, set, details } = record;
  const photo = usePicture('Foto profil', (image) => set('photo', image));
  const text = (key: 'name' | 'headline' | 'greeting' | 'favorite' | 'intro' | 'skills' | 'birth_date' | 'passport_badge') => ({ value: form[key], onChange: (e: { target: { value: string } }) => set(key, e.target.value) });
  const setLink = (index: number, change: Partial<ProfileLink>) => set('links', form.links.map((link, i) => (i === index ? { ...link, ...change } : link)));
  return (
    <>
      <form onSubmit={record.submit} noValidate className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-6">
          <Field label="Nama" errors={details.name}>{(props) => <input {...props} {...text('name')} maxLength={80} className="field text-xl font-bold" />}</Field>
          <Field label="Pekerjaan" hint="Tampil di bawah nama, misalnya: Frontend developer." errors={details.headline}>{(props) => <input {...props} {...text('headline')} maxLength={120} className="field" />}</Field>
          <Field label="Sapaan" hint="Tampil di balon paspor, misalnya: Hello! Kosongkan kalau nggak mau ada balonnya." errors={details.greeting}>{(props) => <input {...props} {...text('greeting')} maxLength={60} className="field" />}</Field>
          <Field label="Makanan atau minuman favorit" hint="Tampil di paspor dengan ikon bintang, misalnya: Kopi Susu." errors={details.favorite}>{(props) => <input {...props} {...text('favorite')} maxLength={40} className="field" />}</Field>
          <Field label="Perkenalan" hint="Dua atau tiga kalimat. Tampil di beranda dan hasil pencarian Google." errors={details.intro}>{(props) => <textarea {...props} {...text('intro')} rows={3} maxLength={400} className="field" />}</Field>
          <BodyField label="Tentang" value={form.about_md} onChange={(value) => set('about_md', value)} errors={details.about_md} />
        </div>
        <div className="space-y-6">
          <PictureField label="Foto" noun="foto" value={form.photo} errors={details.photo_id} onOpen={photo.open} onClear={() => set('photo', null)} />
          <Field label="Tanggal lahir" hint="Dipakai buat umur dan zodiak di paspor, plus ulang tahun di kalender Mading. Tahun lahirnya nggak ditulis di website." errors={details.birth_date}>{(props) => <input {...props} {...text('birth_date')} type="date" className="field" />}</Field>
          <Field label="Yang tampil di paspor" hint="Lambang zodiaknya selalu tampil. Pilihan lain nggak dikirim ke pengunjung." errors={details.passport_shows}>
            {(props) => (
              <select {...props} value={form.passport_shows} onChange={(e) => set('passport_shows', e.target.value as AdminProfile['passport_shows'])} className="field">
                <option value="umur">Umur, misalnya 25 Tahun</option><option value="bulan">Bulan lahir, misalnya Agustus</option><option value="zodiak">Nama zodiak, misalnya Leo</option>
              </select>
            )}
          </Field>
          <Field label="Label foto paspor" hint={`${form.passport_badge.length} dari 14 karakter. Kosongkan kalau nggak mau ada labelnya.`} errors={details.passport_badge}>{(props) => <input {...props} {...text('passport_badge')} maxLength={14} className="field" />}</Field>
          <Field label="Keahlian" hint="Pisahkan pakai koma." errors={errorsOf(details, 'skills')}>{(props) => <textarea {...props} {...text('skills')} rows={3} className="field" />}</Field>
          <fieldset>
            <legend className="mb-1.5 font-bold">Link dan kontak</legend>
            <p className="mb-3 text-sm text-muted">Buat email, tulis mailto:nama@contoh.com. Semua orang bisa lihat link ini.</p>
            <ScrollArea id="link-profil" label="Daftar link" className="max-h-88!">
            <ul className="space-y-3">
              {form.links.map((link, i) => (
                <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-image bg-raised p-2.5">
                  <input aria-label={`Nama link ${i + 1}`} placeholder="GitHub" maxLength={30} value={link.label} onChange={(e) => setLink(i, { label: e.target.value })} className="field" />
                  <button type="button" aria-label={`Hapus link ${i + 1}`} title="Hapus link" onClick={() => set('links', form.links.filter((_, j) => j !== i))} className="grid size-11 place-items-center self-center rounded-control text-danger hover:bg-paper active:translate-y-px"><TrashIcon aria-hidden size={22} /></button>
                  <input aria-label={`Alamat link ${i + 1}`} placeholder="https://" value={link.url} onChange={(e) => setLink(i, { url: e.target.value })} className="field col-span-2" />
                  {errorsOf(details, `links.${i}`) && <p className="col-span-2 text-danger">{errorsOf(details, `links.${i}`)!.join(' ')}</p>}
                </li>
              ))}
            </ul>
            </ScrollArea>
            {form.links.length < 6 && <button type="button" className="button button-quiet mt-3" onClick={() => set('links', [...form.links, { label: '', url: '' }])}>Tambah link</button>}
          </fieldset>
        </div>
        <SaveBar record={record} publicUrl={record.saved ? '/' : undefined} />
      </form>
      {photo.dialog}
    </>
  );
}
