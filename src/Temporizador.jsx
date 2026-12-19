import { useState, useLayoutEffect } from 'react'

const PREDEFINICOES = [30, 60, 90, 120]
const MAXIMO = 3599

function formatar(segundos) {
  const minutos = Math.floor(segundos / 60)
  const resto = segundos % 60
  return `${minutos}:${String(resto).padStart(2, '0')}`
}

function Temporizador({ estado, duracao, fim, restante, onDuracao, onIniciar, onPausar, onParar }) {
  const [agora, setAgora] = useState(() => Date.now())
  const [texto, setTexto] = useState(String(duracao))

  // Atualiza o ecrã enquanto conta. O tempo vem sempre da hora de fim,
  // por isso continua certo mesmo que o browser abrande o relógio.
  useLayoutEffect(() => {
    if (estado !== 'a-contar') return undefined
    const atualizar = () => setAgora(Date.now())
    atualizar()
    const id = setInterval(atualizar, 250)
    return () => clearInterval(id)
  }, [estado])

  let segundos = duracao
  if (estado === 'a-contar') segundos = Math.max(0, Math.ceil((fim - agora) / 1000))
  if (estado === 'pausado') segundos = restante
  if (estado === 'terminado') segundos = 0

  const aEditar = estado === 'parado' || estado === 'terminado'

  function escolher(valor) {
    setTexto(String(valor))
    onDuracao(valor)
  }

  function aoEscrever(e) {
    const bruto = e.target.value
    setTexto(bruto)
    const n = Number(bruto)
    if (Number.isInteger(n) && n >= 1) onDuracao(Math.min(n, MAXIMO))
  }

  return (
    <section className="temporizador" aria-label="Temporizador">
      <div className="temporizador-topo">
        <strong className="temporizador-tempo" role="timer" aria-label="Tempo restante">
          {formatar(segundos)}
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
        {estado === 'terminado' && (
          <button type="button" className="btn-secundario" onClick={onIniciar}>
            Repetir
          </button>
        )}
        {estado !== 'parado' && (
          <button type="button" className="btn-secundario" onClick={onParar}>
            Parar
          </button>
        )}
      </div>

      {estado === 'terminado' && (
        <p className="temporizador-aviso" role="status">
          Terminou
        </p>
      )}

      {aEditar && (
        <div className="temporizador-opcoes">
          {PREDEFINICOES.map((n) => (
            <button
              key={n}
              type="button"
              className={n === duracao ? 'btn-secundario escolhido' : 'btn-secundario'}
              aria-pressed={n === duracao}
              onClick={() => escolher(n)}
            >
              {n} s
            </button>
          ))}
          <label className="campo-segundos">
            <span>Segundos</span>
            <input
              type="number"
              inputMode="numeric"
              min="1"
              max={MAXIMO}
              value={texto}
              onChange={aoEscrever}
              onBlur={() => setTexto(String(duracao))}
            />
          </label>
        </div>
      )}
    </section>
  )
}

export default Temporizador