import { destroySession, requireApiAdmin } from '@/lib/auth';
import { checkOrigin, errorResponse } from '@/lib/http';
export async function POST(request: Request) {
  try {
    checkOrigin(request);
    await requireApiAdmin();
    await destroySession();
    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
