import { useState } from 'react'

function NotaExercicio({ texto, exercicio, onChange }) {
  const [aberta, setAberta] = useState(texto !== '')

  if (!aberta) {
    return (
      <button type="button" className="btn-nota" onClick={() => setAberta(true)}>
        Adicionar nota
      </button>
    )
  }

  return (
    <div className="nota">
      <span className="nota-titulo">Nota</span>
      <textarea
        rows={2}
        maxLength={200}
        placeholder="Ex.: ombro a incomodar, subir 2,5 kg"
        aria-label={`Nota sobre ${exercicio}`}
        value={texto}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => {
          if (texto.trim() === '') setAberta(false)
        }}
      />
    </div>
  )
}

export default NotaExercicio