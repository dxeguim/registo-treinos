import { useState, useEffect, useRef } from 'react'
import BotaoVoltar from './BotaoVoltar'
import ConfirmarTreino from './ConfirmarTreino'
import NotaExercicio from './NotaExercicio'
import { ultimaVez } from './calculos'

function TreinoAtivo({
  treino,
  sessoes,
  nomeDe,
  preenchido,
  notas,
  onNota,
  temporizador,
  onTerminar,
  onSair,
  onDados,
}) {
  const [series, setSeries] = useState(() =>
    treino.exercicios.flatMap(({ exercicioId, series: total }) =>
      Array.from({ length: total }, (_, k) => {
        const antes = preenchido ? preenchido[`${exercicioId}:${k + 1}`] : null
        return {
          exercicioId,
          numero: k + 1,
          carga: antes ? antes.carga : '',
          reps: antes ? antes.reps : '',
          feita: false,
        }
      })
    )
  )
  const inicial = useRef(series)

  const [aConfirmar, setAConfirmar] = useState(false)
  const [erro, setErro] = useState('')

  // Avisa a App se já há alguma coisa registada, para pedir confirmação ao sair
  useEffect(() => {
    onDados(
      series.some(
        (s, i) =>
          s.feita || s.carga !== inicial.current[i].carga || s.reps !== inicial.current[i].reps
      )
    )
    return () => onDados(false)
  }, [series, onDados])

  function atualizar(indice, campo, valor) {
    setSeries(series.map((s, i) => (i === indice ? { ...s, [campo]: valor } : s)))
    if (erro) setErro('')
  }

  function pedirConfirmacao() {
    if (!series.some((s) => s.feita)) {
      setErro('Marca pelo menos uma série como feita para guardar o treino.')
      return
    }
    setAConfirmar(true)
  }

  if (aConfirmar) {
    return (
      <ConfirmarTreino
        nome={treino.nome}
        series={series.filter((s) => s.feita)}
        nomeDe={nomeDe}
        onConfirmar={() => onTerminar(series)}
        onVoltar={() => setAConfirmar(false)}
      />
    )
  }

  return (
    <main className="app">
      <BotaoVoltar onClick={onSair} />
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

            <NotaExercicio
              texto={notas[exercicioId] ?? ''}
              exercicio={nomeDe(exercicioId)}
              onChange={(texto) => onNota(exercicioId, texto)}
            />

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

      {erro && <p className="erro" role="alert">{erro}</p>}

      <button className="btn-primario" data-haptic="forte" onClick={pedirConfirmacao}>
        Terminar treino
      </button>
    </main>
  )
}

export default TreinoAtivo