# Jurnal Pribadi: website

TanStack Start (React 19, SSR), Tailwind 4. Arah desain ada di `DESIGN.md`.

```bash
pnpm install
pnpm dev        # http://localhost:5173, butuh API di http://127.0.0.1:4000
```

Nama, foto, perkenalan, proyek, pengalaman, dan kategori diisi lewat `/admin`. Pilihan ikon dan warna kategori ada di `src/lib/category-look.ts`, dan harus sama dengan daftar di backend. Nama website dan deskripsinya ada di `src/lib/site.ts`.

## Editor

Editor visual memakai Tiptap, tetapi yang disimpan tetap Markdown. Aturan format yang diterima ada di `src/lib/editor-extensions.ts`. Tulisan yang tidak bisa dijaga utuh oleh editor visual, misalnya daftar centang atau HTML, dibuka sebagai Markdown.

## Keamanan isi

- `src/lib/markdown.ts` mematikan HTML mentah dan hanya menerima tautan `http`, `https`, `mailto`, serta alamat di website sendiri. Gambar hanya boleh dari `/api/v1/media`.
- `src/start.ts` memberi nonce baru ke setiap halaman. Script tanpa nonce ditolak browser, dan halaman tidak bisa dimuat di iframe. Mode dev lebih longgar karena kebutuhan Vite, jadi periksa header di hasil build.

## Pemeriksaan

`pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`.

`pnpm test:e2e` mengklik website yang sedang berjalan memakai Chrome. Pakai database khusus uji, karena tesnya membuat dan menghapus catatan. Isi `E2E_EMAIL`, `E2E_PASSWORD`, dan `E2E_TOTP_SECRET` lewat environment. Tes publik mencari catatan contoh berjudul `Contoh: latihan garis lengkung` dan `Contoh: deadlift ringan`. Jalankan terhadap hasil build dengan `PRODUCTION_BUILD=1` supaya header keamanan ikut diuji.
