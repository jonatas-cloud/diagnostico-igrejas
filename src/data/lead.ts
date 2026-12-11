// Dados do contato (lead) vinculados ao diagnóstico.
export interface Lead {
  nome: string;
  email: string;
  whatsapp: string;
}

export const EMPTY_LEAD: Lead = { nome: '', email: '', whatsapp: '' };

export function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
}

// Formata enquanto digita: (55) 99999-9999
export function maskWhatsapp(v: string): string {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

// Código curto que identifica o diagnóstico no PDF, no e-mail e na base de leads.
export function newDiagnosisCode(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0');
  return `DT-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${rand}`;
}
