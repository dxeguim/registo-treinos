import { useState, useEffect } from 'react'
import './App.css'
import TreinoAtivo from './TreinoAtivo'
import Historico from './Historico'
import { treinos } from './dados'
import Progresso from './Progresso'

function carregarSessoes() {
  try {
    const guardado = localStorage.getItem('sessoes')
    return guardado ? JSON.parse(guardado) : []
  } catch {
    return []
  }
}

function App() {
  const [pagina, setPagina] = useState('inicio')
  const [treinoAtivo, setTreinoAtivo] = useState(null)
  const [sessoes, setSessoes] = useState(carregarSessoes)

  useEffect(() => {
    localStorage.setItem('sessoes', JSON.stringify(sessoes))
  }, [sessoes])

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

  if (treinoAtivo) {
    return <TreinoAtivo treino={treinoAtivo} onTerminar={terminarTreino} />
  }

  const ultima = sessoes[0]

  return (
    <div className="app">
      {pagina === 'inicio' && (
        <>
          <h1>Olá, Diego 👋</h1>
          <button className="btn-iniciar" onClick={() => setTreinoAtivo(treinos[0])}>
            Iniciar treino
          </button>

          <h2>Os teus treinos</h2>
          <ul className="lista-treinos">
            {treinos.map((t) => (
              <li
                key={t.id}
                className="cartao cartao-clicavel"
                onClick={() => setTreinoAtivo(t)}
              >
                <strong>{t.nome}</strong>
                <span>{t.exercicios.length} exercícios</span>
              </li>
            ))}
          </ul>

          <h2>Último treino</h2>
          <div className="cartao">
            {ultima ? (
              <>
                <strong>{ultima.nome}</strong>
                <span>
                  {new Date(ultima.data).toLocaleDateString('pt-PT')} · {ultima.series.length} séries
                </span>
              </>
            ) : (
              <span>Ainda não fizeste nenhum treino.</span>
            )}
          </div>
        </>
      )}

      {pagina === 'historico' && (
        <Historico sessoes={sessoes} onApagar={apagarSessao} />
      )}

      {pagina === 'progresso' && <Progresso sessoes={sessoes} />}

      <nav className="barra">
        <button className={pagina === 'inicio' ? 'ativo' : ''} onClick={() => setPagina('inicio')}>
          <span className="icone">🏠</span>Início
        </button>
        <button className={pagina === 'historico' ? 'ativo' : ''} onClick={() => setPagina('historico')}>
          <span className="icone">📋</span>Histórico
        </button>
        <button className={pagina === 'progresso' ? 'ativo' : ''} onClick={() => setPagina('progresso')}>
          <span className="icone">📈</span>Progresso
        </button>
      </nav>
    </div>
  )
}

export default App