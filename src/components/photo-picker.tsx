'use client';
import { useEffect, useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { photoSelectionError } from '@/lib/photo-limits';
export function PhotoPicker({
  onChange,
  disabled,
}: {
  onChange: (files: File[]) => void;
  disabled: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<{ file: File; url: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => () => items.forEach((item) => URL.revokeObjectURL(item.url)), [items]);
  function choose(files: File[]) {
    const problem = photoSelectionError(files);
    setError(problem);
    onChange(files);
    setItems(problem ? [] : files.map((file) => ({ file, url: URL.createObjectURL(file) })));
  }
  return (
    <div className="photo-picker field">
      <label htmlFor="photos">
        <ImagePlus size={18} aria-hidden="true" /> Fotografie k poptávce <small>nepovinné</small>
      </label>
      <input
        ref={input}
        id="photos"
        className="sr-only"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'photos-hint photos-error' : 'photos-hint'}
        onChange={(event) => choose(Array.from(event.target.files ?? []))}
      />
      <button
        type="button"
        className="button secondary"
        disabled={disabled}
        onClick={() => input.current?.click()}
      >
        Vybrat fotografie
      </button>
      <p id="photos-hint" className="field-hint">
        Až 3 fotografie, každá do 5 MB. JPG, PNG nebo WebP. Přiložte prostor, detail opravy nebo
        inspiraci.
      </p>
      {error && (
        <p id="photos-error" className="field-error" role="alert">
          {error} Vyberte soubory znovu.
        </p>
      )}
      {items.length > 0 && (
        <ul className="photo-previews">
          {items.map((item, index) => (
            <li key={item.url}>
              {/* Lokální blob náhled se nikam neposílá a nepatří do Next image cache. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.url} alt={`Náhled fotografie ${index + 1}`} />
              <span title={item.file.name}>{item.file.name}</span>
              <button
                type="button"
                disabled={disabled}
                className="icon-button"
                aria-label={`Odebrat fotografii ${index + 1}`}
                onClick={() => {
                  choose(items.filter((_, i) => i !== index).map((v) => v.file));
                  if (input.current) input.current.value = '';
                }}
              >
                <X size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
