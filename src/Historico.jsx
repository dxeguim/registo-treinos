import { nomes } from './dados'

function agrupar(series) {
  const grupos = {}
  series.forEach((s) => {
    if (!grupos[s.exercicioId]) grupos[s.exercicioId] = []
    grupos[s.exercicioId].push(s)
  })
  return Object.entries(grupos)
}

function Historico({ sessoes, onApagar }) {
  return (
    <>
      <h1>Histórico</h1>

      {sessoes.length === 0 && <p>Ainda não fizeste nenhum treino.</p>}

      <ul className="lista-treinos">
        {sessoes.map((sessao) => (
          <li key={sessao.id} className="cartao">
            <strong>{sessao.nome}</strong>
            <span>{new Date(sessao.data).toLocaleDateString('pt-PT')}</span>

            {agrupar(sessao.series).map(([exId, series]) => (
              <div key={exId} className="resumo-exercicio">
                <em>{nomes[exId]}</em>
                <span>
                  {series.map((s) => `${s.carga || 0}kg × ${s.reps || 0}`).join(' · ')}
                </span>
              </div>
            ))}

            <button
              className="btn-apagar"
              onClick={() => {
                if (window.confirm('Apagar este treino?')) onApagar(sessao.id)
              }}
            >
              Apagar
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

export default Historico