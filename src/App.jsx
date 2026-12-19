import { useState, useEffect } from 'react'
import { House, ClipboardList, TrendingUp } from 'lucide-react'
import './App.css'
import TreinoAtivo from './TreinoAtivo'
import EditorTreino from './EditorTreino'
import Historico from './Historico'
import Progresso from './Progresso'
import { exerciciosIniciais, treinosIniciais } from './dados'
import {
  ler,
  guardar,
  novoId,
  sessoesValidas,
  exerciciosValidos,
  treinosValidos,
} from './armazenamento'
import { haptic } from './haptics'

function App() {
  const [pagina, setPagina] = useState('inicio')
  const [treinoAtivo, setTreinoAtivo] = useState(null)
  const [editor, setEditor] = useState(null)
  const [sessoes, setSessoes] = useState(() => ler('sessoes', sessoesValidas, []))
  const [biblioteca, setBiblioteca] = useState(() =>
    ler('exercicios', exerciciosValidos, exerciciosIniciais)
  )
  const [treinos, setTreinos] = useState(() => ler('treinos', treinosValidos, treinosIniciais))

  useEffect(() => guardar('sessoes', sessoes), [sessoes])
  useEffect(() => guardar('exercicios', biblioteca), [biblioteca])
  useEffect(() => guardar('treinos', treinos), [treinos])

  // Vibração em todos os botões, caixas de seleção e menus
  useEffect(() => {
    function aoClicar(evento) {
      const alvo = evento.target
      if (!(alvo instanceof Element)) return
      if (!alvo.closest('button, input[type="checkbox"], select')) return
      haptic(Boolean(alvo.closest('[data-haptic="forte"]')))
    }
    document.addEventListener('click', aoClicar)
    return () => document.removeEventListener('click', aoClicar)
  }, [])

  function nomeDe(id) {
    const exercicio = biblioteca.find((e) => e.id === id)
    return exercicio ? exercicio.nome : id
  }

  function criarExercicio(nome) {
    const limpo = nome.trim()
    if (!limpo) return null
    const existente = biblioteca.find((e) => e.nome.toLowerCase() === limpo.toLowerCase())
    if (existente) return existente.id
    const novo = { id: novoId(), nome: limpo }
    setBiblioteca([...biblioteca, novo])
    return novo.id
  }

  function guardarTreino(treino) {
    setTreinos((atual) =>
      atual.some((t) => t.id === treino.id)
        ? atual.map((t) => (t.id === treino.id ? treino : t))
        : [...atual, treino]
    )
    setEditor(null)
  }

  function apagarTreino(id) {
    setTreinos((atual) => atual.filter((t) => t.id !== id))
    setEditor(null)
  }

  function terminarTreino(series) {
    const feitas = series.filter((s) => s.feita)
    if (feitas.length > 0) {
      const nova = {
        id: Date.now(),
        treinoId: treinoAtivo.id,
        nome: treinoAtivo.nome,
        data: new Date().toISOString(),
        series: feitas,
      }
      setSessoes([nova, ...sessoes])
    }
    setTreinoAtivo(null)
  }

  function apagarSessao(id) {
    setSessoes(sessoes.filter((s) => s.id !== id))
  }

  if (editor) {
    return (
      <EditorTreino
        treino={editor.treino}
        biblioteca={biblioteca}
        nomeDe={nomeDe}
        onCriarExercicio={criarExercicio}
        onGuardar={guardarTreino}
        onApagar={apagarTreino}
        onCancelar={() => setEditor(null)}
      />
    )
  }

  if (treinoAtivo) {
    return <TreinoAtivo treino={treinoAtivo} nomeDe={nomeDe} onTerminar={terminarTreino} />
  }

  const ultima = sessoes[0]

  return (
    <>
      <main className="app">
        {pagina === 'inicio' && (
          <>
            <h1>Treinar</h1>
            <button className="btn-primario" onClick={() => setEditor({ treino: null })}>
              Novo treino
            </button>

            <h2>Os teus treinos</h2>
            {treinos.length === 0 ? (
              <p className="vazio">Ainda não tens treinos. Cria o primeiro.</p>
            ) : (
              <ul className="lista">
                {treinos.map((t) => (
                  <li key={t.id} className="linha-treino">
                    <button className="cartao cartao-botao" onClick={() => setTreinoAtivo(t)}>
                      <strong>{t.nome}</strong>
                      <span>
                        {t.exercicios.length === 1 ? '1 exercício' : `${t.exercicios.length} exercícios`}
                      </span>
                    </button>
                    <button
                      className="btn-secundario"
                      aria-label={`Editar ${t.nome}`}
                      onClick={() => setEditor({ treino: t })}
                    >
                      Editar
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <h2>Último treino</h2>
            <div className="cartao">
              {ultima ? (
                <>
                  <strong>{ultima.nome}</strong>
                  <span>
                    {ultima.series.length === 1 ? '1 série feita' : `${ultima.series.length} séries feitas`}
                  </span>
                  <span>{new Date(ultima.data).toLocaleDateString('pt-PT')}</span>
                </>
              ) : (
                <span>Ainda não fizeste nenhum treino.</span>
              )}
            </div>
          </>
        )}

        {pagina === 'historico' && (
          <Historico sessoes={sessoes} nomeDe={nomeDe} onApagar={apagarSessao} />
        )}

        {pagina === 'progresso' && <Progresso sessoes={sessoes} biblioteca={biblioteca} />}
      </main>

      <nav className="barra" aria-label="Navegação principal">
        <button
          className={pagina === 'inicio' ? 'ativo' : ''}
          aria-current={pagina === 'inicio' ? 'page' : undefined}
          onClick={() => setPagina('inicio')}
        >
          <House size={22} strokeWidth={1.75} aria-hidden="true" />
          Início
        </button>
        <button
          className={pagina === 'historico' ? 'ativo' : ''}
          aria-current={pagina === 'historico' ? 'page' : undefined}
          onClick={() => setPagina('historico')}
        >
          <ClipboardList size={22} strokeWidth={1.75} aria-hidden="true" />
          Histórico
        </button>
        <button
          className={pagina === 'progresso' ? 'ativo' : ''}
          aria-current={pagina === 'progresso' ? 'page' : undefined}
          onClick={() => setPagina('progresso')}
        >
          <TrendingUp size={22} strokeWidth={1.75} aria-hidden="true" />
          Progresso
        </button>
      </nav>
    </>
  )
}

export default App