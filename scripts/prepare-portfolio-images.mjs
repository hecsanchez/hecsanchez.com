// Reversible publishing derivatives from existing approved public assets.
// Opaque redactions are burned into pixels; no CSS mask or source metadata.
// Run manually with Node 24. Originals and their existing URLs are preserved.
import sharp from 'sharp';
import { writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const specs = [
  { source: 'lia/02-configuracion-proyecto.webp', output: 'lia/configuration-public.webp', masks: [], note: 'Complete approved real-product configuration capture with fictional capture data; LÍA is in production for real clients. No interface is reconstructed.' },
  { source: 'the-woods-crm/hero.png', output: 'the-woods-crm/record-demo.webp', masks: [[8, 944, 240, 43]], note: 'Owner-confirmed fictional demo data in the original real CRM capture. Names, amounts, dates, IDs, queue count and work details are retained under that attestation, not independently verified as synthetic. Only the owner-account footer is removed.' },
  { source: 'estateflow/hero.png', output: 'estateflow/connections-public.webp', masks: [[298, 27, 180, 30], [333, 77, 65, 25], [18, 215, 192, 30], [43, 255, 187, 31], [18, 302, 192, 30], [43, 345, 187, 70], [5, 932, 249, 62]], note: 'Full-frame real connections/settings source, with client/project identifiers and account identity permanently removed. Navigation, product context and integration states retained. Not a pipeline or report.' },
  { source: 'lia/02-configuracion-proyecto.webp', output: 'lia/claims-detail.webp', crop: [1128, 840, 760, 320], masks: [], note: 'Index-only crop of the approved synthetic configuration capture, focused on permitted claims. The detail page preserves the complete original.' },
  { source: 'the-woods-crm/hero.png', output: 'the-woods-crm/delivery-public.webp', crop: [1253, 252, 309, 385], masks: [], note: 'The same delivery-only crop used on Home; excludes all record/customer/price/account fields.' },
  { source: 'the-woods-crm/hero.png', output: 'the-woods-crm/hero-public.webp', masks: [
    [8, 80, 241, 67], [282, 62, 370, 48], [1370, 84, 190, 38],
    [282, 175, 235, 43], [549, 175, 220, 43], [813, 175, 215, 43], [1080, 175, 218, 43],
    [995, 449, 140, 40], [396, 549, 230, 27], [396, 598, 730, 31],
    [396, 655, 730, 47], [396, 762, 730, 46], [17, 946, 228, 39],
  ], note: 'Customer/advisor/account labels, record references, dates, prices, amounts and job details removed. Delivery stages and application structure retained.' },
  { source: 'hubspot-lead-routing/hero.png', output: 'hubspot-lead-routing/hero-public.webp', crop: [140, 232, 700, 480], masks: [
    [170, 509, 91, 26], [313, 509, 84, 26], [170, 656, 80, 35], [345, 656, 80, 35], [500, 656, 80, 35], [653, 656, 80, 35],
  ], note: 'Account chrome and recent-contact table excluded; personal labels and operational counts removed.' },
  { source: 'hubspot-lead-routing/schedule.png', output: 'hubspot-lead-routing/schedule-public.webp', crop: [58, 62, 1482, 840], masks: Array.from({ length: 14 }, (_, i) => [161 + i * 98, 458, 75, 31]).concat(Array.from({ length: 11 }, (_, i) => [161 + i * 98, 748, 75, 31])), note: 'Calendar preserved; surrounding account chrome excluded and agent labels removed. Shift times remain visible.' },
  { source: 'estateflow/hero.png', output: 'estateflow/hero-public.webp', crop: [298, 132, 1265, 610], masks: [], note: 'Connections view only. Account identity and client navigation excluded; no credentials are displayed.' },
  { source: 'beni/dashboard.png', output: 'beni/dashboard-public.webp', crop: [273, 0, 1327, 949], masks: [[1338, 407, 124, 114], [1246, 173, 190, 34], [339, 289, 61, 17], [1540, 192, 28, 27]], note: 'Program editor preserved. Pass QR, pass brand and visit count removed.' },
];
const report = [];
for (const spec of specs) {
  const source = `public/projects/${spec.source}`, output = `public/projects/${spec.output}`;
  const meta = await sharp(source).metadata();
  const svg = `<svg width="${meta.width}" height="${meta.height}">${spec.masks.map(([x, y, width, height]) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="#ded5c9"/>`).join('')}</svg>`;
  const masked = await sharp(source).composite([{ input: Buffer.from(svg) }]).png().toBuffer();
  let image = sharp(masked);
  if (spec.crop) { const [left, top, width, height] = spec.crop; image = image.extract({ left, top, width, height }); }
  const data = await image.webp({ lossless: true, effort: 6 }).toBuffer();
  await writeFile(output, data);
  const final = await sharp(data).metadata();
  const widths = [640, 960, 1440].filter(width => width < final.width);
  for (const width of widths) await sharp(data).resize(width).webp({ quality: 92, effort: 6 }).toFile(output.replace('.webp', `-${width}.webp`));
  report.push({ ...spec, width: final.width, height: final.height, responsiveWidths: widths, bytes: data.length, sha256: createHash('sha256').update(data).digest('hex'), metadata: { exif: !!final.exif, xmp: !!final.xmp, iptc: !!final.iptc } });
}
await mkdir('.context/revision3/phase3-assets', { recursive: true });
await writeFile('.context/revision3/phase3-assets/derivatives.json', JSON.stringify(report, null, 2));
console.log(`Prepared ${report.length} cropped/redacted derivatives with responsive sources; originals unchanged.`);