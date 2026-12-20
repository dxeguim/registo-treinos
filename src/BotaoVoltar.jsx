import { ArrowLeft } from 'lucide-react'

function BotaoVoltar({ onClick }) {
  return (
    <div className="barra-topo">
      <button type="button" className="btn-voltar" aria-label="Voltar" onClick={onClick}>
        <ArrowLeft size={24} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  )
}

export default BotaoVoltar