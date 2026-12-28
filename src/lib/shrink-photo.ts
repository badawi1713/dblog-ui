// Server menyimpan selebar 1600px. Dikirim lebih lebar, supaya pengecilan akhirnya dikerjakan server dengan hasil yang lebih tajam.
const SENT_WIDTH = 2400;
const SMALL_ENOUGH = 1.5 * 1024 * 1024;

/** Foto kamera bisa 17 MB. Dikecilkan di browser dulu, supaya cepat terkirim dan tidak ditolak batas 10 MB. */
export async function shrinkPhoto(file: File, width = SENT_WIDTH): Promise<File> {
  // Canvas hanya mengambil satu frame, jadi GIF dikirim utuh dan dikecilkan di server.
  if (file.size <= SMALL_ENOUGH || file.type === 'image/gif') return file;
  // Browser yang tidak bisa membacanya mengirim berkas asli, dan server yang memutuskan.
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  try {
    const scale = Math.min(1, width / bitmap.width);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext('2d')!;
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    // JPEG tidak mengenal transparansi, jadi gambar PNG dan WebP tetap WebP.
    const type = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
    const blob = await new Promise<Blob | null>((done) => { canvas.toBlob(done, type, 0.93); });
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name, { type: blob.type });
  } finally {
    bitmap.close();
  }
}

const sizeFormat = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 });
export const formatBytes = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${sizeFormat.format(bytes / 1024 / 1024)} MB`);
