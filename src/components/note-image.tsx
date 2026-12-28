import { type BoardNote, mediaSrcSet, mediaUrl } from '~/lib/api';

/**
 * GIF punya dua gambar: yang bergerak dan frame pertamanya. CSS menampilkan salah satu saja, mengikuti tombol jeda
 * dan setelan kurangi gerakan. Yang disembunyikan tidak diunduh, karena lazy.
 */
export function NoteImage({ image, sizes, className }: { image: NonNullable<BoardNote['image']>; sizes?: string; className: string }) {
  const { id, alt, width, height, animated } = image;
  const shared = { alt, width, height, loading: 'lazy' } as const;
  if (!animated) return <img src={mediaUrl(id)} srcSet={sizes && mediaSrcSet(image)} sizes={sizes} {...shared} className={className} />;
  return (
    <>
      <img src={mediaUrl(id)} {...shared} className={`gif-moving ${className}`} />
      <img src={`${mediaUrl(id)}?diam=1`} {...shared} className={`gif-still ${className}`} />
    </>
  );
}
