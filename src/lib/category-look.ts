import {
  AirplaneTiltIcon, BarbellIcon, BicycleIcon, BookOpenIcon, BriefcaseIcon, CameraIcon, CodeIcon, CoffeeIcon, FilmSlateIcon, FishIcon, FlowerIcon,
  ForkKnifeIcon, GameControllerIcon, GraduationCapIcon, HeartIcon, HouseLineIcon, type IconProps, LeafIcon, MountainsIcon, MusicNotesIcon, PaintBrushIcon,
  PawPrintIcon, PersonSimpleRunIcon, PuzzlePieceIcon, TreeIcon,
} from '@phosphor-icons/react';
import type { ComponentType } from 'react';
import { PokeballIcon } from '~/components/pokeball-icon';

/** Kuncinya harus sama dengan ICONS dan COLORS di backend/src/categories/categories.dto.ts. */
export const categoryIcons: Record<string, { Icon: ComponentType<IconProps>; label: string }> = {
  barbell: { Icon: BarbellIcon, label: 'Barbel' }, run: { Icon: PersonSimpleRunIcon, label: 'Lari' }, bike: { Icon: BicycleIcon, label: 'Sepeda' },
  mountain: { Icon: MountainsIcon, label: 'Gunung' }, paw: { Icon: PawPrintIcon, label: 'Tapak' }, pokeball: { Icon: PokeballIcon, label: 'Poké Ball' }, fish: { Icon: FishIcon, label: 'Ikan' },
  leaf: { Icon: LeafIcon, label: 'Daun' }, flower: { Icon: FlowerIcon, label: 'Bunga' }, tree: { Icon: TreeIcon, label: 'Pohon' },
  brush: { Icon: PaintBrushIcon, label: 'Kuas' }, camera: { Icon: CameraIcon, label: 'Kamera' }, film: { Icon: FilmSlateIcon, label: 'Film' },
  music: { Icon: MusicNotesIcon, label: 'Musik' }, book: { Icon: BookOpenIcon, label: 'Buku' }, graduation: { Icon: GraduationCapIcon, label: 'Belajar' },
  code: { Icon: CodeIcon, label: 'Kode' }, briefcase: { Icon: BriefcaseIcon, label: 'Kerja' }, game: { Icon: GameControllerIcon, label: 'Game' },
  puzzle: { Icon: PuzzlePieceIcon, label: 'Puzzle' }, food: { Icon: ForkKnifeIcon, label: 'Makan' }, coffee: { Icon: CoffeeIcon, label: 'Kopi' },
  plane: { Icon: AirplaneTiltIcon, label: 'Pesawat' }, house: { Icon: HouseLineIcon, label: 'Rumah' }, heart: { Icon: HeartIcon, label: 'Hati' },
};
// Nama kelas ditulis utuh, karena Tailwind hanya membuat kelas yang ia temukan di kode.
export const categoryColors: Record<string, { className: string; label: string }> = {
  coral: { className: 'bg-tile-coral', label: 'Koral' }, yellow: { className: 'bg-tile-yellow', label: 'Kuning' }, lilac: { className: 'bg-tile-lilac', label: 'Lila' },
  teal: { className: 'bg-tile-teal', label: 'Toska' }, green: { className: 'bg-tile-green', label: 'Hijau' }, sky: { className: 'bg-tile-sky', label: 'Biru' },
  pink: { className: 'bg-tile-pink', label: 'Merah muda' }, sand: { className: 'bg-tile-sand', label: 'Pasir' },
  peach: { className: 'bg-tile-peach', label: 'Persik' }, lemon: { className: 'bg-tile-lemon', label: 'Lemon' }, mint: { className: 'bg-tile-mint', label: 'Mint' },
  periwinkle: { className: 'bg-tile-periwinkle', label: 'Nila muda' }, orchid: { className: 'bg-tile-orchid', label: 'Anggrek' }, stone: { className: 'bg-tile-stone', label: 'Abu batu' },
};
