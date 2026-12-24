// Datas em texto "AAAA-MM-DD", na hora local do telemóvel. As semanas começam à segunda-feira.

const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const DIAS_LONGOS = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
]

export function hojeISO(agora = new Date()) {
  const ano = agora.getFullYear()
  const mes = String(agora.getMonth() + 1).padStart(2, '0')
  const dia = String(agora.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

function partes(iso) {
  const [ano, mes, dia] = iso.split('-').map(Number)
  return { ano, mes, dia }
}

// Meio-dia, para a mudança de hora de verão nunca mudar o dia
function paraData(iso) {
  const { ano, mes, dia } = partes(iso)
  return new Date(ano, mes - 1, dia, 12)
}

export function somarDias(iso, n) {
  const data = paraData(iso)
  data.setDate(data.getDate() + n)
  return hojeISO(data)
}

export function inicioDaSemana(iso) {
  const desdeSegunda = (paraData(iso).getDay() + 6) % 7
  return somarDias(iso, -desdeSegunda)
}

export function diasDaSemana(inicio) {
  return Array.from({ length: 7 }, (_, i) => somarDias(inicio, i))
}

export function diaCurto(iso) {
  return DIAS_CURTOS[paraData(iso).getDay()]
}

export function diaDoMes(iso) {
  return String(partes(iso).dia)
}

export function dataCurta(iso) {
  const { mes, dia } = partes(iso)
  return `${String(dia).padStart(2, '0')}/${String(mes).padStart(2, '0')}`
}

export function rotuloSemana(inicio) {
  return `${dataCurta(inicio)} a ${dataCurta(somarDias(inicio, 6))}`
}

// "Hoje", "Amanhã", "Ontem" ou, por exemplo, "Seg, 25/12"
export function rotuloData(iso, hoje = hojeISO()) {
  if (iso === hoje) return 'Hoje'
  if (iso === somarDias(hoje, 1)) return 'Amanhã'
  if (iso === somarDias(hoje, -1)) return 'Ontem'
  return `${diaCurto(iso)}, ${dataCurta(iso)}`
}

// "Segunda-feira, 22/12"
export function diaCompleto(iso) {
  return `${DIAS_LONGOS[paraData(iso).getDay()]}, ${dataCurta(iso)}`
}

// Quando se regista um treino de outro dia, fica guardado a meio desse dia.
// Se for de hoje, fica com a hora de agora.
export function isoDaSessao(dia, hoje = hojeISO()) {
  if (dia === hoje) return new Date().toISOString()
  return paraData(dia).toISOString()
}