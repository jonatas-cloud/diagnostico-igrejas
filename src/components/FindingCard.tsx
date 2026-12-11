import type { Finding } from '../engine/diagnosis';

export default function FindingCard({ f, n }: { f: Finding; n: number }) {
  return (
    <article className="finding" data-pdf-block>
      <div className="finding-num">{n}</div>
      <div>
        <h4>{f.title}</h4>
        <p>{f.text}</p>
      </div>
    </article>
  );
}
