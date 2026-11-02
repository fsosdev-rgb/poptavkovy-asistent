import { statusLabels } from './validation';
export function csvCell(value: string) {
  // Excel interpretuje i hodnoty v uvozovkách jako vzorce; apostrof je zneškodní.
  const safe = /^[\s\uFEFF]*[=+@-]/.test(value) || /^[\t\r\n]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}
export function inquiriesCsv(
  rows: {
    id: string;
    createdAt: Date;
    name: string;
    email: string;
    phone: string | null;
    jobType: string;
    description: string;
    status: keyof typeof statusLabels;
  }[],
) {
  const lines = [
    ['ID', 'Přijato', 'Jméno', 'E-mail', 'Telefon', 'Typ zakázky', 'Popis', 'Stav'],
    ...rows.map((r) => [
      r.id,
      r.createdAt.toISOString(),
      r.name,
      r.email,
      r.phone ?? '',
      r.jobType,
      r.description,
      statusLabels[r.status],
    ]),
  ];
  return '\uFEFF' + lines.map((row) => row.map(csvCell).join(';')).join('\r\n') + '\r\n';
}
