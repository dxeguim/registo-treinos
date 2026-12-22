import { useState } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import BotaoVoltar from './BotaoVoltar'
import { novoId } from './armazenamento'

const MAX_SERIES = 10

function EditorTreino({
  treino,
  biblioteca,
  nomeDe,
  plano,
  hoje,
  onCriarExercicio,
  onGuardar,
  onApagar,
  onCancelar,
}) {
  const [nome, setNome] = useState(treino ? treino.nome : '')
  const [itens, setItens] = useState(treino ? treino.exercicios : [])
  const [escolha, setEscolha] = useState('')
  const [novoNome, setNovoNome] = useState('')
  const [dia, setDia] = useState(hoje)
  const [hora, setHora] = useState('')
  const [erro, setErro] = useState('')

  const disponiveis = biblioteca.filter((e) => !itens.some((i) => i.exercicioId === e.id))

  function adicionar(id) {
    if (!id || itens.some((i) => i.exercicioId === id)) return
    setItens([...itens, { exercicioId: id, series: 3 }])
    setErro('')
  }

  function adicionarEscolhido() {
    if (!escolha) {
      setErro('Escolhe um exercício da lista.')
      return
    }
    adicionar(escolha)
    setEscolha('')
  }

  function criarEAdicionar() {
    const id = onCriarExercicio(novoNome)
    if (!id) {
      setErro('Escreve o nome do exercício.')
      return
    }
    adicionar(id)
    setNovoNome('')
  }

  function mudarSeries(id, diferenca) {
    setItens(
      itens.map((i) =>
        i.exercicioId === id
          ? { ...i, series: Math.min(MAX_SERIES, Math.max(1, i.series + diferenca)) }
          : i
      )
    )
  }

  function remover(id) {
    setItens(itens.filter((i) => i.exercicioId !== id))
  }

  function guardar() {
    const limpo = nome.trim()
    if (!limpo) {
      setErro('Dá um nome ao treino.')
      return
    }
    if (itens.length === 0) {
      setErro('Adiciona pelo menos um exercício.')
      return
    }

    // Num treino novo, o dia e a hora são obrigatórios.
    // Ao editar, só entra no calendário se escolheres uma hora.
    let planeamento = null
    if (!treino || hora !== '') {
      if (!dia) {
        setErro('Escolhe o dia.')
        return
      }
      if (hora === '') {
        setErro('Escolhe a hora.')
        return
      }
      if (dia < hoje) {
        setErro('Escolhe hoje ou um dia a seguir.')
        return
      }
      if (
        treino &&
        plano.some((p) => p.treinoId === treino.id && p.data === dia && p.hora === hora && !p.feito)
      ) {
        setErro('Esse treino já está no calendário a essa hora.')
        return
      }
      planeamento = { data: dia, hora }
    }

    onGuardar({ id: treino ? treino.id : novoId(), nome: limpo, exercicios: itens }, planeamento)
  }

  return (
    <main className="app">
      <BotaoVoltar onClick={onCancelar} />
      <h1>{treino ? 'Editar treino' : 'Novo treino'}</h1>

      <label className="rotulo" htmlFor="nome-treino">Nome do treino</label>
      <input
        id="nome-treino"
        className="campo-texto"
        type="text"
        maxLength={40}
        placeholder="Ex.: Ombros e abdominais"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
      />

      <h2>Exercícios</h2>
      {itens.length === 0 ? (
        <p className="vazio">Ainda não adicionaste exercícios.</p>
      ) : (
        <ul className="lista">
          {itens.map((item) => (
            <li key={item.exercicioId} className="cartao item-treino">
              <div className="item-topo">
                <strong>{nomeDe(item.exercicioId)}</strong>
                <button
                  type="button"
                  className="btn-icone"
                  aria-label={`Remover ${nomeDe(item.exercicioId)}`}
                  onClick={() => remover(item.exercicioId)}
                >
                  <X size={20} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
              <div className="item-series">
                <span>Séries</span>
                <button
                  type="button"
                  className="btn-icone"
                  aria-label={`Menos uma série, ${nomeDe(item.exercicioId)}`}
                  disabled={item.series <= 1}
                  onClick={() => mudarSeries(item.exercicioId, -1)}
                >
                  <Minus size={20} strokeWidth={1.75} aria-hidden="true" />
                </button>
                <span className="valor-series" aria-label={`${item.series} séries`}>{item.series}</span>
                <button
                  type="button"
                  className="btn-icone"
                  aria-label={`Mais uma série, ${nomeDe(item.exercicioId)}`}
                  disabled={item.series >= MAX_SERIES}
                  onClick={() => mudarSeries(item.exercicioId, 1)}
                >
                  <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h2>Adicionar exercício</h2>
      {disponiveis.length > 0 && (
        <>
          <label className="rotulo" htmlFor="escolher-exercicio">Da tua lista</label>
          <div className="linha-adicionar">
            <select
              id="escolher-exercicio"
              className="seletor sem-margem"
              value={escolha}
              onChange={(e) => setEscolha(e.target.value)}
            >
              <option value="">Escolher exercício</option>
              {disponiveis.map((e) => (
                <option key={e.id} value={e.id}>{e.nome}</option>
              ))}
            </select>
            <button type="button" className="btn-secundario" onClick={adicionarEscolhido}>
              Adicionar
            </button>
          </div>
        </>
      )}

      <label className="rotulo espaco-cima" htmlFor="novo-exercicio">Exercício novo</label>
      <div className="linha-adicionar">
        <input
          id="novo-exercicio"
          className="campo-texto"
          type="text"
          maxLength={40}
          placeholder="Nome do exercício"
          value={novoNome}
          onChange={(e) => setNovoNome(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              criarEAdicionar()
            }
          }}
        />
        <button type="button" className="btn-secundario" onClick={criarEAdicionar}>
          Criar
        </button>
      </div>

      <h2>{treino ? 'Adicionar ao calendário (opcional)' : 'Quando vais treinar'}</h2>
      <div className="linha-quando">
        <div className="campo-quando">
          <label className="rotulo" htmlFor="treino-dia">Dia</label>
          <input
            id="treino-dia"
            className="campo-texto"
            type="date"
            min={hoje}
            value={dia}
            onChange={(e) => setDia(e.target.value)}
          />
        </div>
        <div className="campo-quando">
          <label className="rotulo" htmlFor="treino-hora">Hora</label>
          <input
            id="treino-hora"
            className="campo-texto"
            type="time"
            value={hora}
            onChange={(e) => setHora(e.target.value)}
          />
        </div>
      </div>
      {treino && <p className="vazio">Deixa a hora vazia se não quiseres adicionar ao calendário.</p>}

      {erro && <p className="erro" role="alert">{erro}</p>}

      <div className="acoes">
        <button type="button" className="btn-primario" data-haptic="forte" onClick={guardar}>
          Guardar treino
        </button>
        <button type="button" className="btn-secundario largo" onClick={onCancelar}>
          Cancelar
        </button>
        {treino && (
          <button
            type="button"
            className="btn-apagar"
            onClick={() => {
              if (window.confirm('Apagar este treino? O histórico não é apagado.')) onApagar(treino.id)
            }}
          >
            Apagar treino
          </button>
        )}
      </div>
    </main>
  )
}

export default EditorTreino