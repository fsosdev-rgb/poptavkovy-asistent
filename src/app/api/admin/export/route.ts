import { db } from '@/lib/db';
import { requireApiAdmin } from '@/lib/auth';
import { errorResponse } from '@/lib/http';
import { inquiryWhere } from '@/lib/query';
import { inquiriesCsv } from '@/lib/csv';
export async function GET(request: Request) {
  try {
    await requireApiAdmin();
    const params = new URL(request.url).searchParams;
    const rows = await db.inquiry.findMany({
      where: inquiryWhere({
        q: params.get('q') ?? '',
        status: params.get('status') ?? '',
        reminders: params.get('reminders') === '1',
      }),
      orderBy: { createdAt: 'desc' },
    });
    return new Response(inquiriesCsv(rows), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="poptavky.csv"',
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
