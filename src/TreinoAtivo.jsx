import { useState } from 'react'
import { nomes } from './dados'

const NUM_SERIES = 3

function TreinoAtivo({ treino, onTerminar }) {
  const [series, setSeries] = useState(() =>
    treino.exercicios.flatMap((exId) =>
      Array.from({ length: NUM_SERIES }, () => ({
        exercicioId: exId,
        carga: '',
        reps: '',
        feita: false,
      }))
    )
  )

  function atualizar(indice, campo, valor) {
    setSeries(series.map((s, i) => (i === indice ? { ...s, [campo]: valor } : s)))
  }

  return (
    <div className="app">
      <h1>{treino.nome}</h1>

      {treino.exercicios.map((exId) => (
        <div key={exId} className="cartao exercicio">
          <strong>{nomes[exId]}</strong>

          {series.map(
            (s, i) =>
              s.exercicioId === exId && (
                <div key={i} className="linha-serie">
                  <span>Série {(i % NUM_SERIES) + 1}</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    placeholder="kg"
                    value={s.carga}
                    onChange={(e) => atualizar(i, 'carga', e.target.value)}
                  />
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="reps"
                    value={s.reps}
                    onChange={(e) => atualizar(i, 'reps', e.target.value)}
                  />
                  <input
                    type="checkbox"
                    checked={s.feita}
                    onChange={(e) => atualizar(i, 'feita', e.target.checked)}
                  />
                </div>
              )
          )}
        </div>
      ))}

      <button className="btn-iniciar" onClick={() => onTerminar(series)}>
        Terminar treino
      </button>
    </div>
  )
}

export default TreinoAtivo