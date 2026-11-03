export const MAX_DOCUMENTS = 3;
export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;
export function documentSelectionError(files: { size: number; type: string; name: string }[]) {
  if (files.length > MAX_DOCUMENTS) return 'Přiložte nejvýše 3 PDF dokumenty.';
  if (files.some((f) => f.size === 0 || f.size > MAX_DOCUMENT_BYTES))
    return 'Každé PDF musí být neprázdné a mít nejvýše 5 MB.';
  if (files.some((f) => f.type !== 'application/pdf' || !/\.pdf$/i.test(f.name)))
    return 'Technické podklady musí být ve formátu PDF.';
  return null;
}
