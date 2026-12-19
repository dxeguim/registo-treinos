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
    <main className="app">
      <h1>{treino.nome}</h1>

      {treino.exercicios.map((exId) => (
        <section key={exId} className="cartao exercicio">
          <h2 className="nome-exercicio">{nomes[exId]}</h2>

          {series.map((s, i) => {
            if (s.exercicioId !== exId) return null
            const numero = (i % NUM_SERIES) + 1
            return (
              <div key={i} className="linha-serie">
                <span>Série {numero}</span>
                <input
                  type="number"
                  inputMode="decimal"
                  placeholder="kg"
                  aria-label={`Carga em quilos, série ${numero}, ${nomes[exId]}`}
                  value={s.carga}
                  onChange={(e) => atualizar(i, 'carga', e.target.value)}
                />
                <input
                  type="number"
                  inputMode="numeric"
                  placeholder="reps"
                  aria-label={`Repetições, série ${numero}, ${nomes[exId]}`}
                  value={s.reps}
                  onChange={(e) => atualizar(i, 'reps', e.target.value)}
                />
                <input
                  type="checkbox"
                  aria-label={`Série ${numero} feita, ${nomes[exId]}`}
                  checked={s.feita}
                  onChange={(e) => atualizar(i, 'feita', e.target.checked)}
                />
              </div>
            )
          })}
        </section>
      ))}

      <button className="btn-primario" data-haptic="forte" onClick={() => onTerminar(series)}>
        Terminar treino
      </button>
    </main>
  )
}

export default TreinoAtivo
