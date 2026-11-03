import { requireApiManager } from '@/lib/auth';
import { checkOrigin, readJson, errorResponse } from '@/lib/http';
import { createTeamMember } from '@/lib/team';
export async function POST(request: Request) {
  try {
    const actor = await requireApiManager();
    checkOrigin(request);
    const member = await createTeamMember(actor.id, await readJson(request, 6000));
    return Response.json({ member }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
