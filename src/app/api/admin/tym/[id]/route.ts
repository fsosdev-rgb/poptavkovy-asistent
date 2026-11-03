import { z } from 'zod';
import { requireApiManager } from '@/lib/auth';
import { checkOrigin, readJson, errorResponse, HttpError } from '@/lib/http';
import { updateTeamMember } from '@/lib/team';
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const actor = await requireApiManager();
    checkOrigin(request);
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success) throw new HttpError(404, 'Člen týmu nebyl nalezen.');
    const member = await updateTeamMember(actor.id, id, await readJson(request, 6000));
    return Response.json({ member });
  } catch (error) {
    return errorResponse(error);
  }
}
