import { describe, expect, it } from 'vitest';
import { PDFDocument, PDFName } from 'pdf-lib';
import { prepareDocuments } from '@/lib/documents';
import { readInquiryRequest } from '@/lib/photos';
import { MAX_DOCUMENT_BYTES } from '@/lib/document-limits';
import { inquirySchema } from '@/lib/validation';
const pdf = async () => {
  const doc = await PDFDocument.create();
  doc.addPage();
  return doc;
};
const file = (data: Uint8Array, name = '../výkres.pdf', type = 'application/pdf') =>
  new File([new Uint8Array(data)], name, { type });
const input = {
  name: 'Jan Novák',
  email: 'jan@example.test',
  jobType: 'Kovovýroba',
  description: 'Laserové řezání dvaceti ocelových dílů',
  privacy: true,
  submissionKey: '15e47f59-1088-4710-88ba-c1ae28a448c7',
};
describe('Firemní údaje', () => {
  it('starší formuláře přijme a firemní údaje normalizuje', () => {
    expect(inquirySchema.parse(input)).toMatchObject({ companyName: '', requestedDate: '' });
    expect(
      inquirySchema.parse({
        ...input,
        companyName: ' Dílna Test ',
        quantity: '20',
        requestedDate: '2027-02-28',
      }),
    ).toMatchObject({ companyName: 'Dílna Test', quantity: 20, requestedDate: '2027-02-28' });
    expect(inquirySchema.parse({ ...input, quantity: '' }).quantity).toBeUndefined();
  });
  it.each([
    { quantity: 0 },
    { quantity: 1.5 },
    { quantity: 1000001 },
    { quantity: 'abc' },
    { quantity: true },
    { requestedDate: '2027-02-30' },
    { requestedDate: '2200-01-01' },
    { companyName: 'x'.repeat(161) },
    { companyName: 'test\nBcc:evil' },
  ])('odmítá neplatné firemní údaje %j', (fields) => {
    expect(inquirySchema.safeParse({ ...input, ...fields }).success).toBe(false);
  });
});
describe('Chráněné PDF dokumenty', () => {
  it('ověří PDF, odstraní metadata, přepíše dokument a normalizuje název', async () => {
    const doc = await pdf();
    doc.setAuthor('Private original author');
    const [prepared] = await prepareDocuments([file(await doc.save())]);
    const result = await PDFDocument.load(prepared.data);
    expect(result.getPageCount()).toBe(1);
    expect(result.getAuthor()).toBeUndefined();
    expect(prepared.name).toBe('výkres.pdf');
    expect(prepared.size).toBe(prepared.data.byteLength);
  });
  it('odmítá skripty i uvnitř komprimovaných objektů', async () => {
    const doc = await pdf();
    doc.addJavaScript('hello', 'app.alert("unsafe")');
    await expect(
      prepareDocuments([file(await doc.save({ useObjectStreams: true }))]),
    ).rejects.toMatchObject({ status: 422 });
  });
  it('odmítá akce s escapovanými PDF názvy', async () => {
    const doc = await pdf();
    doc.catalog.set(PDFName.of('OpenAction'), doc.context.obj({ S: 'JavaScript', JS: 'unsafe' }));
    const bytes = Buffer.from(await doc.save({ useObjectStreams: false }))
      .toString('latin1')
      .replace('/OpenAction', '/Open#41ction');
    await expect(
      prepareDocuments([file(new Uint8Array(Buffer.from(bytes, 'latin1')))]),
    ).rejects.toMatchObject({ status: 422 });
  });
  it('odmítá formuláře a vložené soubory', async () => {
    const form = await pdf();
    form.getForm().createTextField('hidden');
    const attached = await pdf();
    await attached.attach(new Uint8Array([1, 2, 3]), 'payload.bin');
    for (const doc of [form, attached])
      await expect(prepareDocuments([file(await doc.save())])).rejects.toMatchObject({
        status: 422,
      });
  });
  it('odmítá šifrovaný dokument, poškozený obsah a falešnou příponu', async () => {
    const doc = await pdf();
    const bytes = await doc.save({ useObjectStreams: false });
    const encrypted = Buffer.from(bytes)
      .toString('latin1')
      .replace('/Root ', '/Encrypt << /Filter /Standard /V 1 /R 2 /O (x) /U (x) /P -4 >> /Root ');
    for (const candidate of [
      file(new Uint8Array(Buffer.from(encrypted, 'latin1'))),
      file(new Uint8Array(Buffer.from('%PDF-1.7\nnot a real document'))),
      file(bytes, 'fake.html'),
      file(bytes, 'fake.pdf', 'text/html'),
    ])
      await expect(prepareDocuments([candidate])).rejects.toMatchObject({ status: 422 });
  });
  it('omezuje počet, velikost a stránky', async () => {
    const sample = file(await (await pdf()).save());
    for (const files of [
      [sample, sample, sample, sample],
      [file(new Uint8Array())],
      [file(new Uint8Array(MAX_DOCUMENT_BYTES + 1))],
    ])
      await expect(prepareDocuments(files)).rejects.toMatchObject({ status: 422 });
    const many = await pdf();
    for (let i = 0; i < 100; i++) many.addPage();
    await expect(prepareDocuments([file(await many.save())])).rejects.toMatchObject({
      status: 422,
    });
  });
  it('přijme PDF multipart a odmítne text vydávaný za dokument', async () => {
    const form = new FormData();
    form.set('payload', '{}');
    form.append('documents', file(await (await pdf()).save()));
    const result = await readInquiryRequest(
      new Request('http://localhost', { method: 'POST', body: form }),
    );
    expect(result.documents).toHaveLength(1);
    form.set('documents', 'fake');
    await expect(
      readInquiryRequest(new Request('http://localhost', { method: 'POST', body: form })),
    ).rejects.toMatchObject({ status: 422 });
  });
});

it('odmítne příliš velký dekomprimovaný objektový stream a další PDF funguje', async () => {
  const doc = await pdf();
  const expanded = Buffer.alloc(17 * 1024 * 1024, 32);
  expanded.write('123 0 <<>>');
  doc.context.register(doc.context.flateStream(expanded, { Type: 'ObjStm', N: 1, First: 6 }));
  const compressed = await doc.save({ useObjectStreams: false });
  expect(compressed.byteLength).toBeLessThan(MAX_DOCUMENT_BYTES);
  await expect(prepareDocuments([file(compressed)])).rejects.toThrow('PDF nelze přijmout');
  await expect(prepareDocuments([file(await (await pdf()).save())])).resolves.toHaveLength(1);
});
it('omezuje současné PDF parsery a uvolní místo po dokončení', async () => {
  const bytes = await (await pdf()).save();
  const results = await Promise.allSettled([0, 1, 2].map(() => prepareDocuments([file(bytes)])));
  expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(2);
  const rejected = results.find((r) => r.status === 'rejected');
  expect(rejected?.status === 'rejected' && rejected.reason.status).toBe(429);
  await expect(prepareDocuments([file(bytes)])).resolves.toHaveLength(1);
});
