// Render only the profile's public download. The PDF stays in memory.
// All generated pages live in the ignored deployment directory.
import { PDFiumLibrary } from '@hyzyla/pdfium';
import { PNG } from 'pngjs';
import { writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { pdf } from '../room/resume.js';

async function download() {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(pdf, { signal: AbortSignal.timeout(30000), redirect: 'error' });
      if (!response.ok || !response.headers.get('content-type')?.includes('application/pdf'))
        throw Error('PDF unavailable');
      const data = Buffer.from(await response.arrayBuffer());
      if (data.length > 8000000 || data.subarray(0, 5).toString() !== '%PDF-') throw Error('Invalid PDF');
      return data;
    } catch (error) {
      if (attempt === 2) throw error;
    }
  }
}
async function preview() {
  const source = await download();
  const version = createHash('sha256').update(source).digest('hex').slice(0, 12);
  const library = await PDFiumLibrary.init();
  let doc;
  const pages = [];
  try {
    doc = await library.loadDocument(source);
    for (const page of doc.pages()) {
      const image = await page.render({
        scale: 2.4,
        render: async ({ width, height, data }) =>
          PNG.sync.write({ width, height, data: Buffer.from(data) }, { colorType: 2, deflateStrategy: 0 }),
      });
      const file = 'cv-' + version + '-' + pages.length + '.png';
      await writeFile('dist/room/' + file, image.data);
      pages.push(file);
    }
    if (!pages.length) throw Error('No pages');
  } finally {
    doc?.destroy();
    library.destroy();
  }
  return pages;
}
// An outage on the CV host must not take the whole portfolio offline.
const pages = await preview().catch(() => {
  console.warn('CV preview unavailable. Showing the public profile link.');
  return [];
});
await writeFile('dist/room/cv.json', JSON.stringify(pages));
console.log('Public CV pages rendered:', pages.length);
