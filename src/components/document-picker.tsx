'use client';
import { useRef, useState } from 'react';
import { FileText, X } from 'lucide-react';
import { documentSelectionError } from '@/lib/document-limits';
import './document-picker.css';
export function DocumentPicker({
  onChange,
  disabled,
}: {
  onChange: (files: File[]) => void;
  disabled: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  function choose(selected: File[]) {
    setError(documentSelectionError(selected));
    setFiles(selected);
    onChange(selected);
  }
  return (
    <div className="document-picker field">
      <label htmlFor="documents">
        <FileText size={18} aria-hidden="true" /> Technické podklady PDF <small>nepovinné</small>
      </label>
      <input
        ref={input}
        id="documents"
        type="file"
        className="sr-only"
        accept="application/pdf,.pdf"
        multiple
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby="documents-hint documents-error"
        onChange={(e) => choose(Array.from(e.target.files ?? []))}
      />
      <button
        type="button"
        className="button secondary"
        disabled={disabled}
        onClick={() => input.current?.click()}
      >
        Vybrat PDF dokumenty
      </button>
      <p id="documents-hint" className="field-hint">
        Až 3 PDF, každé do 5 MB a 100 stran. Pouze běžné dokumenty bez hesla, formulářů, odkazů,
        vložených souborů a interaktivních prvků.
      </p>
      <p id="documents-error" className="field-error" role={error ? 'alert' : undefined}>
        {error}
      </p>
      {files.length > 0 && (
        <ul className="document-selection">
          {files.map((file, i) => (
            <li key={`${file.name}-${i}`}>
              <FileText size={18} aria-hidden="true" />
              <span>
                {file.name} <small>({Math.ceil(file.size / 1024)} kB)</small>
              </span>
              <button
                type="button"
                className="icon-button"
                disabled={disabled}
                aria-label={`Odebrat PDF ${i + 1}`}
                onClick={() => {
                  choose(files.filter((_, index) => index !== i));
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
