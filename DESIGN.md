# DESIGN.md: Jurnal Pribadi

**Design read:** website pribadi sekaligus pelacak harian, untuk pembaca umum dan sesama developer. ENERGY 2 / RHYTHM 3 / MOTION 1.

Tema: Garden dari Hallmark, dipilih owner 27 Desember 2026, dengan hijau `#1F6B45` tetap sebagai warna utama. Token ada di `src/styles.css`.

- **Karakter:** hangat, teratur, sedikit iseng.
- **Dunia:** kebun yang dicatat tiap hari: kertas oat, hijau daun, angka gaya lama.
- **Momen:** kalender bulan di beranda dan nomor catatan berukuran besar. Foto dan gambar owner tampil utuh di halaman catatan.
- **Ciri khas:** nomor catatan sebagai angka besar Vollkorn, selalu hijau.

| Keputusan | Alasan |
|---|---|
| Kalender bulan di layar pertama | Menunjukkan ini jurnal harian tanpa perlu dijelaskan. Hari terisi membuka catatannya |
| Bulan kalender mengikuti catatan terbaru | Tidak kosong di awal bulan |
| Hijau `#1F6B45`, gelap hijau muda | Hanya untuk tombol utama, tautan, nomor, dan hari terisi |
| Kertas oat, pita hijau muda, pita hijau tua | Tiap bagian punya dasar sendiri, jadi halaman tidak terasa satu daftar panjang. Paling banyak dua pita per halaman |
| Vollkorn 600 untuk judul dan angka | Angka gaya lamanya punya bentuk khas, cukup kuat menggantikan gambar |
| Hanken Grotesk untuk antarmuka | Netral dan jelas di ukuran kecil, tidak menyaingi Vollkorn |
| Newsreader untuk isi catatan | Nyaman untuk membaca panjang di layar |
| Daftar baris, bukan kartu | Catatan dibaca berurutan seperti indeks, bukan dipilih seperti produk |
| Navigasi bawah di HP | Terjangkau jempol; kenyamanan yang diambil dari referensi owner |
| Tombol membulat penuh, kolom isian dan gambar radius 4 | Bentuk membedakan yang ditekan dari yang diisi atau dilihat |
| Terang dan gelap | Catatan sering dibaca malam; bawaan mengikuti perangkat |

Tidak dipakai: gradient, glow, bayangan, badge kapsul, label huruf besar di atas judul, foto stok, logo atau gambar resmi Pokemon.
