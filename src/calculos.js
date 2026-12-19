// Contas pequenas usadas em vários ecrãs.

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