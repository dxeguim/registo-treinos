import { Check } from 'lucide-react'
import { rotuloData } from './datas'

function Plano({ plano, treinos, hoje, onPlanear, onComecar, onRemover }) {
  const porFazer = plano.filter((p) => !p.feito).sort((a, b) => a.data.localeCompare(b.data))
  const feitos = plano.filter((p) => p.feito).sort((a, b) => b.data.localeCompare(a.data))

  return (
    <>
      <h1>Plano</h1>
      <button className="btn-primario" onClick={onPlanear}>
        Planear treino
      </button>

      <h2>Por fazer</h2>
      {porFazer.length === 0 ? (
        <p className="vazio">Ainda não há nada planeado.</p>
      ) : (
        <ul className="lista">
          {porFazer.map((p) => {
            const treino = treinos.find((t) => t.id === p.treinoId)
            const emAtraso = p.data < hoje
            return (
              <li key={p.id} className="cartao">
                <strong>{p.nome}</strong>
                <span className={emAtraso ? 'texto-atraso' : undefined}>
                  {emAtraso ? `Em atraso, ${rotuloData(p.data, hoje)}` : rotuloData(p.data, hoje)}
                </span>
                <div className="acoes-linha">
                  <button
                    className="btn-secundario"
                    disabled={!treino}
                    aria-label={`Começar ${p.nome}`}
                    onClick={() => onComecar(p, treino)}
                  >
                    Começar
                  </button>
                  <button
                    className="btn-apagar"
                    aria-label={`Remover ${p.nome} do plano`}
                    onClick={() => {
                      if (window.confirm('Remover do plano?')) onRemover(p.id)
                    }}
                  >
                    Remover
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {feitos.length > 0 && (
        <>
          <h2>Feitos</h2>
          <ul className="lista">
            {feitos.map((p) => (
              <li key={p.id} className="cartao">
                <strong>{p.nome}</strong>
                <span className="etiqueta-feito">
                  <Check size={18} strokeWidth={2} aria-hidden="true" />
                  Feito
                </span>
                <span>{rotuloData(p.data, hoje)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}

export default Plano