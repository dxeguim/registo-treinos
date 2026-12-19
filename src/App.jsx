import { useState, useEffect } from 'react'
import { House, ClipboardList, TrendingUp, Pencil } from 'lucide-react'
import './App.css'
import TreinoAtivo from './TreinoAtivo'
import EditorTreino from './EditorTreino'
import EditorSessao from './EditorSessao'
import ResumoTreino from './ResumoTreino'
import Temporizador from './Temporizador'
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
import { encontrarRecordes } from './calculos'
import { haptic } from './haptics'

function App() {
  const [pagina, setPagina] = useState('inicio')
  const [treinoAtivo, setTreinoAtivo] = useState(null)
  const [editor, setEditor] = useState(null)
  const [sessaoEmEdicao, setSessaoEmEdicao] = useState(null)
  const [resumo, setResumo] = useState(null)
  const [sessoes, setSessoes] = useState(() => ler('sessoes', sessoesValidas, []))
  const [biblioteca, setBiblioteca] = useState(() =>
    ler('exercicios', exerciciosValidos, exerciciosIniciais)
  )
  const [treinos, setTreinos] = useState(() => ler('treinos', treinosValidos, treinosIniciais))
  const [temporizador, setTemporizador] = useState({
    estado: 'parado',
    duracao: 90,
    fim: null,
    restante: 0,
  })

  useEffect(() => guardar('sessoes', sessoes), [sessoes])
  useEffect(() => guardar('exercicios', biblioteca), [biblioteca])
  useEffect(() => guardar('treinos', treinos), [treinos])

  // Quando o tempo acaba, vibra e passa a "terminado"
  useEffect(() => {
    if (temporizador.estado !== 'a-contar') return undefined
    const espera = Math.max(0, temporizador.fim - Date.now())
    const id = setTimeout(() => {
      haptic(true)
      setTemporizador((t) =>
        t.estado === 'a-contar' ? { ...t, estado: 'terminado', fim: null, restante: 0 } : t
      )
    }, espera)
    return () => clearTimeout(id)
  }, [temporizador.estado, temporizador.fim])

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

  function definirDuracao(segundos) {
    setTemporizador({ estado: 'parado', duracao: segundos, fim: null, restante: 0 })
  }

  function iniciarTemporizador() {
    const agora = Date.now()
    setTemporizador((t) => {
      const segundos = t.estado === 'pausado' ? t.restante : t.duracao
      return { ...t, estado: 'a-contar', fim: agora + segundos * 1000, restante: 0 }
    })
  }

  function pausarTemporizador() {
    const agora = Date.now()
    setTemporizador((t) =>
      t.estado !== 'a-contar'
        ? t
        : { ...t, estado: 'pausado', fim: null, restante: Math.max(1, Math.ceil((t.fim - agora) / 1000)) }
    )
  }

  function pararTemporizador() {
    setTemporizador((t) => ({ ...t, estado: 'parado', fim: null, restante: 0 }))
  }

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
      const recordes = encontrarRecordes(sessoes, feitas, nomeDe)
      setSessoes([nova, ...sessoes])
      if (recordes.length > 0) {
        setResumo({ nome: treinoAtivo.nome, series: feitas.length, recordes })
      }
    }
    setTreinoAtivo(null)
  }

  function guardarSessao(sessao) {
    setSessoes((atual) => atual.map((s) => (s.id === sessao.id ? sessao : s)))
    setSessaoEmEdicao(null)
  }

  function apagarSessao(id) {
    setSessoes(sessoes.filter((s) => s.id !== id))
  }

  const painelTemporizador = (
    <Temporizador
      estado={temporizador.estado}
      duracao={temporizador.duracao}
      fim={temporizador.fim}
      restante={temporizador.restante}
      onDuracao={definirDuracao}
      onIniciar={iniciarTemporizador}
      onPausar={pausarTemporizador}
      onParar={pararTemporizador}
    />
  )

  if (sessaoEmEdicao) {
    return (
      <EditorSessao
        sessao={sessaoEmEdicao}
        nomeDe={nomeDe}
        onGuardar={guardarSessao}
        onCancelar={() => setSessaoEmEdicao(null)}
      />
    )
  }

  if (resumo) {
    return <ResumoTreino resumo={resumo} onConcluir={() => setResumo(null)} />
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
    return (
      <TreinoAtivo
        treino={treinoAtivo}
        sessoes={sessoes}
        nomeDe={nomeDe}
        temporizador={painelTemporizador}
        onTerminar={terminarTreino}
      />
    )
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
                  <li key={t.id} className="cartao cartao-treino">
                    <button className="cartao-principal" onClick={() => setTreinoAtivo(t)}>
                      <strong>{t.nome}</strong>
                      <span>
                        {t.exercicios.length === 1 ? '1 exercício' : `${t.exercicios.length} exercícios`}
                      </span>
                    </button>
                    <button
                      className="btn-lapis"
                      aria-label={`Editar ${t.nome}`}
                      onClick={() => setEditor({ treino: t })}
                    >
                      <Pencil size={20} strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <h2>Temporizador</h2>
            {painelTemporizador}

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
          <Historico
            sessoes={sessoes}
            nomeDe={nomeDe}
            onEditar={setSessaoEmEdicao}
            onApagar={apagarSessao}
          />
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