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

      <select
        className="seletor"
        value={exercicio}
        onChange={(e) => setExercicio(e.target.value)}
      >
        {Object.entries(nomes).map(([id, nome]) => (
          <option key={id} value={id}>{nome}</option>
        ))}
      </select>

      {dados.length === 0 ? (
        <p>Ainda não há treinos com este exercício.</p>
      ) : (
        <div className="grafico">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={dados}>
              <CartesianGrid stroke="#2a2e38" />
              <XAxis dataKey="data" stroke="#9aa0aa" />
              <YAxis stroke="#9aa0aa" unit="kg" width={55} domain={['dataMin - 5', 'dataMax + 5']} />
              <Tooltip contentStyle={{ background: '#1a1d24', border: 'none', borderRadius: 8 }} />
              <Line type="monotone" dataKey="carga" stroke="#3b82f6" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </>
  )
}

export default Progresso