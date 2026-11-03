import { z } from 'zod';
import { requireApiAdmin } from '@/lib/auth';
import { checkOrigin, readJson, errorResponse, HttpError } from '@/lib/http';
import { workflowSchema } from '@/lib/workflow';
import { changeInquiry } from '@/lib/inquiry-changes';
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireApiAdmin();
    checkOrigin(request);
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success) throw new HttpError(404, 'Poptávka nebyla nalezena.');
    const parsed = workflowSchema
      .safeExtend({ expectedUpdatedAt: z.iso.datetime().optional() })
      .safeParse(await readJson(request, 2000));
    if (!parsed.success) throw new HttpError(422, 'Zkontrolujte přiřazení a důvod čekání.');
    const { expectedUpdatedAt, ...values } = parsed.data;
    await changeInquiry(id, admin.id, { kind: 'workflow', values }, expectedUpdatedAt);
    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
