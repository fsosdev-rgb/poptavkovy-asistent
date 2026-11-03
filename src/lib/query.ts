import type { Prisma } from '@/generated/prisma/client';
import { statuses } from './validation';
export function inquiryWhere(params: {
  q?: string;
  status?: string;
  reminders?: boolean;
}): Prisma.InquiryWhereInput {
  const q = (params.q ?? '').trim().slice(0, 100);
  return {
    ...(params.reminders
      ? { status: { not: 'DONE' as const }, nextStepDate: { not: null } }
      : statuses.includes(params.status as (typeof statuses)[number])
        ? { status: params.status as (typeof statuses)[number] }
        : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q } },
            { email: { contains: q } },
            { description: { contains: q } },
            { jobType: { contains: q } },
          ],
        }
      : {}),
  };
}
export function pageNumber(value?: string) {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? Math.min(n, 100000) : 1;
}

export function queryValue(value?: string | string[]) {
  return Array.isArray(value) ? (value[0] ?? '') : (value ?? '');
}
