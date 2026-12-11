// Envio do diagnóstico por e-mail.
// 1) Se o servidor tiver o envio automático configurado (/api/enviar-diagnostico), o PDF vai anexado direto para o contato.
// 2) Senão, no celular, abre o compartilhamento do aparelho com o PDF anexado (Gmail, Outlook, WhatsApp...).
// 3) Senão, baixa o PDF e oferece um link de e-mail com a mensagem pronta para anexar o arquivo.
import { BRAND } from '../data/brand';
import { AVISO_FIXO } from '../data/content';
import type { Diagnosis } from '../engine/diagnosis';
import { buildPdf, host, pdfFileName, savePdf } from '../pdf/exportPdf';

export interface EmailContext {
  to: string;
  leadName: string;
  role: string;
  whatsapp: string;
  church: string;
  city: string;
  code: string;
  date: Date;
  diagnosis: Diagnosis;
}

export type SendOutcome =
  | { kind: 'sent'; message: string }
  | { kind: 'shared'; message: string }
  | { kind: 'manual'; message: string; mailto: string; body: string }
  | { kind: 'error'; message: string };

export function emailSubject(church: string): string {
  return `Diagnóstico de Imunidade e Prestação de Contas${church ? ` — ${church}` : ''}`;
}

export function emailBody(c: EmailContext): string {
  const d = c.diagnosis;
  const hello = c.leadName ? `Olá, ${c.leadName}.` : 'Olá.';
  const lines = [
    hello,
    '',
    `Segue o Diagnóstico de Imunidade e Prestação de Contas${c.church ? ` da ${c.church}` : ''}, feito na nossa conversa.`,
    '',
    `Resultado: ${d.reading}`,
    '',
    'O que encontramos:',
    ...d.findings.map((f) => `- ${f.title}`),
    '',
    'Próximo passo recomendado:',
    ...d.nextSteps.map((t) => `- ${t}`),
    '',
    `Código do diagnóstico: ${c.code}`,
    '',
    AVISO_FIXO,
    '',
    BRAND.nome,
    `${BRAND.telefone} · ${BRAND.endereco}`,
  ];
  return lines.join('\n');
}

function mailtoHref(to: string, subject: string, body: string): string {
  return `mailto:${encodeURI(to.trim())}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

async function blobToBase64(blob: Blob): Promise<string> {
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(bin);
}

export async function sendDiagnosis(root: HTMLElement, c: EmailContext): Promise<SendOutcome> {
  const filename = pdfFileName(c.church, c.date);
  const subject = emailSubject(c.church);
  const body = emailBody(c);

  let pdf;
  try {
    pdf = await buildPdf(root, new Date(), c.code);
  } catch (e) {
    console.error(e);
    return { kind: 'error', message: 'Não foi possível gerar o PDF neste aparelho.' };
  }
  const blob = pdf.output('blob');

  // 1) Envio automático pelo servidor (só existe na versão hospedada, quando configurado).
  if (!host()) {
    try {
      const res = await fetch('/api/enviar-diagnostico', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: c.to.trim(),
          lead: { nome: c.leadName, cargo: c.role, whatsapp: c.whatsapp, email: c.to.trim() },
          igreja: c.church,
          cidade: c.city,
          codigo: c.code,
          score: c.diagnosis.score,
          faixa: c.diagnosis.band.label,
          enquadramento: c.diagnosis.framing.text,
          achados: c.diagnosis.findings.map((f) => f.title),
          subject,
          text: body,
          filename,
          pdfBase64: await blobToBase64(blob),
        }),
      });
      if (res.ok) return { kind: 'sent', message: `Diagnóstico enviado para ${c.to.trim()}.` };
      if (![404, 405, 501].includes(res.status)) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        return { kind: 'error', message: j.error || 'O envio automático falhou. Tente de novo ou use o compartilhamento.' };
      }
    } catch {
      /* sem servidor: segue para o compartilhamento */
    }
  }

  // 2) Compartilhamento nativo com o PDF anexado (celular).
  const file = new File([blob], filename, { type: 'application/pdf' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (!host() && nav.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: subject, text: body });
      return { kind: 'shared', message: 'PDF compartilhado. Confira se o e-mail saiu para o contato certo.' };
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return { kind: 'error', message: 'Envio cancelado.' };
    }
  }

  // 3) Baixa o PDF e oferece a mensagem pronta.
  const saved = await savePdf(pdf, filename);
  const prefix = saved.ok ? `PDF salvo (${filename}).` : 'Não consegui baixar o PDF aqui.';
  return {
    kind: 'manual',
    message: `${prefix} Abra o e-mail com a mensagem pronta e anexe o PDF.`,
    mailto: mailtoHref(c.to, subject, body),
    body,
  };
}
