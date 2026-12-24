import { useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, Check } from 'lucide-react'
import {
  diasDaSemana,
  somarDias,
  inicioDaSemana,
  diaCurto,
  diaDoMes,
  dataCurta,
  rotuloSemana,
  diaCompleto,
} from './datas'

function porHora(a, b) {
  return (a.hora ?? '').localeCompare(b.hora ?? '')
}

function Calendario({
  plano,
  treinos,
  nomeDe,
  hoje,
  semana,
  selecionadoId,
  onSemana,
  onSelecionar,
  onComecar,
  onAlternarFeito,
  onRemover,
}) {
  const dias = diasDaSemana(semana)
  const itensDaSemana = plano.filter((p) => p.data >= dias[0] && p.data <= dias[6])
  const selecionado = itensDaSemana.find((p) => p.id === selecionadoId) ?? null
  const idSelecionado = selecionado ? selecionado.id : null
  const treino = selecionado ? treinos.find((t) => t.id === selecionado.treinoId) : null
  const semanaAtual = inicioDaSemana(hoje)
  const painelRef = useRef(null)

  // Ao escolher um treino, mostra os detalhes que aparecem por baixo do calendário
  useEffect(() => {
    const painel = painelRef.current
    if (idSelecionado && painel && painel.scrollIntoView) painel.scrollIntoView({ block: 'nearest' })
  }, [idSelecionado])

  return (
    <>
      <h1>Calendário</h1>

      <div className="semana-topo">
        <button
          type="button"
          className="btn-icone"
          aria-label="Semana anterior"
          onClick={() => onSemana(somarDias(semana, -7))}
        >
          <ChevronLeft size={22} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <div className="semana-titulo">
          <strong>{rotuloSemana(semana)}</strong>
          {semana === semanaAtual && <span>Esta semana</span>}
        </div>
        <button
          type="button"
          className="btn-icone"
          aria-label="Semana seguinte"
          onClick={() => onSemana(somarDias(semana, 7))}
        >
          <ChevronRight size={22} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      {semana !== semanaAtual && (
        <button type="button" className="btn-secundario largo" onClick={() => onSemana(semanaAtual)}>
          Voltar a esta semana
        </button>
      )}

      <div className="semana">
        {dias.map((dia) => {
          const itens = itensDaSemana.filter((p) => p.data === dia).sort(porHora)
          const eHoje = dia === hoje
          return (
            <section
              key={dia}
              className={eHoje ? 'dia dia-hoje' : 'dia'}
              aria-label={`${diaCurto(dia)} ${dataCurta(dia)}`}
              aria-current={eHoje ? 'date' : undefined}
            >
              <div className="dia-data">
                <span>{diaCurto(dia)}</span>
                <strong>{diaDoMes(dia)}</strong>
              </div>
              <ul className="dia-itens">
                {itens.length === 0 ? (
                  <li className="dia-vazio">Sem treinos</li>
                ) : (
                  itens.map((p) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        className={p.feito ? 'item-calendario feito' : 'item-calendario'}
                        aria-pressed={p.id === idSelecionado}
                        onClick={() => onSelecionar(p.id === idSelecionado ? null : p.id)}
                      >
                        <span className="item-hora">{p.hora ? p.hora : 'Sem hora'}</span>
                        <span className="item-nome">{p.nome}</span>
                        {p.feito && (
                          <span className="item-feito">
                            <Check size={18} strokeWidth={2} aria-hidden="true" />
                            <span className="so-leitor">Feito</span>
                          </span>
                        )}
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </section>
          )
        })}
      </div>

      {selecionado ? (
        <section className="cartao detalhe-treino" aria-label="Detalhes do treino" ref={painelRef}>
          <h2 className="nome-exercicio">{selecionado.nome}</h2>
          <span>
            {diaCompleto(selecionado.data)}, {selecionado.hora ? selecionado.hora : 'sem hora'}
          </span>
          <span className={selecionado.feito ? 'etiqueta-feito' : undefined}>
            {selecionado.feito ? 'Feito' : 'Por fazer'}
          </span>

          {treino ? (
            <ul className="detalhe-exercicios">
              {treino.exercicios.map((e) => (
                <li key={e.exercicioId}>
                  {nomeDe(e.exercicioId)}, {e.series === 1 ? '1 série' : `${e.series} séries`}
                </li>
              ))}
            </ul>
          ) : (
            <p className="vazio">Este treino já não existe na lista.</p>
          )}

          <div className="acoes">
            {treino && !selecionado.feito && (
              <button
                type="button"
                className="btn-primario"
                onClick={() => onComecar(selecionado, treino)}
              >
                Registar treino
              </button>
            )}
            <button
              type="button"
              className="btn-secundario largo"
              aria-pressed={selecionado.feito}
              onClick={() => onAlternarFeito(selecionado.id)}
            >
              {selecionado.feito ? 'Desmarcar como feito' : 'Marcar como feito'}
            </button>
            <button
              type="button"
              className="btn-apagar"
              onClick={() => {
                if (window.confirm('Remover este treino do calendário?')) onRemover(selecionado.id)
              }}
            >
              Remover do calendário
            </button>
          </div>
        </section>
      ) : (
        <p className="vazio dica-calendario">
          {itensDaSemana.length > 0
            ? 'Toca num treino para ver os detalhes.'
            : 'Sem treinos nesta semana. Cria um treino em Início e escolhe o dia e a hora.'}
        </p>
      )}
    </>
  )
}

export default Calendario