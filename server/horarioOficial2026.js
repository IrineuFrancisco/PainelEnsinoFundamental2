/**
 * Horário Oficial 2026 — Integral (Escola SESI de Osvaldo Cruz)
 * Turmas: 3º ano ('3'), 4º ano ('4') e 5º ano ('5') — Segunda a Sexta-feira.
 * Formato de cada entrada: [sala, dia_semana, periodo, ordem, materia, disciplina, horario, cor]
 */

export const SEED_VERSION_2026 = 'horario_oficial_2026_v1';

const SUBJECT_META = {
  'Língua Portuguesa': ['portugues', 'LÍNGUA PORTUGUESA', 'cyan'],
  'Matemática': ['matematica', 'MATEMÁTICA', 'periwinkle'],
  'Educação Física': ['educacao_fisica', 'EDUCAÇÃO FÍSICA', 'cyan'],
  'Práticas Esportivas': ['educacao_fisica', 'PRÁTICAS ESPORTIVAS', 'cyan'],
  'História': ['historia', 'HISTÓRIA', 'pink'],
  'Geografia': ['geografia', 'GEOGRAFIA', 'green'],
  'Ciências Natureza': ['ciencias', 'CIÊNCIAS NATUREZA', 'green'],
  'Língua Inglesa': ['ingles', 'LÍNGUA INGLESA', 'periwinkle'],
  'Prog. Robótica': ['robotica', 'PROG. ROBÓTICA', 'purple'],
  'Arte': ['artes', 'ARTE', 'pink'],
  'PSC': ['psc', 'PSC', 'cyan'],
  'Lanche Manhã': ['cafe_manha', 'LANCHE', 'orange'],
  'Lanche Tarde': ['cafe_tarde', 'LANCHE', 'orange'],
  'Almoço': ['almoco', 'ALMOÇO', 'orange'],
  'Hora da Saída': ['saida', 'HORA DA SAÍDA', 'purple'],
  'DPC': ['intervalo', 'DPC', 'purple']
};

function buildDay(sala, dia, manhaList, tardeList) {
  const rows = [];
  manhaList.forEach(([horario, nome], idx) => {
    const [materia, disciplina, cor] = SUBJECT_META[nome];
    rows.push([sala, dia, 'manha', idx + 1, materia, disciplina, horario, cor]);
  });
  tardeList.forEach(([horario, nome], idx) => {
    const [materia, disciplina, cor] = SUBJECT_META[nome];
    rows.push([sala, dia, 'tarde', idx + 1, materia, disciplina, horario, cor]);
  });
  return rows;
}

