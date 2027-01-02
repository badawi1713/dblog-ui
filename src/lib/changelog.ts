export interface Release { version: string; date: string; title: string; changes: string[] }

/**
 * Riwayat versi untuk pengunjung, terbaru di atas. Rincian teknisnya ada di dev-docs/CHANGELOG.md, di luar repo.
 * Isinya ikut terkirim ke browser, jadi jangan menulis celah keamanan, perubahan login dan akun admin, nama klien, atau data pribadi di sini.
 */
export const releases: [Release, ...Release[]] = [
  { version: '1.27.1', date: '2027-01-02', title: 'Beranda Lebih Ringkas', changes: ['Galeri di beranda sekarang cukup sebaris, sisanya ada di halaman Galeri.', 'Rak Buku bisa dibuka langsung dari beranda.', 'Pokémon shiny di timku sekarang ditandai ikon.', 'Kontak di halaman Profil sekarang cukup lewat LinkedIn.'] },
  { version: '1.27.0', date: '2027-01-02', title: 'Rak Buku', changes: ['Buku yang aku baca sekarang berdiri di rak, lengkap dengan halaman dan jam bacanya.', 'Rak tiap tahun bisa disimpan jadi gambar atau dibagikan link-nya.'] },
  { version: '1.26.0', date: '2027-01-02', title: 'Halaman Galeri', changes: ['Semua gambar dari Log sekarang punya halaman sendiri, dan bisa disaring per kategori.'] },
  { version: '1.25.2', date: '2027-01-02', title: 'Preview Target', changes: ['Link target beli yang dibagikan sekarang punya preview berisi progres dan saran nabung.'] },
  { version: '1.25.1', date: '2027-01-02', title: 'Mading Lebih Rapi', changes: ['Widget di Mading mengisi kolom yang masih kosong, jadi kiri dan kanannya lebih seimbang.'] },
  { version: '1.25.0', date: '2027-01-02', title: 'Link Barang', changes: ['Target beli di Mading bisa punya link ke tempat membelinya.'] },
  { version: '1.24.1', date: '2027-01-02', title: 'Simpan Lebih Aman', changes: ['Di admin, ketikan nggak hilang lagi saat catatan atau proyek baru sedang disimpan.'] },
  { version: '1.24.0', date: '2027-01-02', title: 'Saran Menabung', changes: ['Target beli di Mading sekarang punya saran tabungan per hari, minggu, dan bulan.', 'Kelihatan juga sudah berapa kali aku nabung buat tiap target.', 'Galeri di beranda menampilkan gambar dari 30 hari terakhir.'] },
  { version: '1.23.0', date: '2027-01-02', title: 'Target Beli', changes: ['Mading punya widget barang yang lagi aku tabung, lengkap dengan progresnya.', 'Tiap target bisa disimpan jadi gambar atau dibagikan link-nya.', 'Halaman Log, proyek, gym, dan rekap sekarang punya tombol Kembali.'] },
  { version: '1.22.1', date: '2027-01-02', title: 'Progres yang Pas', changes: ['Di admin, batang progres buku dan mata kuliah tetap benar setelah catatan disimpan.'] },
  { version: '1.22.0', date: '2027-01-02', title: 'Progres Belajar', changes: ['Log belajar sekarang menampilkan mata kuliah, lama belajar, dan pertemuan yang lulus.'] },
  { version: '1.21.0', date: '2027-01-02', title: 'Lama Membaca', changes: ['Log buku sekarang mencatat berapa lama membacanya, dan totalnya per buku.'] },
  { version: '1.20.0', date: '2027-01-02', title: 'Sampul dan Sinopsis', changes: ['Buku di Log sekarang bisa punya sampul, tahun rilis, dan sinopsis.', 'Ada enam warna pastel baru buat kategori.'] },
  { version: '1.19.0', date: '2027-01-02', title: 'Progres Buku', changes: ['Log buku sekarang menampilkan bukunya dan sudah sampai berapa halaman.', 'Kategori di beranda diringkas jadi enam. Sisanya ada di tombol Lainnya.'] },
  { version: '1.18.0', date: '2026-12-30', title: 'Crop Foto', changes: ['Foto di dalam Log dan cover-nya bisa dipotong sebelum diupload.'] },
  { version: '1.17.0', date: '2026-12-30', title: 'Kartu Lokasi dan Stabilo', changes: ['Link Google Maps di Log tampil sebagai kartu dengan nama tempatnya.', 'Bagian penting di dalam Log bisa ditandai stabilo empat warna.'] },
  { version: '1.16.0', date: '2026-12-28', title: 'Bagikan Log', changes: ['Tiap Log punya tombol Bagikan. Di HP membuka menu berbagi, di laptop menyalin link.', 'Link Log yang dibagikan punya gambar pratinjau dengan judul, foto, atau Pokémon-nya.'] },
  { version: '1.15.2', date: '2026-12-28', title: 'Tim Sejajar', changes: ['Tim Pokémon di paspor sekarang berjejer enam dalam satu baris.'] },
  { version: '1.15.1', date: '2026-12-28', title: 'Tabel di HP', changes: ['Tabel di dalam Log bisa digeser di HP, dan barisnya tidak lagi terpecah sempit.'] },
  { version: '1.15.0', date: '2026-12-28', title: 'Bentuk regional dan shiny', changes: ['Pokémon di Mading bisa versi shiny.', 'Bentuk Alola, Galar, Hisui, dan Paldea juga bisa dipilih.', 'Ikon gender Pokémon di Profil sekarang biru dan pink.'] },
  { version: '1.14.0', date: '2026-12-28', title: 'Tim Pokémon', changes: ['Tim Pokémon-ku di halaman Profil: sprite, gender, statistik, dan kelemahan timnya.', 'Timnya juga ada di paspor. Sorot atau ketuk Pokémonnya untuk melihat statistik.', 'Catatan Mading bisa ditempeli satu Pokémon pilihanmu, dan balasanku juga bisa.', 'Isi Log bisa memuat Pokémon, dan gambarnya bisa rata kiri, tengah, atau kanan.'] },
  { version: '1.13.2', date: '2026-12-28', title: 'Wrapped 2026', changes: ['Rekap sekarang bernama Wrapped, dan tombolnya ada di kartu perkenalan beranda.', 'Kartu pembuka Wrapped selebar halaman, dan memuat bulan paling produktif.', 'Daftar jam ngoding dan daftar latihan gym lebih ringkas saat dibuka.', 'Kartu perkenalan dan bintang di beranda tidak bergeser lagi saat ganti bulan.'] },
  { version: '1.13.1', date: '2026-12-28', title: 'Papan Lebih Rapat', changes: ['Catatan di papan Mading tersusun rapat, tanpa ruang kosong di bawah catatan pendek.', 'Foto di dalam catatan tersusun dua kolom yang ujungnya rata.'] },
  {
    version: '1.13.0', date: '2026-12-28', title: 'Ada Suaranya', changes: [
      'Tombol, tempel dan hapus catatan Mading, dan simpan paspor sekarang punya suara pelan.',
      'Suaranya bisa dimatikan dari ikon speaker di kanan atas, dan pilihannya diingat.',
    ],
  },
  {
    version: '1.12.0', date: '2026-12-28', title: 'Rekap 2026', changes: [
      'Ada rekap setahun: kalender, jam ngoding, gym, dan satu foto tiap bulan.',
      'Progres Gym menampilkan beban tiap gerakan dan rekornya.',
      'Kalender di beranda bisa digeser ke bulan lain.',
      'Halaman catatan punya kalender bulan itu dan tautan ke catatan sebelum dan sesudahnya.',
      'Beranda menampilkan catatan di tanggal yang sama dari tahun sebelumnya, kalau ada.',
    ],
  },
  { version: '1.11.1', date: '2026-12-28', title: 'Urutan Kata Warga', changes: ['Papan Kata Warga selalu urut dari yang terbaru, termasuk catatanmu sendiri.'] },
  { version: '1.11.0', date: '2026-12-28', title: 'Pratinjau Catatan', changes: ['Daftar Log menampilkan potongan isi catatan, dan nama latihannya untuk catatan gym.'] },
  { version: '1.10.2', date: '2026-12-28', title: 'Gulir Dialog', changes: ['Halaman di belakang dialog nggak ikut tergulir lagi.', 'Tombol Escape menutup dialog walau kamu lagi mengetik catatan.'] },
  { version: '1.10.1', date: '2026-12-28', title: 'Gulir Log', changes: ['Pindah halaman di Log dan Mading selalu mulai dari catatan paling atas.', 'Menggulir daftar Log nggak lagi ikut menggeser halamannya.'] },
  { version: '1.10.0', date: '2026-12-28', title: 'Daftar Lebih Ringkas', changes: ['Daftar di Log dan papan Kata Warga sekarang digulir di dalam kotaknya sendiri.'] },
  { version: '1.9.0', date: '2026-12-28', title: 'GIF di Mading', changes: ['Catatan di Mading bisa ditempeli GIF, maksimal 5 MB.', 'GIF ikut berhenti kalau tombol jeda animasi ditekan.', 'Ada warna putih dan abu-abu buat catatan Mading dan Kustom Paspormu.'] },
  { version: '1.8.0', date: '2026-12-28', title: 'Editor Mading', changes: ['Catatan di Mading bisa pakai tulisan tebal, miring, coret, dan daftar.', 'Ada tombol emoji di editor.', 'Judul dialog tetap kelihatan saat digulir, dan ada tombol X buat menutup.'] },
  { version: '1.7.0', date: '2026-12-28', title: 'Kustom Paspormu', changes: ['Bikin paspormu sendiri di Profil, lalu simpan jadi gambar.', 'Foto dan tulisanmu nggak dikirim ke server.', 'Paspor sekarang dapat stempel kedatangan.'] },
  { version: '1.6.0', date: '2026-12-28', title: 'Fakta Hari Ini', changes: ['Di Mading ada tiga fakta yang berganti tiap hari, lengkap dengan sumbernya.', 'Paspor di Profil dilempar masuk seperti kartu.'] },
  { version: '1.5.0', date: '2026-12-28', title: 'Kritik dan Saran', changes: ['Di Mading ada tombol buat mengirim kritik dan saran secara anonim.', 'Di Mading ada jumlah pengunjung website, hari ini dan sejak dihitung.', 'Catatan di papan muncul satu per satu seperti ditempel.', 'Di kalender, libur beberapa hari ditulis per tanggal, misalnya 10/11.'] },
  { version: '1.4.0', date: '2026-12-28', title: 'Kalender Ulang Tahun', changes: ['Kalender di Mading sekarang memuat ulang tahunku.', 'Zodiak di paspor dihitung otomatis, dan tiap barisnya sekarang punya ikon.'] },
  { version: '1.3.1', date: '2026-12-27', title: 'Nama Hari', changes: ['Tanggal di tiap catatan sekarang lengkap dengan harinya.'] },
  { version: '1.3.0', date: '2026-12-27', title: 'Detail Catatan Mading', changes: ['Catatan di Mading lebih ringkas. Tekan tanggalnya buat melihat detail dan gambar utuhnya.'] },
  { version: '1.2.0', date: '2026-12-27', title: 'Riwayat Versi', changes: ['Perubahan website sekarang bisa dibaca di halaman ini.'] },
  { version: '1.1.0', date: '2026-12-27', title: 'Balasan Mading', changes: ['Balasanku di Mading bisa pakai tulisan, nggak cuma emoji.', 'Pemeriksaan gambar yang diupload lebih ketat.'] },
  { version: '1.0.1', date: '2026-12-27', title: 'Upload Foto', changes: ['Foto di Mading maksimal 2 MB. Foto dari HP tetap dikecilkan otomatis.', 'Upload gambar lebih stabil.'] },
  {
    version: '1.0.0', date: '2026-12-27', title: 'db-log Online', changes: [
      'Log harian dengan kategori, kalender, dan pencarian.',
      'Mading buat menempel catatan, plus kalender hari libur.',
      'Profil dan proyek.',
      'Tema terang dan gelap.',
    ],
  },
];
export const currentVersion = releases[0].version;
