import BotaoVoltar from './BotaoVoltar'
import { rotuloData } from './datas'

function agrupar(series) {
  const grupos = {}
  series.forEach((s) => {
    if (!grupos[s.exercicioId]) grupos[s.exercicioId] = []
    grupos[s.exercicioId].push(s)
  })
  return Object.entries(grupos)
}

function ConfirmarTreino({ nome, series, dia, hoje, nomeDe, onConfirmar, onVoltar }) {
  return (
    <main className="app">
      <BotaoVoltar onClick={onVoltar} />
      <h1>Confirmar treino</h1>
      <p className="vazio">
        {nome}, {series.length === 1 ? '1 série feita' : `${series.length} séries feitas`}
      </p>
      <p className="vazio">Dia: {rotuloData(dia, hoje)}</p>

      <ul className="lista">
        {agrupar(series).map(([exId, lista]) => (
          <li key={exId} className="cartao">
            <strong>{nomeDe(exId)}</strong>
            <span>{lista.map((s) => `${s.carga || 0} kg x ${s.reps || 0}`).join(', ')}</span>
          </li>
        ))}
      </ul>

      <div className="acoes">
        <button type="button" className="btn-primario" data-haptic="forte" onClick={onConfirmar}>
          Marcar como feito
        </button>
        <button type="button" className="btn-secundario largo" onClick={onVoltar}>
          Voltar ao registo
        </button>
      </div>
    </main>
  )
}

export default ConfirmarTreino