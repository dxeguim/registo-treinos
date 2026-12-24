// Contas pequenas usadas em vários ecrãs.

import { hojeISO, isoDaSessao } from './datas'

// Séries do treino mais recente em que este exercício foi feito (ou null).
export function ultimaVez(sessoes, exercicioId) {
  for (const sessao of sessoes) {
    const series = sessao.series.filter(
      (s) => s.exercicioId === exercicioId && (s.carga !== '' || s.reps !== '')
    )
    if (series.length > 0) return series
  }
  return null
}

function cargaEmNumero(serie) {
  const n = Number(serie.carga)
  return Number.isFinite(n) && n > 0 ? n : 0
}

// Maior carga já registada neste exercício (0 se nunca foi feito).
export function melhorCarga(sessoes, exercicioId) {
  let melhor = 0
  for (const sessao of sessoes) {
    for (const serie of sessao.series) {
      if (serie.exercicioId === exercicioId) melhor = Math.max(melhor, cargaEmNumero(serie))
    }
  }
  return melhor
}

// Exercícios em que a carga deste treino passou o melhor de antes.
// A primeira vez que se faz um exercício não conta como recorde.
export function encontrarRecordes(sessoesAnteriores, seriesFeitas, nomeDe) {
  const maximos = {}
  for (const serie of seriesFeitas) {
    const carga = cargaEmNumero(serie)
    if (carga > (maximos[serie.exercicioId] ?? 0)) maximos[serie.exercicioId] = carga
  }
  return Object.entries(maximos)
    .map(([exercicioId, carga]) => ({
      exercicioId,
      nome: nomeDe(exercicioId),
      carga,
      anterior: melhorCarga(sessoesAnteriores, exercicioId),
    }))
    .filter((r) => r.anterior > 0 && r.carga > r.anterior)
}

// Transforma um treino já feito num treino para repetir: os mesmos exercícios,
// o mesmo número de séries, e as cargas e repetições de partida.
export function treinoDeSessao(sessao) {
  const ordem = []
  const contagem = {}
  const preenchido = {}
  for (const serie of sessao.series) {
    const id = serie.exercicioId
    if (!contagem[id]) {
      contagem[id] = 0
      ordem.push(id)
    }
    contagem[id] += 1
    preenchido[`${id}:${contagem[id]}`] = {
      carga: String(serie.carga ?? ''),
      reps: String(serie.reps ?? ''),
    }
  }
  return {
    treino: {
      id: String(sessao.treinoId),
      nome: sessao.nome,
      exercicios: ordem.map((id) => ({ exercicioId: id, series: Math.min(contagem[id], 10) })),
    },
    preenchido,
  }
}

// Mais recentes primeiro (por data e, se for igual, pela ordem em que foram registados)
export function ordenarSessoes(sessoes) {
  return [...sessoes].sort((a, b) => {
    if (a.data !== b.data) return a.data < b.data ? 1 : -1
    return Number(b.id) - Number(a.id)
  })
}

// Os treinos feitos antes do treino que se está a registar (formato do dia: AAAA-MM-DD).
// Se o dia for hoje, contam também os de hoje que já foram feitos mais cedo.
export function antesDoDia(sessoes, dia, hoje = hojeISO()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dia)) return []
  const limite = isoDaSessao(dia, hoje)
  return sessoes.filter((s) => s.data < limite)
}