import Link from 'next/link';
import { waitingLabels } from '@/lib/workflow';
import './workflow.css';
import { ChevronRight } from 'lucide-react';
import type { Inquiry } from '@/generated/prisma/client';
import { EmptyState, formatDate, StatusBadge } from './ui';
import { pragueToday } from '@/lib/planning';
import { ReminderBadge } from './reminder-badge';
export function InquiryTable({
  rows,
  filtered = false,
}: {
  rows: (Inquiry & { assignedTo?: { name: string; email: string; active: boolean } | null })[];
  filtered?: boolean;
}) {
  const today = pragueToday();
  if (!rows.length)
    return (
      <EmptyState
        {...(filtered
          ? { title: 'Nic jsme nenašli', text: 'Zkuste jiné hledání nebo zrušte vybrané filtry.' }
          : {})}
      />
    );
  return (
    <div className="table-scroll">
      <table className="inquiry-table">
        <thead>
          <tr>
            <th>Zákazník</th>
            <th>Zakázka</th>
            <th>Stav</th>
            <th>Vyřizuje</th>
            <th>Přijato</th>
            <th>
              <span className="sr-only">Detail</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id}>
              <td>
                <Link className="customer" href={`/admin/poptavky/${row.id}`}>
                  <span className={`customer-avatar tone-${index % 4}`}>
                    {row.name
                      .split(' ')
                      .map((v) => v[0])
                      .slice(0, 2)
                      .join('')}
                  </span>
                  <span>
                    <strong>{row.name}</strong>
                    <small>{row.companyName || row.email}</small>
                  </span>
                </Link>
              </td>
              <td>
                <Link className="job-cell" href={`/admin/poptavky/${row.id}`}>
                  <strong>{row.title || row.jobType}</strong>
                  <small>{row.description}</small>
                  {row.nextStepDate && row.status !== 'DONE' && (
                    <ReminderBadge date={row.nextStepDate} today={today} />
                  )}
                </Link>
              </td>
              <td>
                <StatusBadge status={row.status} />
                {row.status !== 'DONE' && row.waitingFor !== 'NONE' && (
                  <span className="waiting-tag">{waitingLabels[row.waitingFor]}</span>
                )}
              </td>
              <td className="assignment-cell">
                {row.assignedTo ? (
                  <>
                    {row.assignedTo.name || row.assignedTo.email}
                    {!row.assignedTo.active && <small>Neaktivní účet</small>}
                  </>
                ) : (
                  'Nepřiřazeno'
                )}
              </td>
              <td className="date-cell">{formatDate(row.createdAt)}</td>
              <td>
                <Link
                  className="row-arrow"
                  href={`/admin/poptavky/${row.id}`}
                  aria-label={`Detail poptávky od ${row.name}`}
                >
                  <ChevronRight size={18} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
