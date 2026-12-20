import { useState } from 'react'
import { X } from 'lucide-react'
import BotaoVoltar from './BotaoVoltar'

function EditorSessao({ sessao, nomeDe, onGuardar, onCancelar }) {
  const [series, setSeries] = useState(sessao.series)
  const [erro, setErro] = useState('')

  function mudar(indice, campo, valor) {
    setSeries(series.map((s, i) => (i === indice ? { ...s, [campo]: valor } : s)))
  }

  function remover(indice) {
    setSeries(series.filter((_, i) => i !== indice))
    setErro('')
  }

  function guardar() {
    if (series.length === 0) {
      setErro('Tem de ficar pelo menos uma série. Para tirar o treino todo, apaga-o no histórico.')
      return
    }
    onGuardar({ ...sessao, series })
  }

  const grupos = []
  series.forEach((serie, indice) => {
    let grupo = grupos.find((g) => g.exercicioId === serie.exercicioId)
    if (!grupo) {
      grupo = { exercicioId: serie.exercicioId, itens: [] }
      grupos.push(grupo)
    }
    grupo.itens.push({ serie, indice })
  })

  return (
    <main className="app">
      <BotaoVoltar onClick={onCancelar} />
      <h1>Editar treino feito</h1>
      <p className="vazio">
        {sessao.nome}, {new Date(sessao.data).toLocaleDateString('pt-PT')}
      </p>

      {grupos.map((grupo) => (
        <section key={grupo.exercicioId} className="cartao exercicio">
          <h2 className="nome-exercicio">{nomeDe(grupo.exercicioId)}</h2>
          {grupo.itens.map(({ serie, indice }, posicao) => (
            <div key={indice} className="linha-edicao">
              <span>Série {posicao + 1}</span>
              <input
                type="number"
                inputMode="decimal"
                placeholder="kg"
                aria-label={`Carga em quilos, série ${posicao + 1}, ${nomeDe(grupo.exercicioId)}`}
                value={serie.carga ?? ''}
                onChange={(e) => mudar(indice, 'carga', e.target.value)}
              />
              <input
                type="number"
                inputMode="numeric"
                placeholder="reps"
                aria-label={`Repetições, série ${posicao + 1}, ${nomeDe(grupo.exercicioId)}`}
                value={serie.reps ?? ''}
                onChange={(e) => mudar(indice, 'reps', e.target.value)}
              />
              <button
                type="button"
                className="btn-icone"
                aria-label={`Remover série ${posicao + 1}, ${nomeDe(grupo.exercicioId)}`}
                onClick={() => remover(indice)}
              >
                <X size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          ))}
        </section>
      ))}

      {erro && <p className="erro" role="alert">{erro}</p>}

      <div className="acoes">
        <button type="button" className="btn-primario" data-haptic="forte" onClick={guardar}>
          Guardar alterações
        </button>
        <button type="button" className="btn-secundario largo" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </main>
  )
}

export default EditorSessao