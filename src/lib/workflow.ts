import { z } from 'zod';
export const waitingValues = ['NONE', 'TEAM', 'CUSTOMER'] as const;
export const waitingLabels = {
  NONE: 'Bez čekání',
  TEAM: 'Čeká na nás',
  CUSTOMER: 'Čeká na zákazníka',
};
export const workflowSchema = z
  .object({
    assignedToId: z.union([z.uuid('Vyberte platného kolegu.'), z.literal('')]),
    waitingFor: z.enum(waitingValues, { error: 'Vyberte platný důvod čekání.' }),
  })
  .strict();
