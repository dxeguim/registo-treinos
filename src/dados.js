// Exercícios e treinos de exemplo, usados só na primeira vez.
// Depois disso, tudo fica guardado no telemóvel e pode ser editado na app.

export const exerciciosIniciais = [
  { id: 'supino-reto', nome: 'Supino reto' },
  { id: 'supino-inclinado', nome: 'Supino inclinado' },
  { id: 'triceps-corda', nome: 'Tríceps na corda' },
  { id: 'remada', nome: 'Remada' },
  { id: 'puxada', nome: 'Puxada' },
  { id: 'rosca-direta', nome: 'Rosca direta' },
  { id: 'agachamento', nome: 'Agachamento' },
  { id: 'leg-press', nome: 'Leg press' },
  { id: 'gemeos', nome: 'Gémeos' },
]

export const treinosIniciais = [
  {
    id: 't1',
    nome: 'Peito e tríceps',
    exercicios: [
      { exercicioId: 'supino-reto', series: 3 },
      { exercicioId: 'supino-inclinado', series: 3 },
      { exercicioId: 'triceps-corda', series: 3 },
    ],
  },
  {
    id: 't2',
    nome: 'Costas e bíceps',
    exercicios: [
      { exercicioId: 'remada', series: 3 },
      { exercicioId: 'puxada', series: 3 },
      { exercicioId: 'rosca-direta', series: 3 },
    ],
  },
  {
    id: 't3',
    nome: 'Pernas',
    exercicios: [
      { exercicioId: 'agachamento', series: 3 },
      { exercicioId: 'leg-press', series: 3 },
      { exercicioId: 'gemeos', series: 3 },
    ],
  },
]