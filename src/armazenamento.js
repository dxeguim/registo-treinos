// Ler e guardar dados no telemóvel (localStorage), sem rebentar se algo estiver estragado.

export function ler(chave, valido, porDefeito) {
  try {
    const bruto = localStorage.getItem(chave)
    if (bruto === null) return porDefeito
    const valor = JSON.parse(bruto)
    return valido(valor) ? valor : porDefeito
  } catch {
    return porDefeito
  }
}

export function guardar(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor))
  } catch {
    // armazenamento cheio ou bloqueado, ignora
  }
}

export function novoId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

export const sessoesValidas = (v) => Array.isArray(v)

export const exerciciosValidos = (v) =>
  Array.isArray(v) &&
  v.every((e) => e && typeof e.id === 'string' && typeof e.nome === 'string')

export const treinosValidos = (v) =>
  Array.isArray(v) &&
  v.every(
    (t) =>
      t &&
      typeof t.id === 'string' &&
      typeof t.nome === 'string' &&
      Array.isArray(t.exercicios) &&
      t.exercicios.every(
        (x) => x && typeof x.exercicioId === 'string' && Number.isInteger(x.series) && x.series >= 1
      )
  )

export const planoValido = (v) =>
  Array.isArray(v) &&
  v.every(
    (p) =>
      p &&
      typeof p.id === 'string' &&
      typeof p.treinoId === 'string' &&
      typeof p.nome === 'string' &&
      typeof p.data === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(p.data) &&
      typeof p.feito === 'boolean'
  )