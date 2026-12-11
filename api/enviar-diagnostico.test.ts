import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST } from './enviar-diagnostico';

const req = (body: unknown) => new Request('http://x/api', { method: 'POST', body: JSON.stringify(body) });
const ok = { to: 'pastor@igreja.org.br', filename: 'Diagnostico_Toledo_igreja_2026-12-11.pdf', pdfBase64: 'JVBERi0xLjMK', subject: 's', text: 't', codigo: 'DT-1', lead: { nome: 'João' } };

describe('api/enviar-diagnostico', () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });
  it('responde 501 sem configuração', async () => {
    expect((await POST(req(ok))).status).toBe(501);
  });
  it('valida e-mail e PDF', async () => {
    vi.stubEnv('RESEND_API_KEY', 'k');
    vi.stubEnv('EMAIL_FROM', 'a@b.com');
    expect((await POST(req({ ...ok, to: 'x' }))).status).toBe(400);
    expect((await POST(req({ ...ok, pdfBase64: 'abc' }))).status).toBe(400);
  });
  it('envia pelo Resend com anexo, cópia e webhook de leads', async () => {
    vi.stubEnv('RESEND_API_KEY', 'k');
    vi.stubEnv('EMAIL_FROM', 'a@b.com');
    vi.stubEnv('EMAIL_COPIA', 'escritorio@b.com');
    vi.stubEnv('LEADS_WEBHOOK_URL', 'https://hook.example/leads');
    const f = vi.fn(async () => new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', f);
    const r = await POST(req(ok));
    expect(r.status).toBe(200);
    const calls = f.mock.calls as unknown as [string, RequestInit][];
    const sent = JSON.parse(String(calls[0][1].body));
    expect(calls[0][0]).toBe('https://api.resend.com/emails');
    expect(sent.to).toEqual(['pastor@igreja.org.br']);
    expect(sent.bcc).toEqual(['escritorio@b.com']);
    expect(sent.attachments[0].filename).toBe(ok.filename);
    expect(JSON.parse(String(calls[1][1].body)).nome).toBe('João');
  });
});
