// Exportação do diagnóstico em PDF com jsPDF + html2canvas.
// Cada bloco do relatório vira uma imagem; os blocos são empilhados em páginas A4 sem cortar no meio.
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const pad = (n: number) => String(n).padStart(2, '0');

export function formatDateTime(d: Date): string {
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} às ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function isoDate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; // data local, não UTC
}

export function slugify(name: string): string {
  const s = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
  return s || 'igreja';
}

export function pdfFileName(church: string, date: Date): string {
  return `Diagnostico_Toledo_${slugify(church)}_${isoDate(date)}.pdf`;
}

export interface ExportResult {
  ok: boolean;
  message: string;
}

interface DownloadsNs {
  save(req: { filename: string; data: Blob }): Promise<{ status: string }>;
}
type ClaudeHost = { use(name: string): Promise<unknown> };

function host(): ClaudeHost | undefined {
  const c = (window as unknown as { claude?: ClaudeHost }).claude;
  return c && typeof c.use === 'function' ? c : undefined;
}

// Pede o namespace de downloads cedo para ele estar pronto no clique.
let downloadsPromise: Promise<DownloadsNs | null> | null = null;
function getDownloads(): Promise<DownloadsNs | null> {
  const c = host();
  if (!c) return Promise.resolve(null);
  if (!downloadsPromise) {
    downloadsPromise = (c.use('downloads') as Promise<DownloadsNs | null>).catch(() => null);
  }
  return Promise.race([downloadsPromise, new Promise<null>((r) => setTimeout(() => r(null), 5000))]);
}
if (typeof window !== 'undefined') setTimeout(() => void getDownloads(), 0);

export async function buildPdf(root: HTMLElement, generatedAt: Date): Promise<jsPDF> {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const pageW = 210;
  const pageH = 297;
  const margin = 14;
  const footerH = 12;
  const usableW = pageW - margin * 2;
  const bottom = pageH - margin - footerH;
  const gap = 3.5;

  const blocks = Array.from(root.querySelectorAll<HTMLElement>('[data-pdf-block]'));
  let y = margin;

  for (const el of blocks) {
    const canvas = await html2canvas(el, {
      scale: 2,
      backgroundColor: '#ffffff',
      logging: false,
      useCORS: true,
      scrollX: 0,
      scrollY: 0,
      windowWidth: 1024,
    });
    if (!canvas.width || !canvas.height) continue;
    const h = (canvas.height * usableW) / canvas.width;
    if (y + h > bottom && y > margin) {
      pdf.addPage();
      y = margin;
    }
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', margin, y, usableW, Math.min(h, bottom - margin));
    y += h + gap;
  }

  const pages = pdf.getNumberOfPages();
  const footer = `Documento gerado em ${formatDateTime(generatedAt)}. Uso restrito à conversa com a igreja.`;
  for (let i = 1; i <= pages; i++) {
    pdf.setPage(i);
    pdf.setDrawColor(210, 214, 222);
    pdf.line(margin, pageH - margin - 6, pageW - margin, pageH - margin - 6);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(90, 100, 120);
    pdf.text(footer, margin, pageH - margin - 1.5);
    pdf.text(`Página ${i} de ${pages}`, pageW - margin, pageH - margin - 1.5, { align: 'right' });
  }
  return pdf;
}

export async function exportPdf(
  root: HTMLElement,
  info: { church: string; city: string; date: Date },
): Promise<ExportResult> {
  const filename = pdfFileName(info.church, info.date);
  let pdf: jsPDF;
  try {
    pdf = await buildPdf(root, new Date());
  } catch (e) {
    console.error(e);
    return { ok: false, message: 'Não foi possível gerar o PDF neste aparelho. Use a impressão como alternativa.' };
  }

  // 1) Dentro do Claude (artifact): usa o salvamento de arquivos do próprio app.
  if (host()) {
    const dl = await getDownloads();
    if (dl) {
      try {
        await dl.save({ filename, data: pdf.output('blob') });
        return { ok: true, message: `PDF pronto: ${filename}` };
      } catch (e) {
        const code = (e as { code?: string })?.code;
        if (code === 'declined') return { ok: false, message: 'Download cancelado. Toque em exportar de novo ou use a impressão.' };
        if (code === 'rate_limited') return { ok: false, message: 'Já existe um download aguardando confirmação. Tente de novo em instantes.' };
        if (code === 'host_unavailable')
          return { ok: false, message: 'Este app não salva arquivos. Abra o diagnóstico no navegador ou no computador para baixar o PDF.' };
        return { ok: false, message: 'O download não foi liberado aqui. Use a impressão ou abra o app no navegador.' };
      }
    }
    return { ok: false, message: 'O download não está disponível nesta visualização. Use a impressão ou abra o app no navegador.' };
  }

  // 2) Navegador comum: download direto.
  try {
    pdf.save(filename);
    return { ok: true, message: `PDF gerado: ${filename}. Se o download não aparecer, use a impressão.` };
  } catch (e) {
    console.error(e);
    return { ok: false, message: 'O download falhou. Use a impressão para salvar como PDF.' };
  }
}

export function printFallback(): boolean {
  try {
    window.print();
    return true;
  } catch {
    return false;
  }
}
