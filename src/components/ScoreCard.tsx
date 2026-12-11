import type { Diagnosis } from '../engine/diagnosis';

export default function ScoreCard({ d }: { d: Diagnosis }) {
  return (
    <section className="card score-card" data-pdf-block>
      <h3>Score de criticidade</h3>
      <div className="score-row">
        <div className="score-number" style={{ color: d.band.label === 'Moderado' ? '#0B1F3A' : d.band.color }}>
          {d.score}
          <small>de 100</small>
        </div>
        <span className="band-pill" style={{ background: d.band.color, color: d.band.label === 'Moderado' ? '#0B1F3A' : '#fff' }}>
          {d.band.label}
        </span>
      </div>
      <div className="bar big-bar" aria-hidden="true">
        <div className="bar-fill" style={{ width: `${d.score}%`, background: d.band.color }} />
      </div>
      <div className="band-scale" aria-hidden="true">
        <span>0</span><span>25</span><span>45</span><span>65</span><span>85</span><span>100</span>
      </div>
      <p className="reading">{d.reading}</p>
    </section>
  );
}
