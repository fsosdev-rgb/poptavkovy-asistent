import { z } from 'zod';
import { changeInquiry } from '@/lib/inquiry-changes';
import { requireApiAdmin } from '@/lib/auth';
import { checkOrigin, readJson, errorResponse, HttpError } from '@/lib/http';
import { planningSchema } from '@/lib/planning';
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireApiAdmin();
    checkOrigin(request);
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success) throw new HttpError(404, 'Poptávka nebyla nalezena.');
    const parsed = planningSchema
      .safeExtend({ expectedUpdatedAt: z.iso.datetime().optional() })
      .safeParse(await readJson(request, 50000));
    if (!parsed.success)
      return Response.json({ error: parsed.error.issues[0].message }, { status: 422 });
    const { expectedUpdatedAt, ...values } = parsed.data;
    await changeInquiry(id, admin.id, { kind: 'plan', values }, expectedUpdatedAt);
    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
