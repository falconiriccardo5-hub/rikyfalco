import { jsPDF } from 'jspdf';
import { ageOf, clientName, fmtDate, type Client, type Measurement, type Visit } from './db';
import { renderAnnotated } from './draw';
import { summarize, type SideMap } from './summary';
import { asymmetry, sideShort, testById, type Side } from './tests';

const ACCENT: [number, number, number] = [8, 145, 178];
const GREY: [number, number, number] = [100, 110, 120];
const deg = (v?: number) => (v == null || !Number.isFinite(v) ? '-' : `${Math.round(v)}°`);

function colorFor(v: number | undefined, normal: number): [number, number, number] {
  if (v == null) return [30, 30, 30];
  const p = v / normal;
  if (p >= 0.9) return [22, 130, 70];
  if (p >= 0.7) return [190, 120, 0];
  return [200, 40, 40];
}

export async function buildReport(
  c: Client,
  v: Visit,
  ms: Measurement[],
  prev: { visit: Visit; sum: Map<string, SideMap> } | null,
) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210, M = 14;
  let y = 0;

  // intestazione
  doc.setFillColor(...ACCENT);
  doc.rect(0, 0, W, 26, 'F');
  doc.setTextColor(255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('Moveo', M, 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Report di mobilità articolare', M, 19);
  doc.text(`Visita del ${fmtDate(v.date)}`, W - M, 12, { align: 'right' });
  if (prev) doc.text(`confronto con il ${fmtDate(prev.visit.date)}`, W - M, 19, { align: 'right' });

  y = 36;
  doc.setTextColor(20);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(clientName(c), M, y);
  const age = ageOf(c.birthDate);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...GREY);
  const meta = [age != null ? `${age} anni` : '', c.birthDate ? `nato/a il ${fmtDate(c.birthDate)}` : ''].filter(Boolean).join('  ·  ');
  if (meta) doc.text(meta, M, y + 6);
  y += 12;
  if (v.notes) {
    doc.setTextColor(40);
    const lines = doc.splitTextToSize(`Note: ${v.notes}`, W - 2 * M);
    doc.text(lines, M, y + 2);
    y += lines.length * 5 + 2;
  }

  // tabella
  const sum = summarize(ms);
  const cols = prev
    ? [M, 82, 102, 122, 142, 162, 182]
    : [M, 100, 125, 150, 175];
  const heads = prev
    ? ['Test', 'Sx', 'Dx', 'Asimm.', 'Norma', 'Var. Sx', 'Var. Dx']
    : ['Test', 'Sx', 'Dx', 'Asimm.', 'Norma'];
  y += 4;
  doc.setFillColor(238, 243, 246);
  doc.rect(M - 2, y - 5, W - 2 * M + 4, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(60);
  heads.forEach((h, i) => doc.text(h, cols[i], y));
  y += 7;
  doc.setFont('helvetica', 'normal');
  for (const [id, e] of sum) {
    const t = testById(id)!;
    if (y > 280) { doc.addPage(); y = 20; }
    doc.setFontSize(9.5);
    doc.setTextColor(20);
    doc.text(`${t.joint} - ${t.name}`, cols[0], y);
    (['L', 'R'] as Side[]).forEach((s, i) => {
      doc.setTextColor(...colorFor(e[s]?.value, t.normal));
      doc.setFont('helvetica', 'bold');
      doc.text(deg(e[s]?.value), cols[1 + i], y);
    });
    doc.setFont('helvetica', 'normal');
    const a = asymmetry(e.L?.value, e.R?.value);
    doc.setTextColor(a != null && a > 15 ? 200 : 40, a != null && a > 15 ? 40 : 40, 40);
    doc.text(a == null ? '-' : `${Math.round(a)}%`, cols[3], y);
    doc.setTextColor(...GREY);
    doc.text(`${t.normal}°`, cols[4], y);
    if (prev) {
      (['L', 'R'] as Side[]).forEach((s, i) => {
        const p = prev.sum.get(id)?.[s]?.value;
        const cur = e[s]?.value;
        if (p == null || cur == null) { doc.setTextColor(...GREY); doc.text('-', cols[5 + i], y); return; }
        const d = cur - p;
        const col: [number, number, number] = d > 0.5 ? [22, 130, 70] : d < -0.5 ? [200, 40, 40] : [90, 90, 90];
        doc.setTextColor(...col);
        doc.text(`${d > 0 ? '+' : ''}${Math.round(d)}°`, cols[5 + i], y);
      });
    }
    doc.setDrawColor(225);
    doc.line(M - 2, y + 2.5, W - M + 2, y + 2.5);
    y += 7.5;
  }
  doc.setFontSize(8);
  doc.setTextColor(...GREY);
  y += 2;
  doc.text('Verde >= 90% del valore normale, arancio 70-90%, rosso < 70%. Asimmetria = differenza tra i lati rispetto al migliore.', M, y);

  // foto
  const photos: { m: Measurement; label: string }[] = [];
  for (const [id, e] of sum) {
    const t = testById(id)!;
    for (const s of ['L', 'R'] as Side[]) {
      const m = e[s];
      if (m) photos.push({ m, label: `${t.joint} - ${t.name} - ${sideShort(s)} ${deg(m.value)}` });
    }
  }
  const colsN = 3, gap = 5;
  const cw = (W - 2 * M - gap * (colsN - 1)) / colsN;
  let col = 0;
  let rowH = 0;
  y += 10;
  if (photos.length) {
    if (y > 200) { doc.addPage(); y = 20; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(20);
    doc.text('Foto dei test', M, y);
    y += 5;
  }
  for (const { m, label } of photos) {
    const t = testById(m.testId)!;
    const canvas = await renderAnnotated(m.photo, t, m.points, m.value, 1100);
    const ch = (cw * canvas.height) / canvas.width;
    if (y + ch + 10 > 287) { doc.addPage(); y = 20; col = 0; rowH = 0; }
    const x = M + col * (cw + gap);
    doc.addImage(canvas.toDataURL('image/jpeg', 0.82), 'JPEG', x, y, cw, ch);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(40);
    doc.text(doc.splitTextToSize(label, cw), x, y + ch + 4);
    if (m.note) { doc.setTextColor(...GREY); doc.text(doc.splitTextToSize(m.note, cw), x, y + ch + 7.5); }
    rowH = Math.max(rowH, ch + (m.note ? 11 : 8));
    col++;
    if (col === colsN) { col = 0; y += rowH; rowH = 0; }
  }

  // piè di pagina
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(...GREY);
    doc.text('Misure stimate da video con riconoscimento automatico della posa: strumento di valutazione, non dispositivo medico.', M, 292);
    doc.text(`${i}/${n}`, W - M, 292, { align: 'right' });
  }

  const name = `Moveo_${clientName(c).replace(/\s+/g, '_')}_${v.date}.pdf`;
  return new File([doc.output('blob')], name, { type: 'application/pdf' });
}
