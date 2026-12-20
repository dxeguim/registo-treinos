// Datas em texto "AAAA-MM-DD", na hora local do telemóvel.

export function hojeISO(agora = new Date()) {
  const ano = agora.getFullYear()
  const mes = String(agora.getMonth() + 1).padStart(2, '0')
  const dia = String(agora.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

function paraUTC(iso) {
  const [ano, mes, dia] = iso.split('-').map(Number)
  return Date.UTC(ano, mes - 1, dia)
}

// "Hoje", "Amanhã", "Ontem" ou, por exemplo, "sex., 25/12"
export function rotuloData(iso, hoje = hojeISO()) {
  const dias = Math.round((paraUTC(iso) - paraUTC(hoje)) / 86400000)
  if (dias === 0) return 'Hoje'
  if (dias === 1) return 'Amanhã'
  if (dias === -1) return 'Ontem'
  const [ano, mes, dia] = iso.split('-').map(Number)
  return new Date(ano, mes - 1, dia).toLocaleDateString('pt-PT', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
  })
}