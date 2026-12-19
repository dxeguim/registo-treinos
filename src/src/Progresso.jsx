import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { nomes } from './dados'

function Progresso({ sessoes }) {
  const [exercicio, setExercicio] = useState('supino-reto')

  const dados = [...sessoes]
    .reverse()
    .map((sessao) => {
      const cargas = sessao.series
        .filter((s) => s.exercicioId === exercicio && s.carga)
        .map((s) => Number(s.carga))
        .filter((n) => Number.isFinite(n))

      if (cargas.length === 0) return null

      return {
        data: new Date(sessao.data).toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit' }),
        carga: Math.max(...cargas),
      }
    })
    .filter(Boolean)

  return (
    <>
      <h1>Progresso</h1>

      <label className="rotulo" htmlFor="seletor-exercicio">Exercício</label>
      <select
        id="seletor-exercicio"
        className="seletor"
        value={exercicio}
        onChange={(e) => setExercicio(e.target.value)}
      >
        {Object.entries(nomes).map(([id, nome]) => (
          <option key={id} value={id}>{nome}</option>
        ))}
      </select>

      {dados.length === 0 ? (
        <p className="vazio">Ainda não há treinos com este exercício.</p>
      ) : (
        <div className="grafico">
          {dados.length === 1 && (
            <p className="vazio">Faz mais um treino com este exercício para veres a linha de evolução.</p>
          )}
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={dados}>
              <CartesianGrid stroke="#343b42" />
              <XAxis dataKey="data" stroke="#a0a8ae" />
              <YAxis stroke="#a0a8ae" unit=" kg" width={64} domain={['dataMin - 5', 'dataMax + 5']} />
              <Tooltip
                contentStyle={{ background: '#1f2327', border: '1px solid #343b42', borderRadius: 6 }}
                labelStyle={{ color: '#eceef0' }}
                itemStyle={{ color: '#eceef0' }}
                formatter={(valor) => [`${valor} kg`, 'Carga máxima']}
              />
              <Line type="monotone" dataKey="carga" stroke="#7fb0ff" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </>
  )
}

export default Progresso
