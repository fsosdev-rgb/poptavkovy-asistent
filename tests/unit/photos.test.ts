import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { preparePhotos, readInquiryRequest } from '@/lib/photos';
import { MAX_PHOTO_BYTES } from '@/lib/photo-limits';
const jpeg = () =>
  sharp({ create: { width: 50, height: 30, channels: 3, background: '#b84d29' } })
    .jpeg()
    .toBuffer();
const file = (data: Buffer, type = 'image/jpeg') =>
  new File([new Uint8Array(data)], '../original.jpg', { type });
describe('Soukromé fotografie', () => {
  it('ověří skutečný obsah, převádí do JPEG, zmenšuje a odstraňuje EXIF', async () => {
    const input = await sharp({
      create: { width: 3000, height: 1000, channels: 3, background: '#b84d29' },
    })
      .withExif({ IFD0: { Artist: 'Private fixture' } })
      .jpeg()
      .toBuffer();
    expect((await sharp(input).metadata()).exif).toBeDefined();
    const [photo] = await preparePhotos([file(input)]);
    const result = await sharp(photo.data).metadata();
    expect(result.format).toBe('jpeg');
    expect(result.width).toBe(2048);
    expect(result.exif).toBeUndefined();
    expect(photo).not.toHaveProperty('name');
  });
  it('přijme PNG a WebP', async () => {
    const picture = sharp(await jpeg());
    const results = await preparePhotos([
      file(await picture.png().toBuffer(), 'image/png'),
      file(await picture.webp().toBuffer(), 'image/webp'),
    ]);
    expect(results.map((p) => p.position)).toEqual([0, 1]);
    for (const photo of results) expect((await sharp(photo.data).metadata()).format).toBe('jpeg');
  });
  it('odmítá SVG vydávané za JPG i poškozený obrázek', async () => {
    for (const input of [
      '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>',
      'not an image',
    ])
      await expect(preparePhotos([file(Buffer.from(input))])).rejects.toMatchObject({
        status: 422,
      });
  });
  it('odmítá čtyři fotografie, prázdný soubor, příliš velký soubor a nepodporovaný MIME', async () => {
    const sample = file(await jpeg());
    for (const files of [
      [sample, sample, sample, sample],
      [file(Buffer.alloc(0))],
      [file(Buffer.alloc(MAX_PHOTO_BYTES + 1))],
      [file(await jpeg(), 'text/html')],
    ])
      await expect(preparePhotos(files)).rejects.toMatchObject({ status: 422 });
  });
  it('odmítá obrázek přes limit pixelů', async () => {
    const input = await sharp({
      create: { width: 6000, height: 5000, channels: 3, background: '#fff' },
    })
      .png()
      .toBuffer();
    await expect(preparePhotos([file(input, 'image/png')])).rejects.toMatchObject({ status: 422 });
  });
  it('zpracuje omezený multipart a zachová JSON kompatibilitu', async () => {
    const form = new FormData();
    form.set('payload', JSON.stringify({ name: 'Test' }));
    form.append('photos', file(await jpeg()));
    const result = await readInquiryRequest(
      new Request('http://localhost', { method: 'POST', body: form }),
    );
    expect(result.payload).toEqual({ name: 'Test' });
    expect(result.files).toHaveLength(1);
    const json = await readInquiryRequest(
      new Request('http://localhost', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      }),
    );
    expect(json.files).toEqual([]);
  });
  it('odmítá nadlimitní stream bez hlavičky Content-Length', async () => {
    let cancelled = false;
    const stream = new ReadableStream({
      pull(controller) {
        controller.enqueue(new Uint8Array(1024 * 1024));
      },
      cancel() {
        cancelled = true;
      },
    });
    const request = new Request('http://localhost', {
      method: 'POST',
      headers: { 'Content-Type': 'multipart/form-data; boundary=test' },
      body: stream,
      duplex: 'half',
    } as RequestInit);
    await expect(readInquiryRequest(request)).rejects.toMatchObject({ status: 413 });
    expect(cancelled).toBe(true);
  });
  it('odmítá chybějící či duplicitní payload a text místo přílohy', async () => {
    const forms = [new FormData(), new FormData(), new FormData()];
    forms[1].append('payload', '{}');
    forms[1].append('payload', '{}');
    forms[2].set('payload', '{}');
    forms[2].set('photos', 'fake');
    for (const form of forms)
      await expect(
        readInquiryRequest(new Request('http://localhost', { method: 'POST', body: form })),
      ).rejects.toThrow();
  });
});
