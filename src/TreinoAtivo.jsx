import { useState, useEffect, useRef } from 'react'
import { Minus, Plus } from 'lucide-react'
import BotaoVoltar from './BotaoVoltar'
import ConfirmarTreino from './ConfirmarTreino'
import NotaExercicio from './NotaExercicio'
import { ultimaVez, antesDoDia } from './calculos'

const MAX_SERIES = 10

function assinatura(series) {
  return JSON.stringify(series.map((s) => [s.exercicioId, s.carga, s.reps, s.feita]))
}

// Começa com os valores da última vez (ou do treino que se está a repetir), ainda por confirmar
function montarSeries(treino, anteriores, preenchido) {
  return treino.exercicios.flatMap(({ exercicioId, series: total }) => {
    const ultima = preenchido ? null : ultimaVez(anteriores, exercicioId)
    return Array.from({ length: total }, (_, k) => {
      let origem = null
      if (preenchido) origem = preenchido[`${exercicioId}:${k + 1}`] ?? null
      else if (ultima) origem = ultima[Math.min(k, ultima.length - 1)]
      return {
        exercicioId,
        numero: k + 1,
        carga: origem ? String(origem.carga ?? '') : '',
        reps: origem ? String(origem.reps ?? '') : '',
        feita: false,
      }
    })
  })
}

function todasIguais(lista) {
  return lista.every((s) => s.carga === lista[0].carga && s.reps === lista[0].reps)
}

