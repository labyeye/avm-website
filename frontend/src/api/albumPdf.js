// Builds a PDF with one full-page photo per page. JPEG bytes can be embedded in a PDF as they are,
// so no PDF library is needed.

/** pages: [{ bytes: Uint8Array (RGB JPEG), w, h }] -> array of Blob parts */
export function buildPdf(pages) {
  const parts = [];
  const offsets = [];
  let length = 0;
  const add = (chunk) => { parts.push(chunk); length += chunk.length; }; // strings here are ASCII only
  const object = (id, head, stream) => {
    offsets[id] = length;
    add(`${id} 0 obj\n${head}\n`);
    if (stream) { add('stream\n'); add(stream); add('\nendstream\n'); }
    add('endobj\n');
  };

  add('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
  pages.forEach(({ bytes, w, h }, i) => {
    const page = 3 + i * 3;
    const scale = 842 / Math.max(w, h); // long side = A4 height in points
    const [pw, ph] = [Math.round(w * scale), Math.round(h * scale)];
    const draw = `q ${pw} 0 0 ${ph} 0 0 cm /Im Do Q`;
    object(page, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im ${page + 2} 0 R >> >> /Contents ${page + 1} 0 R >>`);
    object(page + 1, `<< /Length ${draw.length} >>`, draw);
    object(page + 2, `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>`, bytes);
  });

  const xref = length;
  const total = 3 + pages.length * 3;
  add(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let id = 1; id < total; id++) add(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
  add(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return parts;
}

// Any browser-readable image -> JPEG no larger than 1600px, to keep the PDF a sensible size.
async function toJpeg(url) {
  const img = new Image();
  img.src = url;
  await img.decode();
  const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82));
  return { bytes: new Uint8Array(await blob.arrayBuffer()), w: canvas.width, h: canvas.height };
}

/** Saves the images as <name>.pdf. Returns how many could not be loaded. */
export async function downloadAlbumPdf(urls, name, onProgress) {
  const pages = [];
  let failed = 0;
  for (let i = 0; i < urls.length; i++) {
    onProgress?.(i + 1, urls.length);
    try { pages.push(await toJpeg(urls[i])); } catch { failed++; }
  }
  if (!pages.length) throw new Error('No photos could be loaded');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(buildPdf(pages), { type: 'application/pdf' }));
  a.download = `${name.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'album'}.pdf`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  return failed;
}
