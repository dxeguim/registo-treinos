import { useState, useEffect, useRef, useCallback } from 'react'
import { House, CalendarDays, ClipboardList, TrendingUp, Wrench, Pencil } from 'lucide-react'
import './App.css'
import TreinoAtivo from './TreinoAtivo'
import EditorTreino from './EditorTreino'
import EditorSessao from './EditorSessao'
import Calendario from './Calendario'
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
  planoValido,
  notasValidas,
} from './armazenamento'
import { encontrarRecordes, treinoDeSessao, ordenarSessoes, antesDoDia } from './calculos'
import { hojeISO, inicioDaSemana, isoDaSessao } from './datas'
import { haptic } from './haptics'

function App() {
  const [pagina, setPagina] = useState('inicio')
  const [treinoAtivo, setTreinoAtivo] = useState(null)
  const [planoAtivoId, setPlanoAtivoId] = useState(null)
  const [preenchidoAtivo, setPreenchidoAtivo] = useState(null)
  const [diaAtivo, setDiaAtivo] = useState(null)
  const [semana, setSemana] = useState(() => inicioDaSemana(hojeISO()))
  const [selecionadoId, setSelecionadoId] = useState(null)
  const [editor, setEditor] = useState(null)
  const [sessaoEmEdicao, setSessaoEmEdicao] = useState(null)
  const [resumo, setResumo] = useState(null)
  const [sessoes, setSessoes] = useState(() => ler('sessoes', sessoesValidas, []))
  const [biblioteca, setBiblioteca] = useState(() =>
    ler('exercicios', exerciciosValidos, exerciciosIniciais)
  )
  const [treinos, setTreinos] = useState(() => ler('treinos', treinosValidos, treinosIniciais))
  const [plano, setPlano] = useState(() => ler('plano', planoValido, []))
  const [notas, setNotas] = useState(() => ler('notas', notasValidas, {}))
  const [temporizador, setTemporizador] = useState({
    estado: 'parado',
    duracao: 90,
    fim: null,
    restante: 0,
  })

  // Para o botão "voltar" do telemóvel funcionar nos ecrãs secundários
  const entradaEmpurrada = useRef(false)
  const voltasParaIgnorar = useRef(0)
  const aoVoltarRef = useRef(() => {})
  const treinoComDados = useRef(false)

  const hoje = hojeISO()
  const emSubtela = Boolean(sessaoEmEdicao || resumo || editor || treinoAtivo)

  useEffect(() => guardar('sessoes', sessoes), [sessoes])
  useEffect(() => guardar('exercicios', biblioteca), [biblioteca])
  useEffect(() => guardar('treinos', treinos), [treinos])
  useEffect(() => guardar('plano', plano), [plano])
  useEffect(() => guardar('notas', notas), [notas])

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

  // Ao abrir um ecrã secundário, junta uma entrada ao histórico do browser;
  // ao fechá-lo por outro meio (seta, guardar), tira-a outra vez.
  useEffect(() => {
    if (emSubtela && !entradaEmpurrada.current) {
      window.history.pushState({ subtela: true }, '')
      entradaEmpurrada.current = true
    } else if (!emSubtela && entradaEmpurrada.current) {
      entradaEmpurrada.current = false
      voltasParaIgnorar.current += 1
      window.history.back()
    }
  }, [emSubtela])

  function confirmarSaidaDoTreino() {
    return !treinoComDados.current || window.confirm('Sair do treino? O que registaste perde-se.')
  }

  function fecharTreino() {
    setTreinoAtivo(null)
    setPlanoAtivoId(null)
    setPreenchidoAtivo(null)
    setDiaAtivo(null)
  }

  function sairDoTreino() {
    if (confirmarSaidaDoTreino()) fecharTreino()
  }

  // Abre o ecrã para registar um treino já feito (por defeito, de hoje)
  function comecarTreino(treino, idDoPlano = null, preenchido = null, dia = hoje) {
    setPlanoAtivoId(idDoPlano)
    setPreenchidoAtivo(preenchido)
    setDiaAtivo(dia)
    setTreinoAtivo(treino)
  }

  // Começa um treino igual a um que já foi feito, com as mesmas cargas e repetições
  function repetirTreino(sessao) {
    const { treino, preenchido } = treinoDeSessao(sessao)
    if (treino.exercicios.length === 0) return
    comecarTreino(treino, planoDeHojePara(treino.id), preenchido)
  }

  function guardarNota(exercicioId, texto) {
    setNotas((atual) => {
      const novas = { ...atual }
      if (texto.trim() === '') delete novas[exercicioId]
      else novas[exercicioId] = texto
      return novas
    })
  }

  // Se este treino estava no calendário para hoje, o treino conta para esse item
  function planoDeHojePara(treinoId) {
    const candidatos = plano
      .filter((p) => !p.feito && p.treinoId === treinoId && p.data === hoje)
      .sort((a, b) => (a.hora ?? '').localeCompare(b.hora ?? ''))
    return candidatos.length > 0 ? candidatos[0].id : null
  }

  // O que acontece quando se carrega no botão "voltar" do telemóvel
  useEffect(() => {
    aoVoltarRef.current = () => {
      if (sessaoEmEdicao) {
        setSessaoEmEdicao(null)
      } else if (resumo) {
        setResumo(null)
      } else if (editor) {
        setEditor(null)
      } else if (treinoAtivo) {
        if (confirmarSaidaDoTreino()) {
          fecharTreino()
        } else {
          window.history.pushState({ subtela: true }, '')
          entradaEmpurrada.current = true
        }
      }
    }
  })

  useEffect(() => {
    function aoVoltar() {
      if (voltasParaIgnorar.current > 0) {
        voltasParaIgnorar.current -= 1
        // Se entretanto abriu outro ecrã, a volta tirou a entrada nova: volta a juntá-la
        if (entradaEmpurrada.current && !window.history.state?.subtela) {
          window.history.pushState({ subtela: true }, '')
        }
        return
      }
      if (!entradaEmpurrada.current) return
      entradaEmpurrada.current = false
      aoVoltarRef.current()
    }
    window.addEventListener('popstate', aoVoltar)
    return () => window.removeEventListener('popstate', aoVoltar)
  }, [])

  const registarDados = useCallback((temDados) => {
    treinoComDados.current = temDados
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

  // Guarda o treino e, se tiver dia e hora, põe-no no calendário e vai direto para lá
  function guardarTreino(treino, planeamento) {
    setTreinos((atual) =>
      atual.some((t) => t.id === treino.id)
        ? atual.map((t) => (t.id === treino.id ? treino : t))
        : [...atual, treino]
    )
    // Se mudou o nome, os itens por fazer no calendário mudam também
    setPlano((atual) =>
      atual.map((p) => (p.treinoId === treino.id && !p.feito ? { ...p, nome: treino.nome } : p))
    )
    setEditor(null)
    if (planeamento) {
      const idNovo = novoId()
      setPlano((atual) => [
        ...atual,
        {
          id: idNovo,
          treinoId: treino.id,
          nome: treino.nome,
          data: planeamento.data,
          hora: planeamento.hora,
          feito: false,
        },
      ])
      setSemana(inicioDaSemana(planeamento.data))
      setSelecionadoId(idNovo)
      setPagina('calendario')
    }
  }

  function apagarTreino(id) {
    setTreinos((atual) => atual.filter((t) => t.id !== id))
    // Tira do calendário o que ainda estava por fazer; o que já foi feito fica
    setPlano((atual) => atual.filter((p) => p.treinoId !== id || p.feito))
    setEditor(null)
  }

  function alternarFeito(id) {
    setPlano((atual) =>
      atual.map((p) => {
        if (p.id !== id) return p
        const novo = { ...p, feito: !p.feito }
        if (!novo.feito) delete novo.sessaoId
        return novo
      })
    )
  }

  function removerDoPlano(id) {
    setPlano((atual) => atual.filter((p) => p.id !== id))
    setSelecionadoId(null)
  }

  function terminarTreino(series, dia) {
    const feitas = series.filter((s) => s.feita)
    if (feitas.length > 0) {
      const nova = {
        id: Date.now(),
        treinoId: treinoAtivo.id,
        nome: treinoAtivo.nome,
        data: isoDaSessao(dia, hoje),
        series: feitas,
      }
      // Os recordes comparam só com treinos de dias anteriores ao que se está a registar
      const recordes = encontrarRecordes(antesDoDia(sessoes, dia, hoje), feitas, nomeDe)
      setSessoes(ordenarSessoes([nova, ...sessoes]))
      if (planoAtivoId) {
        setPlano((atual) =>
          atual.map((p) => (p.id === planoAtivoId ? { ...p, feito: true, sessaoId: nova.id } : p))
        )
      }
      if (recordes.length > 0) {
        setResumo({ nome: treinoAtivo.nome, series: feitas.length, recordes })
      }
    }
    fecharTreino()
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
        plano={plano}
        hoje={hoje}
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
        preenchido={preenchidoAtivo}
        notas={notas}
        onNota={guardarNota}
        hoje={hoje}
        diaInicial={diaAtivo ?? hoje}
        onTerminar={terminarTreino}
        onSair={sairDoTreino}
        onDados={registarDados}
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
                    <button
                      className="cartao-principal"
                      onClick={() => comecarTreino(t, planoDeHojePara(t.id))}
                    >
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

        {pagina === 'calendario' && (
          <Calendario
            plano={plano}
            treinos={treinos}
            nomeDe={nomeDe}
            hoje={hoje}
            semana={semana}
            selecionadoId={selecionadoId}
            onSemana={setSemana}
            onSelecionar={setSelecionadoId}
            onComecar={(item, treino) =>
              comecarTreino(treino, item.id, null, item.data <= hoje ? item.data : hoje)
            }
            onAlternarFeito={alternarFeito}
            onRemover={removerDoPlano}
          />
        )}

        {pagina === 'historico' && (
          <Historico
            sessoes={sessoes}
            nomeDe={nomeDe}
            onEditar={setSessaoEmEdicao}
            onRepetir={repetirTreino}
            onApagar={apagarSessao}
          />
        )}

        {pagina === 'progresso' && <Progresso sessoes={sessoes} biblioteca={biblioteca} />}

        {pagina === 'ferramentas' && (
          <>
            <h1>Ferramentas</h1>

            <h2>Temporizador</h2>
            {painelTemporizador}
          </>
        )}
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
          className={pagina === 'calendario' ? 'ativo' : ''}
          aria-current={pagina === 'calendario' ? 'page' : undefined}
          onClick={() => setPagina('calendario')}
        >
          <CalendarDays size={22} strokeWidth={1.75} aria-hidden="true" />
          Calendário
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
        <button
          className={pagina === 'ferramentas' ? 'ativo' : ''}
          aria-current={pagina === 'ferramentas' ? 'page' : undefined}
          onClick={() => setPagina('ferramentas')}
        >
          <Wrench size={22} strokeWidth={1.75} aria-hidden="true" />
          Ferramentas
        </button>
      </nav>
    </>
  )
}

export default App