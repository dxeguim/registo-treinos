import { useState, useLayoutEffect } from 'react'

function formatar(milissegundos) {
  const decimas = Math.floor(milissegundos / 100)
  const d = decimas % 10
  const segundos = Math.floor(decimas / 10) % 60
  const minutos = Math.floor(decimas / 600)
  return `${minutos}:${String(segundos).padStart(2, '0')}.${d}`
}

function Cronometro({ estado, inicio, acumulado, onIniciar, onPausar, onZerar }) {
  const [agora, setAgora] = useState(() => Date.now())

  // Enquanto conta, atualiza o ecrã. O valor vem sempre da hora de início,
  // por isso continua certo mesmo que o browser abrande o relógio.
  useLayoutEffect(() => {
    if (estado !== 'a-contar') return undefined
    const atualizar = () => setAgora(Date.now())
    atualizar()
    const id = setInterval(atualizar, 100)
    return () => clearInterval(id)
  }, [estado])

  const decorrido = estado === 'a-contar' ? acumulado + Math.max(0, agora - inicio) : acumulado

  return (
    <section className="temporizador" aria-label="Cronómetro">
      <div className="temporizador-topo">
        <strong className="temporizador-tempo" role="timer" aria-label="Tempo decorrido">
          {formatar(decorrido)}
        </strong>

        {estado === 'parado' && (
          <button type="button" className="btn-secundario" onClick={onIniciar}>
            Iniciar
          </button>
        )}
        {estado === 'a-contar' && (
          <button type="button" className="btn-secundario" onClick={onPausar}>
            Pausar
          </button>
        )}
        {estado === 'pausado' && (
          <button type="button" className="btn-secundario" onClick={onIniciar}>
            Continuar
          </button>
        )}
        {estado !== 'parado' && (
          <button type="button" className="btn-secundario" onClick={onZerar}>
            Zerar
          </button>
        )}
      </div>
    </section>
  )
}

export default Cronometro