import { z } from 'zod';
import { db } from '@/lib/db';
import { requireApiAdmin } from '@/lib/auth';
import { errorResponse, HttpError } from '@/lib/http';
export const runtime = 'nodejs';
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requireApiAdmin();
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success) throw new HttpError(404, 'Fotografie nebyla nalezena.');
    const photo = await db.inquiryPhoto.findUnique({ where: { id } });
    if (!photo) throw new HttpError(404, 'Fotografie nebyla nalezena.');
    return new Response(new Uint8Array(photo.data), {
      headers: {
        'Content-Type': 'image/jpeg',
        'Content-Length': String(photo.data.byteLength),
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
        'Content-Disposition': 'inline; filename="fotografie.jpg"',
        'Content-Security-Policy': "default-src 'none'; sandbox",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
