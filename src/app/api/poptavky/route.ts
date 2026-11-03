import { after } from 'next/server';
import { inquirySchema } from '@/lib/validation';
import { checkOrigin, errorResponse, HttpError } from '@/lib/http';
import { prepareDocuments } from '@/lib/documents';
import { preparePhotos, readInquiryRequest } from '@/lib/photos';
import { rateLimiter, clientKey, fingerprint } from '@/lib/rate-limit';
import { acceptInquiry, prepareAndDeliver } from '@/lib/inquiries';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  try {
    checkOrigin(request);
    if (!rateLimiter.take(`public:${clientKey(request)}`, 5, 15 * 60 * 1000))
      throw new HttpError(429, 'Příliš mnoho pokusů. Zkuste to prosím za 15 minut.');
    const { payload, files, documents } = await readInquiryRequest(request);
    const input = inquirySchema.safeParse(payload);
    if (!input.success)
      return Response.json(
        { error: 'Zkontrolujte prosím vyplněná pole.', fields: input.error.flatten().fieldErrors },
        { status: 422 },
      );
    if (input.data.website) return Response.json({ ok: true }, { status: 201 });
    if (!rateLimiter.take(`email:${fingerprint(input.data.email)}`, 3, 15 * 60 * 1000))
      throw new HttpError(429, 'Příliš mnoho poptávek. Zkuste to prosím za 15 minut.');
    const photos = await preparePhotos(files);
    const preparedDocuments = await prepareDocuments(documents);
    const id = await acceptInquiry(input.data, photos, preparedDocuments);
    // Next after dokončí práci po odpovědi; outbox zůstává v DB i při pádu procesu.
    if (id) after(() => prepareAndDeliver(id));
    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
