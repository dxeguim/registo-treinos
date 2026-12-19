import { useEffect } from 'react'
import { Trophy } from 'lucide-react'
import { haptic } from './haptics'

function arredondar(n) {
  return Math.round(n * 100) / 100
}

function ResumoTreino({ resumo, onConcluir }) {
  useEffect(() => {
    haptic(true)
  }, [])

  return (
    <main className="app">
      <div className="resumo-topo">
        <Trophy size={48} strokeWidth={1.5} aria-hidden="true" />
        <h1>{resumo.recordes.length === 1 ? 'Novo recorde' : 'Novos recordes'}</h1>
      </div>
      <p className="vazio">
        Treino terminado: {resumo.nome}, {resumo.series === 1 ? '1 série feita' : `${resumo.series} séries feitas`}
      </p>

      <ul className="lista lista-recordes">
        {resumo.recordes.map((r) => (
          <li key={r.exercicioId} className="cartao cartao-recorde">
            <strong className="nome-recorde">{r.nome}</strong>
            <span className="carga-recorde">{r.carga} kg</span>
            <span className="detalhe-recorde">
              Antes: {r.anterior} kg, mais {arredondar(r.carga - r.anterior)} kg
            </span>
          </li>
        ))}
      </ul>

      <div className="acoes">
        <button className="btn-primario" onClick={onConcluir}>
          Concluir
        </button>
      </div>
    </main>
  )
}

export default ResumoTreino