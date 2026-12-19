import { useState } from 'react'
import { ultimaVez } from './calculos'

function TreinoAtivo({ treino, sessoes, nomeDe, temporizador, onTerminar }) {
  const [series, setSeries] = useState(() =>
    treino.exercicios.flatMap(({ exercicioId, series: total }) =>
      Array.from({ length: total }, (_, k) => ({
        exercicioId,
        numero: k + 1,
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

      <div className="temporizador-fixo">{temporizador}</div>

      {treino.exercicios.map(({ exercicioId }) => {
        const anterior = ultimaVez(sessoes, exercicioId)
        return (
          <section key={exercicioId} className="cartao exercicio">
            <h2 className="nome-exercicio">{nomeDe(exercicioId)}</h2>
            {anterior && (
              <p className="ultima-vez">
                Última vez: {anterior.map((s) => `${s.carga || 0} kg x ${s.reps || 0}`).join(', ')}
              </p>
            )}

            {series.map((s, i) => {
              if (s.exercicioId !== exercicioId) return null
              return (
                <div key={i} className="linha-serie">
                  <span>Série {s.numero}</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    placeholder="kg"
                    aria-label={`Carga em quilos, série ${s.numero}, ${nomeDe(exercicioId)}`}
                    value={s.carga}
                    onChange={(e) => atualizar(i, 'carga', e.target.value)}
                  />
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="reps"
                    aria-label={`Repetições, série ${s.numero}, ${nomeDe(exercicioId)}`}
                    value={s.reps}
                    onChange={(e) => atualizar(i, 'reps', e.target.value)}
                  />
                  <input
                    type="checkbox"
                    aria-label={`Série ${s.numero} feita, ${nomeDe(exercicioId)}`}
                    checked={s.feita}
                    onChange={(e) => atualizar(i, 'feita', e.target.checked)}
                  />
                </div>
              )
            })}
          </section>
        )
      })}

      <button className="btn-primario" data-haptic="forte" onClick={() => onTerminar(series)}>
        Terminar treino
      </button>
    </main>
  )
}

export default TreinoAtivo