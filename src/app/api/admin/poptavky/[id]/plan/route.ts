import { z } from 'zod';
import { db } from '@/lib/db';
import { requireApiAdmin } from '@/lib/auth';
import { checkOrigin, readJson, errorResponse, HttpError } from '@/lib/http';
import { planningSchema } from '@/lib/planning';
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requireApiAdmin();
    checkOrigin(request);
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success) throw new HttpError(404, 'Poptávka nebyla nalezena.');
    const parsed = planningSchema.safeParse(await readJson(request, 50000));
    if (!parsed.success)
      return Response.json({ error: parsed.error.issues[0].message }, { status: 422 });
    const result = await db.inquiry.updateMany({
      where: { id },
      data: { ...parsed.data, nextStepDate: parsed.data.nextStepDate || null },
    });
    if (!result.count) throw new HttpError(404, 'Poptávka nebyla nalezena.');
    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
