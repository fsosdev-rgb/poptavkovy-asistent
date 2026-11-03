import 'server-only';
import { Worker } from 'node:worker_threads';
import 'pdf-lib'; // Keep the external dependency in Next.js production tracing.
import { HttpError } from './http';
import { documentSelectionError, MAX_DOCUMENT_BYTES } from './document-limits';

export type PreparedDocument = { data: Uint8Array<ArrayBuffer>; name: string; size: number };

// Parser runs outside the request thread: compressed or recursive PDFs cannot monopolize it.
// All references and compressed object dictionaries are inspected after actual PDF parsing.
const workerCode = String.raw`
const { parentPort, workerData } = require('node:worker_threads');
// Pinned pdf-lib 1.17.1 decoder guard: checked BEFORE allocating decompression buffers.
const { join, dirname } = require('node:path');
const modulePath = require('node:module').createRequire(join(workerData.rootDir, 'package.json')).resolve('pdf-lib');
const DecodeStream = require(join(dirname(modulePath), 'core/streams/DecodeStream.js')).default;
const originalEnsureBuffer = DecodeStream.prototype.ensureBuffer;
let allocated = 0;
DecodeStream.prototype.ensureBuffer = function(requested) {
  if (!Number.isSafeInteger(requested) || requested < 0 || requested > 16 * 1024 * 1024) throw new Error('stream limit');
  if (requested > this.buffer.byteLength) {
    let capacity = this.minBufferLength;
    while (capacity < requested) capacity *= 2;
    if (!Number.isSafeInteger(capacity) || capacity > 16 * 1024 * 1024 || (allocated += capacity) > 64 * 1024 * 1024) throw new Error('decoder budget');
  }
  return originalEnsureBuffer.call(this, requested);
};
const { PDFDocument, PDFDict, PDFArray, PDFName, PDFStream } = require(modulePath);
(async () => {
  const document = await PDFDocument.load(workerData.bytes, {
    ignoreEncryption: false, throwOnInvalidObject: true, updateMetadata: false,
  });
  if (document.isEncrypted) throw new Error('encrypted');
  const forbidden = new Set(['A', 'AA', 'OpenAction', 'JavaScript', 'JS', 'Launch', 'URI',
    'GoToR', 'GoToE', 'SubmitForm', 'ResetForm', 'ImportData', 'AcroForm', 'XFA', 'EmbeddedFiles',
    'EmbeddedFile', 'Filespec', 'EF', 'AF', 'RichMedia', 'RichMediaContent', 'RichMediaSettings',
    'Movie', 'Sound', 'Rendition', '3D', '3DD', 'Annots', 'Collection', 'Encrypt', 'F', 'FFilter']);
  const seen = new Set();
  let inspected = 0;
  function inspect(value, depth = 0) {
    if (!value || seen.has(value)) return;
    seen.add(value);
    if (++inspected > 100000 || depth > 100) throw new Error('complexity');
    if (value instanceof PDFName) {
      if (forbidden.has(value.decodeText())) throw new Error('interactive');
    } else if (value instanceof PDFDict) {
      for (const [key, item] of value.entries()) { inspect(key, depth + 1); inspect(item, depth + 1); }
    } else if (value instanceof PDFArray) {
      for (const item of value.asArray()) inspect(item, depth + 1);
    } else if (value instanceof PDFStream) inspect(value.dict, depth + 1);
  }
  for (const [, object] of document.context.enumerateIndirectObjects()) inspect(object);
  if (document.getPageCount() < 1 || document.getPageCount() > 100) throw new Error('pages');
  // Build a fresh document containing only the checked pages: drop metadata, old revisions and junk.
  const clean = await PDFDocument.create();
  const pages = await clean.copyPages(document, document.getPageIndices());
  pages.forEach(page => clean.addPage(page));
  const bytes = await clean.save({ useObjectStreams: false });
  if (bytes.length > workerData.maxBytes) throw new Error('size');
  parentPort.postMessage(bytes);
})().catch(() => parentPort.postMessage(null));
`;

let activeParsers = 0;
async function parsePdf(bytes: Uint8Array<ArrayBuffer>): Promise<Uint8Array<ArrayBuffer>> {
  if (activeParsers >= 2)
    throw new HttpError(429, 'Právě zpracováváme jiné podklady. Zkuste odeslání znovu za chvíli.');
  activeParsers++;
  let worker: Worker | undefined;
  try {
    worker = new Worker(workerCode, {
      eval: true,
      workerData: {
        bytes,
        maxBytes: MAX_DOCUMENT_BYTES,
        rootDir: process.cwd(),
      },
      resourceLimits: { maxOldGenerationSizeMb: 64, maxYoungGenerationSizeMb: 16, stackSizeMb: 2 },
    });
    return await new Promise<Uint8Array<ArrayBuffer>>((resolveResult, reject) => {
      let settled = false;
      const finish = (result?: Uint8Array<ArrayBuffer>) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (result) resolveResult(result);
        else reject(new Error('Invalid PDF'));
      };
      const timer = setTimeout(() => finish(), 5000);
      worker!.once('message', (result: Uint8Array<ArrayBuffer> | null) =>
        finish(result ?? undefined),
      );
      worker!.once('error', () => finish());
      worker!.once('exit', () => finish());
    });
  } finally {
    if (worker) await worker.terminate();
    activeParsers--;
  }
}

export async function prepareDocuments(files: File[]): Promise<PreparedDocument[]> {
  const selectionError = documentSelectionError(files);
  if (selectionError) throw new HttpError(422, selectionError);
  const documents: PreparedDocument[] = [];
  for (const file of files) {
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      // Signature is only an initial check; the full document is parsed in the worker below.
      if (
        Buffer.from(bytes.subarray(0, 8))
          .toString('ascii')
          .match(/^%PDF-1\.[0-9]/) === null &&
        Buffer.from(bytes.subarray(0, 8)).toString('ascii') !== '%PDF-2.0'
      )
        throw new Error('signature');
      const data = await parsePdf(bytes);
      const name =
        file.name
          .replace(/^.*[/\\]/, '')
          .replace(/[\x00-\x1f\x7f]/g, '')
          .slice(0, 160)
          .replace(/\.pdf$/i, '')
          .slice(0, 150) + '.pdf';
      documents.push({ data, size: data.byteLength, name: name === '.pdf' ? 'podklad.pdf' : name });
    } catch (error) {
      if (error instanceof HttpError) throw error;
      throw new HttpError(
        422,
        'PDF nelze přijmout. Použijte běžný dokument do 5 MB a 100 stran, bez hesla, formulářů, odkazů a vložených souborů.',
      );
    }
  }
  return documents;
}
