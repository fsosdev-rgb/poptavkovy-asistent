import 'server-only';
import sharp from 'sharp';
import { HttpError, readBody, readJson } from './http';
import { MAX_DOCUMENTS, MAX_DOCUMENT_BYTES, documentSelectionError } from './document-limits';
import { MAX_PHOTOS, MAX_PHOTO_BYTES, photoSelectionError } from './photo-limits';

export type PreparedPhoto = {
  data: Uint8Array<ArrayBuffer>;
  width: number;
  height: number;
  position: number;
};

export async function readInquiryRequest(
  request: Request,
): Promise<{ payload: unknown; files: File[]; documents: File[] }> {
  const contentType = request.headers.get('content-type') ?? '';
  if (contentType.startsWith('application/json'))
    return { payload: await readJson(request), files: [], documents: [] };
  if (!contentType.startsWith('multipart/form-data;'))
    throw new HttpError(415, 'Nepodporovaný formát požadavku.');
  // Limit platí i bez Content-Length, ještě před parsováním multipart dat.
  const bytes = await readBody(
    request,
    MAX_PHOTOS * MAX_PHOTO_BYTES + MAX_DOCUMENTS * MAX_DOCUMENT_BYTES + 64 * 1024,
  );
  try {
    const form = await new Response(bytes, { headers: { 'Content-Type': contentType } }).formData();
    const payload = form.get('payload');
    if (
      typeof payload !== 'string' ||
      Buffer.byteLength(payload) > 24000 ||
      form.getAll('payload').length !== 1
    )
      throw new HttpError(400, 'Neplatná data poptávky.');
    const files = form.getAll('photos');
    if (files.some((file) => typeof file === 'string'))
      throw new HttpError(422, 'Neplatná příloha.');
    const error = photoSelectionError(files as File[]);
    if (error) throw new HttpError(422, error);
    const documents = form.getAll('documents');
    if (documents.some((file) => typeof file === 'string'))
      throw new HttpError(422, 'Neplatný PDF dokument.');
    const documentError = documentSelectionError(documents as File[]);
    if (documentError) throw new HttpError(422, documentError);
    return { payload: JSON.parse(payload), files: files as File[], documents: documents as File[] };
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, 'Přílohy se nepodařilo načíst. Vyberte je prosím znovu.');
  }
}

export async function preparePhotos(files: File[]): Promise<PreparedPhoto[]> {
  const selectionError = photoSelectionError(files);
  if (selectionError) throw new HttpError(422, selectionError);
  const photos: PreparedPhoto[] = [];
  // Zpracováváme postupně kvůli paměti. Nepřebíráme název souboru ani jeho HTML/SVG obsah.
  for (const file of files) {
    try {
      const bytes = Buffer.from(await file.arrayBuffer());
      const picture = sharp(bytes, { limitInputPixels: 25_000_000, failOn: 'warning' }).timeout({
        seconds: 5,
      });
      const metadata = await picture.metadata();
      if (!['jpeg', 'png', 'webp'].includes(metadata.format ?? '') || (metadata.pages ?? 1) !== 1)
        throw new Error('Unsupported image');
      const { data, info } = await picture
        .rotate()
        .resize({ width: 2048, height: 2048, fit: 'inside', withoutEnlargement: true })
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: 82 })
        .toBuffer({ resolveWithObject: true });
      // Re-encoding bez keepMetadata odstraní EXIF včetně GPS; ukládáme jen nový JPEG.
      if (data.length > MAX_PHOTO_BYTES) throw new Error('Output too large');
      photos.push({
        data: new Uint8Array(data),
        width: info.width,
        height: info.height,
        position: photos.length,
      });
    } catch {
      throw new HttpError(
        422,
        'Fotografii nelze zpracovat. Použijte nepoškozený JPG, PNG nebo WebP do 25 megapixelů, bez animace.',
      );
    }
  }
  return photos;
}
