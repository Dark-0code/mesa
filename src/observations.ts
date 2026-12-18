export type Entry = {
  id: string
  at: number
  method: 'Photo' | 'Questions'
  title: string
  details: [string, string][]
  lostSkills?: boolean
}
export const emergency =
  'For sudden weakness, facial drooping or trouble speaking, call local emergency services now, even if the symptoms have stopped.'
export const limits =
  'A check-in cannot confirm or rule out cerebral palsy, identify a type or severity, or tell when a brain injury occurred.'
export const followup = (loss?: boolean) =>
  loss
    ? 'Losing a skill is a reason to seek prompt medical assessment. Contact a clinician now and explain which skills have changed.'
    : 'Discuss any concerns with a doctor or paediatrician, especially if movement differs between sides, milestones are delayed or a pattern persists. You can ask for a developmental or neurological assessment.'
export const questions = [
  {
    label: 'Recent changes',
    title: 'Has movement changed recently?',
    hint: 'Choose the most urgent change that applies.',
    options: [
      'Sudden weakness, facial drooping or trouble speaking',
      'Loss of a skill the person used to have',
      'A gradual change or a new concern',
      'An ongoing pattern',
      'No change or unsure',
    ],
  },
  {
    label: 'Age group',
    title: 'How old is the person?',
    hint: 'Age helps put movement and development in context.',
    options: [
      'Under 6 months',
      '6–11 months',
      '1–4 years',
      '5–17 years',
      '18 years or older',
      'Unsure',
    ],
  },
  {
    label: 'Body areas',
    title: 'Which areas are involved?',
    hint: 'Choose all that apply. Use the person’s own left and right.',
    multiple: true,
    options: [
      'Left arm or hand',
      'Right arm or hand',
      'Left leg or foot',
      'Right leg or foot',
      'Head or trunk',
      'Unsure',
    ],
  },
  {
    label: 'Observations',
    title: 'What have you noticed?',
    hint: 'Choose all that apply to everyday activities.',
    multiple: true,
    options: [
      'An arm often stays bent or a hand stays closed',
      'One side is used more than the other',
      'Legs often cross or pull together',
      'Muscles seem stiff or unusually loose',
      'Movements are hard to control',
      'Balance or coordination is difficult',
      'A movement milestone seems delayed',
      'Something else',
      'Unsure',
    ],
  },
  {
    label: 'First noticed',
    title: 'When did you first notice it?',
    hint: 'Record when someone saw the pattern. This cannot date an injury.',
    options: [
      'At birth or in the first month',
      'Later in the first year',
      'Between 1 and 4 years old',
      'Between 5 and 17 years old',
      'In adulthood',
      'Unsure',
    ],
  },
  {
    label: 'Frequency',
    title: 'How often does it happen?',
    hint: 'Think about ordinary activities, without asking the person to perform any movement.',
    options: ['Just once', 'Occasionally', 'Most days', 'All or nearly all the time', 'Unsure'],
  },
]
export function timeOptions(age: string) {
  const index = questions[1].options.indexOf(age)
  const times = questions[4].options
  if (index < 0 || index > 3) return times
  return [...times.slice(0, Math.max(index + 1, 2)), 'Unsure']
}
export function describeAreas(areas: string[]) {
  const [la, ra, ll, rl, trunk] = questions[2].options.map((x) => areas.includes(x))
  const arms = Number(la) + Number(ra),
    legs = Number(ll) + Number(rl)
  const extra = trunk ? ' and head or trunk' : ''
  if (!arms && !legs) return trunk ? 'Head or trunk' : 'Movement observations'
  if (arms === 2 && legs === 2) return 'Both arms and both legs' + extra
  if (arms === 1 && legs === 1 && la === ll) return (la ? 'Left' : 'Right') + ' arm and leg' + extra
  return (
    [
      arms === 2 ? 'Both arms' : la ? 'Left arm' : ra ? 'Right arm' : '',
      legs === 2 ? 'Both legs' : ll ? 'Left leg' : rl ? 'Right leg' : '',
    ]
      .filter(Boolean)
      .map((s, i) => (i ? s.toLowerCase() : s))
      .join(' and ') + extra
  )
}
export function questionnaireEntry(answers: string[][], note: string): Entry {
  const details: [string, string][] = questions.map(({ label }, i) => [
    label,
    answers[i].join(' · '),
  ])
  if (note.trim()) details.push(['Daily life and notes', note.trim()])
  return {
    id: entryId(),
    at: Date.now(),
    method: 'Questions',
    title: describeAreas(answers[2]),
    details,
    lostSkills: answers[0].includes(questions[0].options[1]),
  }
}
export function entryId() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), (x) =>
    x.toString(16).padStart(8, '0'),
  ).join('')
}
export function date(at: number) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(at)
}
export function summary(entry: Entry) {
  return [
    'Mesa • ' + entry.method + ' check-in • ' + date(entry.at),
    entry.title,
    ...entry.details.map((row) => row.join(' — ')),
    limits,
    followup(entry.lostSkills),
    emergency,
  ].join('\n\n')
}
