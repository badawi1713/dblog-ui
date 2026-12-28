export interface Fact { topic: 'Teknologi' | 'Alam' | 'Indonesia' | 'Kopi' | 'Game'; text: string; page: string }

const t = (text: string, page: string): Fact => ({ topic: 'Teknologi', text, page });
const a = (text: string, page: string): Fact => ({ topic: 'Alam', text, page });
const i = (text: string, page: string): Fact => ({ topic: 'Indonesia', text, page });
const k = (text: string, page: string): Fact => ({ topic: 'Kopi', text, page });
const g = (text: string, page: string): Fact => ({ topic: 'Game', text, page });

/** Satu baris untuk satu hari, dengan tiga topik berbeda. Tiap fakta dicocokkan dengan halaman sumbernya pada 28 Desember 2026. */
const DAYS: Fact[][] = [
  [t('Webcam pertama di dunia dibuat buat mengintip teko kopi di Universitas Cambridge, biar nggak kecele teko kosong.', 'Trojan_Room_coffee_pot'), a('Gurita punya tiga jantung.', 'Octopus'), i('Letusan Krakatau tahun 1883 terdengar sampai Pulau Rodrigues, sekitar 4.800 km jauhnya.', '1883_eruption_of_Krakatoa')],
  [k('Biji kopi sebenarnya bukan biji-bijian seperti kacang, tapi biji dari buah yang mirip ceri.', 'Coffee_bean'), g('Nama Tetris gabungan dari "tetra", artinya empat, dan tenis, olahraga favorit pembuatnya.', 'Tetris'), a('Kotoran wombat berbentuk kubus.', 'Wombat')],
  [i('Danau Toba adalah danau vulkanik terbesar di dunia.', 'Lake_Toba'), t('Versi pertama JavaScript dibuat Brendan Eich dalam sepuluh hari.', 'Brendan_Eich'), a('Sehari di Venus lebih lama dari setahunnya: 243 hari Bumi untuk sekali berputar, 224,7 hari untuk mengelilingi Matahari.', 'Venus')],
  [g('Nintendo berdiri tahun 1889 sebagai pembuat kartu hanafuda.', 'Nintendo'), i('Komodo adalah kadal terbesar yang masih hidup. Panjangnya bisa sampai 3 meter.', 'Komodo_dragon'), k('Bahasa pemrograman Java dinamai dari kopi Jawa.', 'Java_(programming_language)')],
  [a('Secara botani, pisang termasuk buah beri.', 'Banana'), t('Ada protokol internet khusus buat mengendalikan teko kopi. Itu lelucon April Mop.', 'Hyper_Text_Coffee_Pot_Control_Protocol'), i('Nama orangutan berasal dari kata "orang" dan "hutan".', 'Orangutan')],
  [i('Borobudur adalah candi Buddha terbesar di dunia.', 'Borobudur'), g('Mario diberi nama sesuai pemilik gedung yang disewa Nintendo of America, Mario Segale.', 'Mario'), t('Bluetooth dinamai dari Harald Bluetooth, raja Denmark di abad ke-10.', 'Bluetooth')],
  [k('Buat tanaman kopi, kafein adalah pestisida alami yang bisa melumpuhkan serangga.', 'Caffeine'), a('Udara di sekitar petir bisa mencapai sekitar 30.000 derajat Celsius.', 'Lightning'), g('Ide Pokémon datang dari hobi masa kecil pembuatnya: menangkap serangga.', 'Pok%C3%A9mon')],
  [t('Tahun 1947, operator komputer Harvard Mark II menemukan ngengat di dalam mesinnya, lalu menempelkannya di buku catatan.', 'Software_bug'), i('Indonesia punya lebih dari 700 bahasa daerah yang masih dipakai.', 'Languages_of_Indonesia'), a('Yang mengandung anak kuda laut adalah jantannya.', 'Seahorse')],
  [g('Musuh di Space Invaders awalnya makin cepat karena prosesornya makin ringan saat jumlah mereka berkurang.', 'Space_Invaders'), k('Brasil sudah jadi produsen kopi terbesar di dunia selama sekitar 150 tahun.', 'Coffee_production_in_Brazil'), a('Bulan menjauh dari Bumi sekitar 38 mm per tahun, kira-kira secepat kuku kita tumbuh.', 'Moon')],
  [i('Rafflesia arnoldii punya bunga tunggal terbesar di dunia. Lebarnya bisa sekitar 1 meter.', 'Rafflesia_arnoldii'), a('Kucing nggak bisa merasakan manis.', 'Cat'), t('Python dinamai dari acara komedi Monty Python, bukan dari ular.', 'Python_(programming_language)')],
  [a('Stroberi secara botani bukan buah beri.', 'Strawberry'), g('Konami Code dibuat karena Gradius terlalu susah buat dites oleh pembuatnya sendiri.', 'Konami_Code'), i('Tiga danau kawah Kelimutu warnanya berbeda-beda, dan bisa berubah.', 'Kelimutu')],
  [t('Set emoji karya Shigetaka Kurita berisi 176 gambar, dan sekarang dipajang di Museum of Modern Art, New York.', 'Emoji'), k('Kopi luwak berasal dari buah kopi yang sudah dimakan lalu dikeluarkan lagi oleh musang luwak.', 'Kopi_luwak'), a('Cahaya Matahari butuh sekitar 8,3 menit buat sampai ke Bumi.', 'Sunlight')],
  [i('Belanda pernah melepas Manhattan ke Inggris, dan sebagai gantinya mendapat Pulau Run di Maluku.', 'Run_(island)'), a('Axolotl bisa menumbuhkan lagi kakinya yang putus.', 'Axolotl'), g('Bentuk Pac-Man terinspirasi dari piza yang diambil sepotong.', 'Pac-Man')],
  [a('Saturnus adalah satu-satunya planet di Tata Surya yang massa jenisnya lebih kecil dari air.', 'Saturn'), t('PostgreSQL awalnya bernama POSTGRES, karena jadi penerus database Ingres.', 'PostgreSQL'), i('Angklung masuk daftar warisan budaya takbenda UNESCO sejak 2010.', 'Angklung')],
  [g('Minecraft adalah video game terlaris sepanjang masa.', 'Minecraft'), a('Beberapa jenis bambu bisa tumbuh 91 cm dalam sehari.', 'Bamboo'), k('Kopi tanpa kafein ditemukan gara-gara kiriman biji kopi yang terendam air laut.', 'Decaffeination')],
  [t('Ada Lovelace sering disebut programmer pertama di dunia.', 'Ada_Lovelace'), i('Hari Batik jatuh setiap 2 Oktober, tanggal UNESCO mengakui batik pada 2009.', 'Batik'), a('Flamingo berwarna merah muda karena makanannya. Anaknya lahir berwarna abu-abu.', 'Flamingo')],
  [a('Tardigrada, hewan yang ukurannya mikroskopis, pernah selamat setelah terpapar luar angkasa.', 'Tardigrade'), g('Story of Seasons dulu dikenal dengan nama Harvest Moon.', 'Story_of_Seasons'), i('Pala berasal dari Kepulauan Banda di Maluku.', 'Nutmeg')],
  [i('Indonesia adalah negara kepulauan terbesar di dunia, dengan lebih dari 17.000 pulau.', 'Indonesia'), t('CAPTCHA adalah singkatan. Intinya: tes otomatis buat membedakan komputer dan manusia.', 'CAPTCHA'), a('Madu yang disimpan dengan benar nggak akan basi.', 'Honey')],
  [a('Paus biru adalah hewan terbesar yang pernah diketahui, dengan panjang sampai sekitar 30 meter.', 'Blue_whale'), i('Homo floresiensis, manusia purba dari Flores, tingginya cuma sekitar 1,1 meter.', 'Homo_floresiensis'), t('Linus Torvalds bercanda kalau semua proyeknya dinamai dari dirinya: awalnya Linux, lalu Git.', 'Git')],
  [a('Olympus Mons di Mars tingginya sekitar 2,5 kali Gunung Everest.', 'Olympus_Mons'), a('Leher jerapah panjang karena ruas tulangnya panjang, bukan karena ruasnya lebih banyak.', 'Giraffe'), a('Kungkang berjari tiga turun ke tanah buat buang air cuma sekitar seminggu sekali.', 'Sloth')],
];

export const factSource = ({ page }: Fact) => `https://en.wikipedia.org/wiki/${page}`;

/** Tanggal yang sama selalu menghasilkan tiga fakta yang sama, jadi server dan browser tidak pernah berbeda. */
export const factsFor = (date: string) => DAYS[Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000) % DAYS.length]!;
