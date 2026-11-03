import { formatDay, reminderLabel } from '@/lib/planning';
export function ReminderBadge({ date, today }: { date: string; today: string }) {
  const state = date < today ? 'overdue' : date === today ? 'today' : 'upcoming';
  return (
    <span className={`reminder-badge ${state}`}>
      {reminderLabel(date, today)} · {formatDay(date)}
    </span>
  );
}
