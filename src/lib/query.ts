import type { Prisma } from '@/generated/prisma/client';
import { z } from 'zod';
import { statuses } from './validation';
export function inquiryWhere(params: {
  q?: string;
  status?: string;
  reminders?: boolean;
  open?: boolean;
  assigned?: string;
  adminId?: string;
  waiting?: string;
}): Prisma.InquiryWhereInput {
  const q = (params.q ?? '').trim().slice(0, 100);
  return {
    ...(params.open ||
    params.reminders ||
    params.waiting === 'TEAM' ||
    params.waiting === 'CUSTOMER'
      ? {
          status: { not: 'DONE' as const },
          ...(params.reminders ? { nextStepDate: { not: null } } : {}),
        }
      : statuses.includes(params.status as (typeof statuses)[number])
        ? { status: params.status as (typeof statuses)[number] }
        : {}),
    ...(params.waiting === 'TEAM' || params.waiting === 'CUSTOMER'
      ? { waitingFor: params.waiting }
      : {}),
    ...(params.assigned === 'unassigned'
      ? { assignedToId: null }
      : params.assigned === 'me' && params.adminId
        ? { assignedToId: params.adminId }
        : z.uuid().safeParse(params.assigned).success
          ? { assignedToId: params.assigned }
          : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q } },
            { companyName: { contains: q } },
            { email: { contains: q } },
            { description: { contains: q } },
            { title: { contains: q } },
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
