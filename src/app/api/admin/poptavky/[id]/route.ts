import { z } from 'zod';
import { db } from '@/lib/db';
import { requireApiAdmin } from '@/lib/auth';
import { checkOrigin, readJson, errorResponse, HttpError } from '@/lib/http';
import { statusSchema } from '@/lib/validation';
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requireApiAdmin();
    checkOrigin(request);
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success) throw new HttpError(404, 'Poptávka nebyla nalezena.');
    const data = statusSchema.safeParse(await readJson(request, 1000));
    if (!data.success) throw new HttpError(422, 'Neplatný stav poptávky.');
    const result = await db.inquiry.updateMany({
      where: { id },
      data: { status: data.data.status },
    });
    if (!result.count) throw new HttpError(404, 'Poptávka nebyla nalezena.');
    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
