import { z } from 'zod';
import { db } from '@/lib/db';
import { requireApiAdmin } from '@/lib/auth';
import { errorResponse, HttpError } from '@/lib/http';
export const runtime = 'nodejs';
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requireApiAdmin();
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success) throw new HttpError(404, 'Dokument nebyl nalezen.');
    const document = await db.inquiryDocument.findUnique({ where: { id } });
    if (!document) throw new HttpError(404, 'Dokument nebyl nalezen.');
    const filename = encodeURIComponent(document.name).replace(
      /['()*]/g,
      (c) => `%${c.charCodeAt(0).toString(16)}`,
    );
    return new Response(new Uint8Array(document.data), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Length': String(document.data.byteLength),
        'Content-Disposition': `attachment; filename="podklad.pdf"; filename*=UTF-8''${filename}`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'; sandbox",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