function TreinoAtivo({
  treino,
  sessoes,
  nomeDe,
  preenchido,
  notas,
  onNota,
  hoje,
  diaInicial,
  onTerminar,
  onSair,
  onDados,
}) {
  const [serieInicial] = useState(() =>
    montarSeries(treino, antesDoDia(sessoes, diaInicial, hoje), preenchido)
  )
  const [series, setSeries] = useState(serieInicial)
  // Um exercício abre no modo rápido, a não ser que as séries de partida sejam diferentes entre si
  const [modos, setModos] = useState(() =>
    Object.fromEntries(
      treino.exercicios.map(({ exercicioId }) => [
        exercicioId,
        todasIguais(serieInicial.filter((s) => s.exercicioId === exercicioId)) ? 'rapido' : 'detalhado',
      ])
    )
  )
  const [dia, setDia] = useState(diaInicial)
  const [aConfirmar, setAConfirmar] = useState(false)
  const [erro, setErro] = useState('')
  const inicial = useRef({ assinatura: assinatura(serieInicial), dia: diaInicial })

  const anteriores = antesDoDia(sessoes, dia, hoje)
  const haAnterior = treino.exercicios.some((e) => ultimaVez(anteriores, e.exercicioId))

  // Avisa a App se já há alguma coisa mudada, para pedir confirmação ao sair
  useEffect(() => {
    onDados(assinatura(series) !== inicial.current.assinatura || dia !== inicial.current.dia)
    return () => onDados(false)
  }, [series, dia, onDados])

  function seriesDe(id) {
    return series.filter((s) => s.exercicioId === id)
  }

  function trocarSeriesDe(id, novas) {
    setSeries(
      treino.exercicios.flatMap((e) => (e.exercicioId === id ? novas : seriesDe(e.exercicioId)))
    )
    if (erro) setErro('')
  }

  // Escrever um valor conta como "fiz"
  function atualizar(indice, campo, valor) {
    setSeries(
      series.map((s, i) => {
        if (i !== indice) return s
        const nova = { ...s, [campo]: valor }
        if (campo !== 'feita' && valor !== '') nova.feita = true
        return nova
      })
    )
    if (erro) setErro('')
  }

  function editarRapido(id, campo, valor) {
    trocarSeriesDe(
      id,
      seriesDe(id).map((s) => ({ ...s, [campo]: valor, feita: valor !== '' ? true : s.feita }))
    )
  }

  function marcarExercicio(id, feita) {
    trocarSeriesDe(id, seriesDe(id).map((s) => ({ ...s, feita })))
  }

  function mudarNumeroDeSeries(id, diferenca) {
    const atuais = seriesDe(id)
    const alvo = Math.min(MAX_SERIES, Math.max(1, atuais.length + diferenca))
    if (alvo === atuais.length) return
    if (alvo > atuais.length) {
      const modelo = atuais[atuais.length - 1]
      const extra = Array.from({ length: alvo - atuais.length }, (_, k) => ({
        ...modelo,
        numero: atuais.length + k + 1,
      }))
      trocarSeriesDe(id, [...atuais, ...extra])
    } else {
      trocarSeriesDe(id, atuais.slice(0, alvo))
    }
  }

  // Copia a última vez para todos os exercícios que já foram feitos antes
  function igualUltimaVez() {
    const novosModos = { ...modos }
    const novas = treino.exercicios.flatMap(({ exercicioId }) => {
      const deste = seriesDe(exercicioId)
      const ultima = ultimaVez(anteriores, exercicioId)
      if (!ultima) return deste
      const preenchidas = deste.map((s, k) => {
        const origem = ultima[Math.min(k, ultima.length - 1)]
        return {
          ...s,
          carga: String(origem.carga ?? ''),
          reps: String(origem.reps ?? ''),
          feita: true,
        }
      })
      if (!todasIguais(preenchidas)) novosModos[exercicioId] = 'detalhado'
      return preenchidas
    })
    setSeries(novas)
    setModos(novosModos)
    setErro('')
  }

  function pedirConfirmacao() {
    if (!dia) {
      setErro('Escolhe o dia do treino.')
      return
    }
    if (dia > hoje) {
      setErro('Esse dia ainda não chegou. Escolhe hoje ou um dia que já passou.')
      return
    }
    if (!series.some((s) => s.feita)) {
      setErro('Marca pelo menos um exercício como feito para guardar o treino.')
      return
    }
    setErro('')
    setAConfirmar(true)
  }

  if (aConfirmar) {
    return (
      <ConfirmarTreino
        nome={treino.nome}
        series={series.filter((s) => s.feita)}
        dia={dia}
        hoje={hoje}
        nomeDe={nomeDe}
        onConfirmar={() => onTerminar(series, dia)}
        onVoltar={() => setAConfirmar(false)}
      />
    )
  }

  return (
    <main className="app">
      <BotaoVoltar onClick={onSair} />
      <h1>{treino.nome}</h1>
      <p className="vazio">Regista o que fizeste.</p>

      <label className="rotulo espaco-cima" htmlFor="dia-treino">Dia do treino</label>
      <input
        id="dia-treino"
        className="campo-texto"
        type="date"
        max={hoje}
        value={dia}
        onChange={(e) => {
          setDia(e.target.value)
          if (erro) setErro('')
        }}
      />

      {haAnterior && (
        <button type="button" className="btn-secundario largo espaco-cima" onClick={igualUltimaVez}>
          Fiz igual à última vez
        </button>
      )}

      <div className="espaco-cima">
        {treino.exercicios.map(({ exercicioId }) => {
          const nome = nomeDe(exercicioId)
          const deste = seriesDe(exercicioId)
          const primeira = deste[0]
          const ultima = ultimaVez(anteriores, exercicioId)
          const rapido = modos[exercicioId] === 'rapido'
          return (
            <section key={exercicioId} className="cartao exercicio">
              <h2 className="nome-exercicio">{nome}</h2>
              {ultima && (
                <p className="ultima-vez">
                  Última vez: {ultima.map((s) => `${s.carga || 0} kg x ${s.reps || 0}`).join(', ')}
                </p>
              )}

              <NotaExercicio
                texto={notas[exercicioId] ?? ''}
                exercicio={nome}
                onChange={(texto) => onNota(exercicioId, texto)}
              />

              {rapido ? (
                <div className="rapido">
                  <div className="item-series">
                    <span>Séries</span>
                    <button
                      type="button"
                      className="btn-icone"
                      aria-label={`Menos uma série, ${nome}`}
                      disabled={deste.length <= 1}
                      onClick={() => mudarNumeroDeSeries(exercicioId, -1)}
                    >
                      <Minus size={20} strokeWidth={1.75} aria-hidden="true" />
                    </button>
                    <span className="valor-series" aria-label={`${deste.length} séries`}>
                      {deste.length}
                    </span>
                    <button
                      type="button"
                      className="btn-icone"
                      aria-label={`Mais uma série, ${nome}`}
                      disabled={deste.length >= MAX_SERIES}
                      onClick={() => mudarNumeroDeSeries(exercicioId, 1)}
                    >
                      <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="rapido-campos">
                    <label className="campo-rapido">
                      <span>Repetições</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        placeholder="reps"
                        aria-label={`Repetições, ${nome}`}
                        value={primeira.reps}
                        onChange={(e) => editarRapido(exercicioId, 'reps', e.target.value)}
                      />
                    </label>
                    <label className="campo-rapido">
                      <span>Carga (kg)</span>
                      <input
                        type="number"
                        inputMode="decimal"
                        placeholder="kg"
                        aria-label={`Carga em quilos, ${nome}`}
                        value={primeira.carga}
                        onChange={(e) => editarRapido(exercicioId, 'carga', e.target.value)}
                      />
                    </label>
                  </div>

                  <div className="rapido-rodape">
                    <label className="linha-feito">
                      <input
                        type="checkbox"
                        aria-label={`Feito, ${nome}`}
                        checked={deste.every((s) => s.feita)}
                        onChange={(e) => marcarExercicio(exercicioId, e.target.checked)}
                      />
                      <span>Fiz este exercício</span>
                    </label>
                    <button
                      type="button"
                      className="btn-nota"
                      aria-label={`Detalhar séries, ${nome}`}
                      onClick={() => setModos({ ...modos, [exercicioId]: 'detalhado' })}
                    >
                      Detalhar séries
                    </button>
                  </div>
                </div>
              ) : (
                series.map((s, i) => {
                  if (s.exercicioId !== exercicioId) return null
                  return (
                    <div key={i} className="linha-serie">
                      <span>Série {s.numero}</span>
                      <input
                        type="number"
                        inputMode="decimal"
                        placeholder="kg"
                        aria-label={`Carga em quilos, série ${s.numero}, ${nome}`}
                        value={s.carga}
                        onChange={(e) => atualizar(i, 'carga', e.target.value)}
                      />
                      <input
                        type="number"
                        inputMode="numeric"
                        placeholder="reps"
                        aria-label={`Repetições, série ${s.numero}, ${nome}`}
                        value={s.reps}
                        onChange={(e) => atualizar(i, 'reps', e.target.value)}
                      />
                      <input
                        type="checkbox"
                        aria-label={`Série ${s.numero} feita, ${nome}`}
                        checked={s.feita}
                        onChange={(e) => atualizar(i, 'feita', e.target.checked)}
                      />
                    </div>
                  )
                })
              )}
            </section>
          )
        })}
      </div>

      {erro && <p className="erro" role="alert">{erro}</p>}

      <button className="btn-primario" data-haptic="forte" onClick={pedirConfirmacao}>
        Rever e confirmar
      </button>
    </main>
  )
}

export default TreinoAtivo