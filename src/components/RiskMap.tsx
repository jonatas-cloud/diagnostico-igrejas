import { bandFor, DimensionScore } from '../engine/diagnosis';

export default function RiskMap({ dims }: { dims: DimensionScore[] }) {
  return (
    <section className="card" data-pdf-block>
      <h3><span className="tag">02</span> Mapa de risco</h3>
      <div className="dims">
        {dims.map((x) => {
          const pct = Math.round((x.value / x.max) * 100);
          return (
            <div className="dim" key={x.id}>
              <div className="dim-head">
                <span>{x.id}. {x.name}</span>
                <strong>{x.value} de {x.max}</strong>
              </div>
              <div className="bar">
                <div className="bar-fill" style={{ width: `${pct}%`, background: bandFor(pct).color }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
