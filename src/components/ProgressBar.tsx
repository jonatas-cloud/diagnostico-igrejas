const SECONDS_PER_QUESTION = 18; // 10 perguntas em cerca de 3 minutos

function remaining(index: number, total: number): string {
  const secs = (total - index) * SECONDS_PER_QUESTION;
  if (secs < 60) return 'menos de 1 min restante';
  const min = Math.ceil(secs / 60);
  return `cerca de ${min} min restante${min > 1 ? 's' : ''}`;
}

interface Props {
  index: number;
  total: number;
  onBack: () => void;
}

export default function ProgressBar({ index, total, onBack }: Props) {
  const pct = Math.round((index / total) * 100);
  return (
    <header className="progress">
      <div className="progress-row">
        <button className="btn back" onClick={onBack} aria-label="Voltar">
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Voltar
        </button>
        <div className="progress-text">
          <strong>Pergunta {index + 1} de {total}</strong>
          <span>{remaining(index, total)}</span>
        </div>
      </div>
      <div className="progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={index}>
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </header>
  );
}
