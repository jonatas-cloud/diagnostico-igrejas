interface Props {
  church: string;
  city: string;
  onChange: (church: string, city: string) => void;
  onStart: () => void;
}

export default function OpeningScreen({ church, city, onChange, onStart }: Props) {
  return (
    <main className="screen opening">
      <div className="brand">Toledo Soluções Contábeis</div>
      <h1>Diagnóstico de Imunidade e Prestação de Contas</h1>
      <p className="subtitle">10 perguntas, 3 minutos</p>
      <form
        className="card"
        onSubmit={(e) => {
          e.preventDefault();
          onStart();
        }}
      >
        <label className="field">
          <span>Nome da igreja <em>(opcional)</em></span>
          <input
            id="church"
            value={church}
            autoComplete="off"
            placeholder="Ex.: Igreja Evangélica Central"
            onChange={(e) => onChange(e.target.value, city)}
          />
        </label>
        <label className="field">
          <span>Cidade <em>(opcional)</em></span>
          <input
            id="city"
            value={city}
            autoComplete="off"
            placeholder="Ex.: Santo Ângelo"
            onChange={(e) => onChange(church, e.target.value)}
          />
        </label>
        <button type="submit" className="btn primary big">Começar</button>
      </form>
      <p className="sdr-hint">Apoio ao SDR: toque nas respostas enquanto conversa. Nenhuma resposta é obrigatória.</p>
    </main>
  );
}
