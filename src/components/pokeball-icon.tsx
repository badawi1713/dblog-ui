import type { IconProps } from '@phosphor-icons/react';

/** Phosphor tidak punya bola ini, jadi digambar sendiri di kanvas 256 yang sama. Satu warna, mengikuti ikon kategori lain. */
export function PokeballIcon({ size, className, 'aria-hidden': hidden }: IconProps) {
  return (
    <svg viewBox="0 0 256 256" width={size} height={size} fill="currentColor" className={className} aria-hidden={hidden}>
      <path d="M24.7 116a104 104 0 0 1 206.6 0h-61a44 44 0 0 0-84.6 0Z" />
      <path d="M24.7 140a104 104 0 0 0 206.6 0h-61a44 44 0 0 1-84.6 0Z" />
      <circle cx="128" cy="128" r="25" />
    </svg>
  );
}
