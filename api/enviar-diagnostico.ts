// Função da Vercel: envia o diagnóstico em PDF para o contato e uma cópia para o escritório.
// Fica desligada (responde 501) até as variáveis de ambiente serem configuradas na Vercel:
//   RESEND_API_KEY   chave da conta Resend (https://resend.com), com o domínio grupotoledo.app.br verificado
//   EMAIL_FROM       ex.: "Toledo Soluções Contábeis <diagnostico@grupotoledo.app.br>"
//   EMAIL_COPIA      e-mail do escritório que recebe cópia oculta de cada envio (opcional)
//   LEADS_WEBHOOK_URL endereço que recebe os dados do lead em JSON para guardar numa base (opcional)
// O app cai automaticamente no compartilhamento do celular quando esta função não está configurada.

interface Body {
  to?: string;
  lead?: { nome?: string; cargo?: string; whatsapp?: string; email?: string };
  igreja?: string;
  cidade?: string;
  codigo?: string;
  score?: number;
  faixa?: string;
  enquadramento?: string;
  achados?: string[];
  subject?: string;
  text?: string;
  filename?: string;
  pdfBase64?: string;
}

const MAX_PDF_BASE64 = 4_000_000; // cerca de 3 MB de PDF
const json = (status: number, data: unknown) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.slice(0, n) : '');

export async function POST(req: Request): Promise<Response> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) return json(501, { error: 'Envio automático não configurado.' });

  let b: Body;
  try {
    b = (await req.json()) as Body;
  } catch {
    return json(400, { error: 'Dados inválidos.' });
  }

  const to = clip(b.to, 200).trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to)) return json(400, { error: 'E-mail do contato inválido.' });
  const pdf = typeof b.pdfBase64 === 'string' ? b.pdfBase64 : '';
  if (!pdf || pdf.length > MAX_PDF_BASE64 || !pdf.startsWith('JVBERi0')) return json(400, { error: 'PDF inválido.' });
  const filename = /^Diagnostico_Toledo_[A-Za-z0-9-]+_\d{4}-\d{2}-\d{2}\.pdf$/.test(b.filename ?? '')
    ? (b.filename as string)
    : 'Diagnostico_Toledo.pdf';
  const subject = clip(b.subject, 200) || 'Diagnóstico de Imunidade e Prestação de Contas';
  const text = clip(b.text, 6000);
  const copia = process.env.EMAIL_COPIA;

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: [to],
      ...(copia ? { bcc: [copia], reply_to: copia } : {}),
      subject,
      text,
      attachments: [{ filename, content: pdf }],
    }),
  });
  if (!r.ok) {
    console.error('Resend', r.status, await r.text().catch(() => ''));
    return json(502, { error: 'O serviço de e-mail recusou o envio. Tente de novo em instantes.' });
  }

  const hook = process.env.LEADS_WEBHOOK_URL;
  if (hook) {
    const lead = {
      data: new Date().toISOString(),
      codigo: clip(b.codigo, 40),
      igreja: clip(b.igreja, 200),
      cidade: clip(b.cidade, 120),
      nome: clip(b.lead?.nome, 200),
      cargo: clip(b.lead?.cargo, 120),
      email: to,
      whatsapp: clip(b.lead?.whatsapp, 40),
      score: typeof b.score === 'number' ? b.score : null,
      faixa: clip(b.faixa, 20),
      enquadramento: clip(b.enquadramento, 300),
      achados: Array.isArray(b.achados) ? b.achados.slice(0, 5).map((a) => clip(a, 120)).join('; ') : '',
    };
    await fetch(hook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead) }).catch(
      (e) => console.error('Webhook de leads', e),
    );
  }

  return json(200, { ok: true });
}
