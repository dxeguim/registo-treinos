import { Pencil } from 'lucide-react'

function agrupar(series) {
  const grupos = {}
  series.forEach((s) => {
    if (!grupos[s.exercicioId]) grupos[s.exercicioId] = []
    grupos[s.exercicioId].push(s)
  })
  return Object.entries(grupos)
}

function Historico({ sessoes, nomeDe, onEditar, onRepetir, onApagar }) {
  return (
    <>
      <h1>Histórico</h1>

      {sessoes.length === 0 && <p className="vazio">Ainda não fizeste nenhum treino.</p>}

      <ul className="lista">
        {sessoes.map((sessao) => {
          const data = new Date(sessao.data).toLocaleDateString('pt-PT')
          return (
            <li key={sessao.id} className="cartao">
              <div className="cabecalho-cartao">
                <div className="cabecalho-texto">
                  <strong>{sessao.nome}</strong>
                  <span>{data}</span>
                </div>
                <button
                  type="button"
                  className="btn-icone"
                  aria-label={`Editar ${sessao.nome}, ${data}`}
                  onClick={() => onEditar(sessao)}
                >
                  <Pencil size={20} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>

              {agrupar(sessao.series).map(([exId, series]) => (
                <div key={exId} className="resumo-exercicio">
                  <em>{nomeDe(exId)}</em>
                  <span>
                    {series.map((s) => `${s.carga || 0} kg x ${s.reps || 0}`).join(', ')}
                  </span>
                </div>
              ))}

              <div className="acoes-linha">
                <button
                  className="btn-secundario"
                  aria-label={`Repetir ${sessao.nome}, ${data}`}
                  onClick={() => onRepetir(sessao)}
                >
                  Repetir
                </button>
                <button
                  className="btn-apagar"
                  onClick={() => {
                    if (window.confirm('Apagar este treino?')) onApagar(sessao.id)
                  }}
                >
                  Apagar
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}

export default Historico