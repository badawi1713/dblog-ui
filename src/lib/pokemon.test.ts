import { expect, test } from 'vitest';
import { damageFrom, describeNumber, findNumber, type PokemonType, pokemonTypes, teamWeakness } from './pokemon';

test('pengali kerusakan menggabungkan kedua tipe', () => {
  expect(damageFrom('rock', ['fire', 'flying'])).toBe(4);
  expect(damageFrom('ground', ['fire', 'flying'])).toBe(0);
  expect(damageFrom('grass', ['fire', 'flying'])).toBe(0.25);
  expect(damageFrom('normal', ['water'])).toBe(1);
});

test('tabel tipe hanya menyebut tipe yang ada, dan tidak ada yang ganda', () => {
  for (const [name, { weak, resist, immune }] of Object.entries(pokemonTypes)) {
    const all = [...weak, ...resist, ...immune];
    expect(new Set(all).size, name).toBe(all.length);
    for (const type of all) expect(pokemonTypes, name).toHaveProperty(type);
  }
});

test('kelemahan tim menghitung anggota yang menahan', () => {
  const team = (...types: PokemonType[][]) => types.map((t) => ({ types: t }));
  expect(teamWeakness(team(['fire', 'flying'], ['bug', 'flying'], ['ice']))[0]).toMatchObject({ type: 'rock', weak: 3 });
  // Batu 4 kali lipat ke keduanya, Listrik hanya 2 kali.
  expect(teamWeakness(team(['fire', 'flying'], ['bug', 'flying'])).map(({ type }) => type)).toEqual(['rock', 'electric']);
  // Satu lemah dan satu kebal: tidak rawan.
  expect(teamWeakness(team(['electric'], ['flying'])).map(({ type }) => type)).not.toContain('ground');
  expect(teamWeakness([])).toEqual([]);
});

test('admin boleh mengetik nama atau nomor', () => {
  const list = [{ number: 6, name: 'Charizard' }, { number: 122, name: 'Mr Mime' }];
  expect(findNumber(' charizard ', list)).toBe(6);
  expect(findNumber('Mr. Mime', list)).toBe(122);
  expect(findNumber('#0025', list)).toBe(25);
  expect(findNumber('zoroark hisuian', [...list, { number: 571, name: 'Zoroark' }, { number: 10239, name: 'Hisuian Zoroark' }])).toBe(10239);
  for (const text of ['', 'Chari', '0', '1026']) expect(findNumber(text, list), text).toBeNull();
});

test('riwayat menjelaskan nomor shiny dan bentuk regional', () => {
  expect([25, 20025, 10239, 30239].map(describeNumber)).toEqual(['#0025', 'shiny #0025', 'bentuk regional', 'shiny bentuk regional']);
});
