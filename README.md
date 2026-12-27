# Jurnal Pribadi: website

TanStack Start (React 19, SSR), Tailwind 4. Arah desain ada di `DESIGN.md`.

```bash
pnpm install
pnpm dev        # http://localhost:5173, butuh API di http://127.0.0.1:4000
```

Nama website, deskripsi, dan isi halaman Tentang ada di `src/lib/site.ts`.

## Pemeriksaan

`pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`.

`pnpm test:e2e` mengklik website yang sedang berjalan memakai Chrome. Pakai database khusus uji, karena tesnya membuat dan menghapus catatan. Isi `E2E_EMAIL`, `E2E_PASSWORD`, dan `E2E_TOTP_SECRET` lewat environment. Tes publik mencari catatan contoh berjudul `Contoh: latihan garis lengkung` dan `Contoh: deadlift ringan`.
