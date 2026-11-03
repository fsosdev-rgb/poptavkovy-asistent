// Sdílené ne-citlivé limity pro formulář i server.
export const MAX_PHOTOS = 3;
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export function photoSelectionError(files: { size: number; type: string }[]) {
  if (files.length > MAX_PHOTOS) return 'Přiložte nejvýše 3 fotografie.';
  if (files.some((file) => file.size === 0 || file.size > MAX_PHOTO_BYTES))
    return 'Každá fotografie musí mít nejvýše 5 MB a nesmí být prázdná.';
  if (files.some((file) => !PHOTO_TYPES.includes(file.type as (typeof PHOTO_TYPES)[number])))
    return 'Použijte fotografie ve formátu JPG, PNG nebo WebP.';
  return null;
}
