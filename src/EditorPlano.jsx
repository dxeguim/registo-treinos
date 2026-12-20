import { useState } from 'react'
import BotaoVoltar from './BotaoVoltar'

function EditorPlano({ treinos, plano, hoje, onGuardar, onCancelar }) {
  const [treinoId, setTreinoId] = useState(treinos.length > 0 ? treinos[0].id : '')
  const [data, setData] = useState(hoje)
  const [erro, setErro] = useState('')

  function guardar() {
    if (!treinoId) {
      setErro('Escolhe um treino.')
      return
    }
    if (!data) {
      setErro('Escolhe um dia.')
      return
    }
    if (data < hoje) {
      setErro('Escolhe hoje ou um dia a seguir.')
      return
    }
    if (plano.some((p) => p.treinoId === treinoId && p.data === data && !p.feito)) {
      setErro('Esse treino já está planeado para esse dia.')
      return
    }
    onGuardar({ treinoId, data })
  }

  return (
    <main className="app">
      <BotaoVoltar onClick={onCancelar} />
      <h1>Planear treino</h1>

      {treinos.length === 0 ? (
        <p className="vazio">Primeiro cria um treino na página Início.</p>
      ) : (
        <>
          <label className="rotulo" htmlFor="plano-treino">Treino</label>
          <select
            id="plano-treino"
            className="seletor"
            value={treinoId}
            onChange={(e) => setTreinoId(e.target.value)}
          >
            {treinos.map((t) => (
              <option key={t.id} value={t.id}>{t.nome}</option>
            ))}
          </select>

          <label className="rotulo" htmlFor="plano-dia">Dia</label>
          <input
            id="plano-dia"
            className="campo-texto"
            type="date"
            min={hoje}
            value={data}
            onChange={(e) => setData(e.target.value)}
          />

          {erro && <p className="erro" role="alert">{erro}</p>}

          <div className="acoes">
            <button type="button" className="btn-primario" data-haptic="forte" onClick={guardar}>
              Guardar no plano
            </button>
            <button type="button" className="btn-secundario largo" onClick={onCancelar}>
              Cancelar
            </button>
          </div>
        </>
      )}
    </main>
  )
}

export default EditorPlano