export const HORARIO_OFICIAL_2026 = [
  // =========================================================================
  // SEGUNDA-FEIRA
  // =========================================================================
  ...buildDay(
    '3',
    'segunda',
    [
      ['07:00-07:50', 'Língua Portuguesa'],
      ['07:50-08:10', 'Lanche Manhã'],
      ['08:10-09:00', 'Língua Portuguesa'],
      ['09:00-09:50', 'Matemática'],
      ['09:50-10:40', 'Matemática'],
      ['10:40-11:30', 'Práticas Esportivas'],
      ['11:30-13:10', 'Almoço']
    ],
    [
      ['13:10-14:00', 'Práticas Esportivas'],
      ['14:00-14:20', 'Lanche Tarde'],
      ['14:20-15:10', 'Geografia'],
      ['15:10-16:00', 'Geografia'],
      ['16:00', 'Hora da Saída']
    ]
  ),
  ...buildDay(
    '4',
    'segunda',
    [
      ['07:00-07:50', 'Matemática'],
      ['07:50-08:10', 'Lanche Manhã'],
      ['08:10-09:00', 'Matemática'],
      ['09:00-09:50', 'Práticas Esportivas'],
      ['09:50-10:40', 'Práticas Esportivas'],
      ['10:40-11:30', 'Língua Portuguesa'],
      ['11:30-13:10', 'Almoço']
    ],
    [
      ['13:10-14:00', 'História'],
      ['14:00-14:20', 'Lanche Tarde'],
      ['14:20-15:10', 'Geografia'],
      ['15:10-16:00', 'Ciências Natureza'],
      ['16:00', 'Hora da Saída']
    ]
  ),
  ...buildDay(
    '5',
    'segunda',
    [
      ['07:00-07:50', 'Educação Física'],
      ['07:50-08:10', 'Lanche Manhã'],
      ['08:10-09:00', 'Educação Física'],
      ['09:00-09:50', 'Língua Portuguesa'],
      ['09:50-10:40', 'Língua Portuguesa'],
      ['10:40-11:30', 'Matemática'],
      ['11:30-13:10', 'Almoço']
    ],
    [
      ['13:10-14:00', 'História'],
      ['14:00-14:20', 'Lanche Tarde'],
      ['14:20-15:10', 'Língua Inglesa'],
      ['15:10-16:00', 'Língua Inglesa'],
      ['16:00', 'Hora da Saída']
    ]
  ),

  // =========================================================================
  // TERÇA-FEIRA
  // =========================================================================
  ...buildDay(
    '3',
    'terca',
    [
      ['07:00-07:50', 'Matemática'],
      ['07:50-08:10', 'Lanche Manhã'],
      ['08:10-09:00', 'Matemática'],
      ['09:00-09:50', 'Língua Portuguesa'],
      ['09:50-10:40', 'Língua Portuguesa'],
      ['10:40-11:30', 'História'],
      ['11:30-13:10', 'Almoço']
    ],
    [
      ['13:10-14:00', 'Ciências Natureza'],
      ['14:00-14:20', 'Lanche Tarde'],
      ['14:20-15:10', 'Educação Física'],
      ['15:10-16:00', 'Educação Física'],
      ['16:00', 'Hora da Saída']
    ]
  ),
  ...buildDay(
    '4',
    'terca',
    [
      ['07:00-07:50', 'Língua Portuguesa'],
      ['07:50-08:10', 'Lanche Manhã'],
      ['08:10-09:00', 'Língua Portuguesa'],
      ['09:00-09:50', 'Prog. Robótica'],
      ['09:50-10:40', 'Prog. Robótica'],
      ['10:40-11:30', 'Educação Física'],
      ['11:30-13:10', 'Almoço']
    ],
    [
      ['13:10-14:00', 'Educação Física'],
      ['14:00-14:20', 'Lanche Tarde'],
      ['14:20-15:10', 'Matemática'],
      ['15:10-16:00', 'Geografia'],
      ['16:00', 'Hora da Saída']
    ]
  ),
  ...buildDay(
    '5',
    'terca',
    [
      ['07:00-07:50', 'Prog. Robótica'],
      ['07:50-08:10', 'Lanche Manhã'],
      ['08:10-09:00', 'Prog. Robótica'],
      ['09:00-09:50', 'Matemática'],
      ['09:50-10:40', 'Matemática'],
      ['10:40-11:30', 'Ciências Natureza'],
      ['11:30-13:10', 'Almoço']
    ],
    [
      ['13:10-14:00', 'Língua Portuguesa'],
      ['14:00-14:20', 'Lanche Tarde'],
      ['14:20-15:10', 'Língua Portuguesa'],
      ['15:10-16:00', 'História'],
      ['16:00', 'Hora da Saída']
    ]
  ),

  // =========================================================================
  // QUARTA-FEIRA (Saída às 11:30 | 12:20-16:00 DPC)
  // =========================================================================
  ...buildDay(
    '3',
    'quarta',
    [
      ['07:00-07:50', 'Língua Inglesa'],
      ['07:50-08:10', 'Lanche Manhã'],
      ['08:10-09:00', 'Língua Inglesa'],
      ['09:00-09:50', 'Língua Portuguesa'],
      ['09:50-10:40', 'Língua Portuguesa'],
      ['10:40-11:30', 'Matemática'],
      ['11:30', 'Hora da Saída']
    ],
    [
      ['12:20-16:00', 'DPC']
    ]
  ),
  ...buildDay(
    '4',
    'quarta',
    [
      ['07:00-07:50', 'Matemática'],
      ['07:50-08:10', 'Lanche Manhã'],
      ['08:10-09:00', 'Matemática'],
      ['09:00-09:50', 'Língua Inglesa'],
      ['09:50-10:40', 'Língua Inglesa'],
      ['10:40-11:30', 'Língua Portuguesa'],
      ['11:30', 'Hora da Saída']
    ],
    [
      ['12:20-16:00', 'DPC']
    ]
  ),
  ...buildDay(
    '5',
    'quarta',
    [
      ['07:00-07:50', 'Língua Portuguesa'],
      ['07:50-08:10', 'Lanche Manhã'],
      ['08:10-09:00', 'Língua Portuguesa'],
      ['09:00-09:50', 'Matemática'],
      ['09:50-10:40', 'Matemática'],
      ['10:40-11:30', 'Práticas Esportivas'],
      ['11:30', 'Hora da Saída']
    ],
    [
      ['12:20-16:00', 'DPC']
    ]
  ),

  // =========================================================================
  // QUINTA-FEIRA
  // =========================================================================
  ...buildDay(
    '3',
    'quinta',
    [
      ['07:00-07:50', 'Matemática'],
      ['07:50-08:10', 'Lanche Manhã'],
      ['08:10-09:00', 'Matemática'],
      ['09:00-09:50', 'Ciências Natureza'],
      ['09:50-10:40', 'Ciências Natureza'],
      ['10:40-11:30', 'Língua Portuguesa'],
      ['11:30-13:10', 'Almoço']
    ],
    [
      ['13:10-14:00', 'Ciências Natureza'],
      ['14:00-14:20', 'Lanche Tarde'],
      ['14:20-15:10', 'Prog. Robótica'],
      ['15:10-16:00', 'Prog. Robótica'],
      ['16:00', 'Hora da Saída']
    ]
  ),
  ...buildDay(
    '4',
    'quinta',
    [
      ['07:00-07:50', 'Língua Portuguesa'],
      ['07:50-08:10', 'Lanche Manhã'],
      ['08:10-09:00', 'Língua Portuguesa'],
      ['09:00-09:50', 'Língua Inglesa'],
      ['09:50-10:40', 'Língua Inglesa'],
      ['10:40-11:30', 'História'],
      ['11:30-13:10', 'Almoço']
    ],
    [
      ['13:10-14:00', 'Prog. Robótica'],
      ['14:00-14:20', 'Lanche Tarde'],
      ['14:20-15:10', 'PSC'],
      ['15:10-16:00', 'PSC'],
      ['16:00', 'Hora da Saída']
    ]
  ),
  ...buildDay(
    '5',
    'quinta',
    [
      ['07:00-07:50', 'Língua Inglesa'],
      ['07:50-08:10', 'Lanche Manhã'],
      ['08:10-09:00', 'Língua Inglesa'],
      ['09:00-09:50', 'Língua Portuguesa'],
      ['09:50-10:40', 'Ciências Natureza'],
      ['10:40-11:30', 'Prog. Robótica'],
      ['11:30-13:10', 'Almoço']
    ],
    [
      ['13:10-14:00', 'Práticas Esportivas'],
      ['14:00-14:20', 'Lanche Tarde'],
      ['14:20-15:10', 'PSC'],
      ['15:10-16:00', 'PSC'],
      ['16:00', 'Hora da Saída']
    ]
  ),

  // =========================================================================
  // SEXTA-FEIRA
  // =========================================================================
  ...buildDay(
    '3',
    'sexta',
    [
      ['07:00-07:50', 'Língua Portuguesa'],
      ['07:50-08:10', 'Lanche Manhã'],
      ['08:10-09:00', 'Língua Portuguesa'],
      ['09:00-09:50', 'Arte'],
      ['09:50-10:40', 'Arte'],
      ['10:40-11:30', 'Ciências Natureza'],
      ['11:30-13:10', 'Almoço']
    ],
    [
      ['13:10-14:00', 'História'],
      ['14:00-14:20', 'Lanche Tarde'],
      ['14:20-15:10', 'Língua Inglesa'],
      ['15:10-16:00', 'Língua Inglesa'],
      ['16:00', 'Hora da Saída']
    ]
  ),
  ...buildDay(
    '4',
    'sexta',
    [
      ['07:00-07:50', 'Matemática'],
      ['07:50-08:10', 'Lanche Manhã'],
      ['08:10-09:00', 'Matemática'],
      ['09:00-09:50', 'Língua Portuguesa'],
      ['09:50-10:40', 'Língua Portuguesa'],
      ['10:40-11:30', 'Arte'],
      ['11:30-13:10', 'Almoço']
    ],
    [
      ['13:10-14:00', 'Arte'],
      ['14:00-14:20', 'Lanche Tarde'],
      ['14:20-15:10', 'Ciências Natureza'],
      ['15:10-16:00', 'Ciências Natureza'],
      ['16:00', 'Hora da Saída']
    ]
  ),
  ...buildDay(
    '5',
    'sexta',
    [
      ['07:00-07:50', 'Arte'],
      ['07:50-08:10', 'Lanche Manhã'],
      ['08:10-09:00', 'Arte'],
      ['09:00-09:50', 'Matemática'],
      ['09:50-10:40', 'Matemática'],
      ['10:40-11:30', 'Língua Portuguesa'],
      ['11:30-13:10', 'Almoço']
    ],
    [
      ['13:10-14:00', 'Ciências Natureza'],
      ['14:00-14:20', 'Lanche Tarde'],
      ['14:20-15:10', 'Geografia'],
      ['15:10-16:00', 'Geografia'],
      ['16:00', 'Hora da Saída']
    ]
  )
];
