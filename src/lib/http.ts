import { getConfig } from './config';
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function checkOrigin(request: Request) {
  if (request.headers.get('origin') !== new URL(getConfig().APP_URL).origin)
    throw new HttpError(403, 'Požadavek nemá povolený původ. Obnovte stránku.');
}
export async function readJson(request: Request, maxBytes = 24000) {
  if (!request.headers.get('content-type')?.startsWith('application/json'))
    throw new HttpError(415, 'Požadavek musí obsahovat JSON.');
  const body = await readBody(request, maxBytes);
  try {
    return JSON.parse(body.toString('utf8'));
  } catch {
    throw new HttpError(400, 'Neplatný formát požadavku.');
  }
}
export async function readBody(request: Request, maxBytes: number) {
  if (Number(request.headers.get('content-length') ?? 0) > maxBytes)
    throw new HttpError(413, 'Požadavek je příliš velký.');
  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, 'Chybí data požadavku.');
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new HttpError(413, 'Požadavek je příliš velký.');
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}
export function errorResponse(error: unknown) {
  if (error instanceof HttpError)
    return Response.json({ error: error.message }, { status: error.status });
  const diagnostic = error as { name?: string; code?: string } | null;
  console.error(
    JSON.stringify({ event: 'request_failed', type: diagnostic?.name, code: diagnostic?.code }),
  );
  return Response.json(
    { error: 'Požadavek se nepodařilo zpracovat. Zkuste to prosím znovu.' },
    { status: 500 },
  );
}
