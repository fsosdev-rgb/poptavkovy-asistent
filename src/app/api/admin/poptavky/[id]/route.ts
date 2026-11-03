import { z } from 'zod';
import { changeInquiry } from '@/lib/inquiry-changes';
import { requireApiAdmin } from '@/lib/auth';
import { checkOrigin, readJson, errorResponse, HttpError } from '@/lib/http';
import { statusSchema } from '@/lib/validation';
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireApiAdmin();
    checkOrigin(request);
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success) throw new HttpError(404, 'Poptávka nebyla nalezena.');
    const data = statusSchema
      .safeExtend({ expectedUpdatedAt: z.iso.datetime().optional() })
      .safeParse(await readJson(request, 1000));
    if (!data.success) throw new HttpError(422, 'Neplatný stav poptávky.');
    await changeInquiry(
      id,
      admin.id,
      { kind: 'status', status: data.data.status },
      data.data.expectedUpdatedAt,
    );
    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
