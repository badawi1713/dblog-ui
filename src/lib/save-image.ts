export async function loadImage(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

/** Di HP dibuka menu Bagikan, supaya bisa langsung masuk galeri atau story. Selain itu diunduh. */
export async function saveImage(blob: Blob, name: string): Promise<'dibagikan' | 'diunduh' | 'batal'> {
  const file = new File([blob], name, { type: 'image/png' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'dibagikan';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'batal';
      // Menu Bagikan ditolak browser, jadi gambarnya diunduh saja.
    }
  }
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement('a'), { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return 'diunduh';
}
