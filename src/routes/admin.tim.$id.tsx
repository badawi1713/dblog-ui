import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Field } from '~/components/form';
import { PokemonPicker } from '~/components/pokemon-picker';
import { Gender } from '~/components/pokemon-team';
import { MissingRecord, RecordDialog, useBackToList } from '~/components/record-dialog';
import { useRecordForm } from '~/components/record-form';
import { recordLoader } from '~/lib/admin-record';
import { type AdminTeamMember, apiFetch } from '~/lib/api';
import { baseOf, genderNames, type PokemonGender, TEAM_SIZE } from '~/lib/pokemon';

export const Route = createFileRoute('/admin/tim/$id')({
  loader: ({ params }) => recordLoader<AdminTeamMember>('/admin/team', params.id),
  staleTime: Infinity,
  gcTime: 0,
  pendingComponent: () => null,
  notFoundComponent: () => <MissingRecord list="/admin/tim" />,
  component: function MemberPage() {
    const member = Route.useLoaderData();
    return <MemberForm key={member?.id ?? 'baru'} member={member} />;
  },
});

interface MemberInput { number: number | null; gender: PokemonGender | null; nickname: string; level: string; reason: string; position: number }

function MemberForm({ member }: { member: AdminTeamMember | null }) {
  const { done } = useBackToList('/admin/tim');
  const [genders, setGenders] = useState<PokemonGender[]>([]);
  const record = useRecordForm<MemberInput, AdminTeamMember>({
    initial: { number: member?.number ?? null, gender: member?.gender ?? null, nickname: member?.nickname ?? '', level: member?.level ? String(member.level) : '', reason: member?.reason ?? '', position: member?.position ?? 0 },
    record: member,
    save: async ({ gender, level, position, ...rest }, saved) => (await apiFetch<{ data: AdminTeamMember }>(saved ? `/admin/team/${saved.id}` : '/admin/team', {
      method: saved ? 'PUT' : 'POST',
      body: JSON.stringify({ ...rest, gender: genders.length === 1 ? null : gender, level: level.trim() ? Number(level) : null, ...(saved ? { position, updated_at: saved.updated_at } : {}) }),
    })).data,
    onSaved: ({ nickname, name }) => done(`Tersimpan: ${nickname || name}`),
    remove: async ({ id, nickname, name }) => {
      await apiFetch(`/admin/team/${id}`, { method: 'DELETE' });
      await done(`Dihapus: ${nickname || name}`);
    },
  });
  const { form, set, saved, details } = record;
  return (
    <RecordDialog title={saved ? 'Edit Pokémon' : 'Pokémon baru'} list="/admin/tim" record={record} publicUrl={saved ? '/profil#judul-tim' : undefined} deleting={{ button: 'Hapus Pokémon', title: 'Hapus dari tim?', text: `${saved?.nickname || saved?.name} akan hilang dari halaman Profil.` }}>
      <p className="text-muted">Langsung tampil di Profil begitu disimpan. Julukan, level, dan alasannya boleh kosong.</p>
      <PokemonPicker label="Pokémon" hint="Nama Inggris atau nomornya, misalnya Hisuian Zoroark." errors={details.number} initial={saved} onPick={(number, found) => { if (number !== form.number) set('number', number); // Versi shiny gendernya sama, jadi pilihannya tidak ikut menghilang saat gambarnya diambil.
        if (found || !number || baseOf(number) !== baseOf(form.number ?? 0)) setGenders(found?.genders ?? []); }} />
      {genders.length > 0 && (
        <fieldset>
          <legend className="mb-1.5 font-bold">Gender</legend>
          {genders.length === 1 ? <p className="flex items-center gap-2"><Gender value={genders[0]!} /><span aria-hidden>{genderNames[genders[0]!]}</span><span className="text-muted">Spesies ini cuma punya satu.</span></p> : (
            <div className="flex gap-3">
              {genders.map((gender) => (
                <label key={gender} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-control border-2 border-field px-4 font-bold has-checked:border-primary has-checked:bg-moss has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-primary">
                  <input type="radio" name="gender" checked={form.gender === gender} onChange={() => set('gender', gender)} className="size-4 accent-primary outline-none" />{genderNames[gender]}
                </label>
              ))}
            </div>
          )}
          {details.gender && <p role="alert" className="mt-1.5 text-danger">{details.gender.join(' ')}</p>}
        </fieldset>
      )}
      <div className={`grid gap-x-3 gap-y-1.5 sm:gap-x-4 ${saved ? 'grid-cols-[minmax(0,1fr)_4.5rem_4.5rem] sm:grid-cols-[minmax(0,1fr)_7rem_7rem]' : 'grid-cols-[minmax(0,1fr)_4.5rem] sm:grid-cols-[minmax(0,1fr)_7rem]'}`}>
        <Field label="Julukan" errors={details.nickname}>{(props) => <input {...props} value={form.nickname} onChange={(e) => set('nickname', e.target.value)} maxLength={24} className="field" />}</Field>
        <Field label="Level" errors={details.level}>{(props) => <input {...props} value={form.level} onChange={(e) => set('level', e.target.value)} inputMode="numeric" maxLength={3} placeholder="1-100" className="field" />}</Field>
        {saved && (
          <>
            <Field label="Urutan" errors={details.position}>
              {(props) => <select {...props} aria-describedby={[props['aria-describedby'], 'urutan-bertukar'].filter(Boolean).join(' ')} value={form.position} onChange={(e) => set('position', Number(e.target.value))} className="field">{Array.from({ length: TEAM_SIZE }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select>}
            </Field>
            <p id="urutan-bertukar" className="col-span-full text-sm text-muted">Kalau urutannya sudah terisi, keduanya bertukar tempat.</p>
          </>
        )}
      </div>
      <Field label="Kenapa dia?" hint="Maksimal 160 karakter." errors={details.reason}>{(props) => <textarea {...props} value={form.reason} onChange={(e) => set('reason', e.target.value)} rows={2} maxLength={160} className="field" />}</Field>
    </RecordDialog>
  );
}
