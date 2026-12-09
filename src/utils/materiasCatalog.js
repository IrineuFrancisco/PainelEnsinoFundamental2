/**
 * Catálogo de matérias e eventos de rotina do Ensino Fundamental (3º, 4º e 5º Ano - SESI / BNCC)
 * Inclui cards de Entrada, Saída e Refeições com seus respectivos avisos sonoros automáticos.
 */

export const MATERIAS_FUNDAMENTAL_1 = [
  {
    key: 'entrada',
    label: 'Entrada (Bom Dia)',
    disciplinaPadrao: 'Entrada',
    imagem: './images/figma/alerta-segunda-aula.png',
    corPadrao: 'cyan',
    tipoAlerta: 'entrada',
    somDescricao: 'Som: Bom Dia'
  },
  {
    key: 'saida',
    label: 'Hora da Saída',
    disciplinaPadrao: 'Hora da Saída',
    imagem: './images/figma/alerta-saida.png',
    corPadrao: 'purple',
    tipoAlerta: 'saida',
    somDescricao: 'Som: Saída (Tchau)'
  },
  {
    key: 'cafe_manha',
    label: 'Café da Manhã',
    disciplinaPadrao: 'Café da Manhã',
    imagem: './images/figma/alerta-cafe-manha.png',
    corPadrao: 'orange',
    tipoAlerta: 'cafe_manha',
    somDescricao: 'Som: Café da Manhã'
  },
  {
    key: 'almoco',
    label: 'Almoço',
    disciplinaPadrao: 'Almoço',
    imagem: './images/figma/alerta-almoco.png',
    corPadrao: 'orange',
    tipoAlerta: 'almoco',
    somDescricao: 'Som: Almoço'
  },
  {
    key: 'cafe_tarde',
    label: 'Café da Tarde',
    disciplinaPadrao: 'Café da Tarde',
    imagem: './images/figma/alerta-cafe-tarde.png',
    corPadrao: 'orange',
    tipoAlerta: 'cafe_tarde',
    somDescricao: 'Som: Café da Tarde'
  },
  {
    key: 'intervalo',
    label: 'Intervalo',
    disciplinaPadrao: 'Intervalo',
    imagem: './images/materias/etica.svg',
    corPadrao: 'orange',
    tipoAlerta: 'intervalo',
    somDescricao: 'Sinal sonoro escolar'
  },
  {
    key: 'portugues',
    label: 'Língua Portuguesa',
    disciplinaPadrao: 'Língua Portuguesa',
    imagem: './images/imagem-português.png',
    corPadrao: 'cyan',
    tipoAlerta: 'troca_aula',
    somDescricao: 'Sinal de troca de aula'
  },
  {
    key: 'matematica',
    label: 'Matemática',
    disciplinaPadrao: 'Matemática',
    imagem: './images/imagem-matemática.png',
    corPadrao: 'periwinkle',
    tipoAlerta: 'troca_aula',
    somDescricao: 'Sinal de troca de aula'
  },
  {
    key: 'ciencias',
    label: 'Ciências',
    disciplinaPadrao: 'Ciências',
    imagem: './images/ciencias (2).png',
    corPadrao: 'green',
    tipoAlerta: 'troca_aula',
    somDescricao: 'Sinal de troca de aula'
  },
  {
    key: 'historia',
    label: 'História',
    disciplinaPadrao: 'História',
    imagem: './images/materias/historia.svg',
    corPadrao: 'orange',
    tipoAlerta: 'troca_aula',
    somDescricao: 'Sinal de troca de aula'
  },
  {
    key: 'geografia',
    label: 'Geografia',
    disciplinaPadrao: 'Geografia',
    imagem: './images/materias/geografia.svg',
    corPadrao: 'periwinkle',
    tipoAlerta: 'troca_aula',
    somDescricao: 'Sinal de troca de aula'
  },
  {
    key: 'educacao_fisica',
    label: 'Práticas Esportivas',
    disciplinaPadrao: 'Práticas Esportivas',
    imagem: './images/materias/educacao-fisica.svg',
    corPadrao: 'cyan',
    tipoAlerta: 'troca_aula',
    somDescricao: 'Sinal de troca de aula'
  },
  {
    key: 'artes',
    label: 'Artes',
    disciplinaPadrao: 'Artes',
    imagem: './images/materias/artes.svg',
    corPadrao: 'purple',
    tipoAlerta: 'troca_aula',
    somDescricao: 'Sinal de troca de aula'
  },
  {
    key: 'ingles',
    label: 'Inglês',
    disciplinaPadrao: 'Inglês',
    imagem: './images/materias/ingles.svg',
    corPadrao: 'periwinkle',
    tipoAlerta: 'troca_aula',
    somDescricao: 'Sinal de troca de aula'
  },
  {
    key: 'robotica',
    label: 'Robótica / Tecnologia',
    disciplinaPadrao: 'Robótica',
    imagem: './images/materias/robotica.svg',
    corPadrao: 'purple',
    tipoAlerta: 'troca_aula',
    somDescricao: 'Sinal de troca de aula'
  },
  {
    key: 'musica',
    label: 'Música',
    disciplinaPadrao: 'Música',
    imagem: './images/materias/musica.svg',
    corPadrao: 'pink',
    tipoAlerta: 'troca_aula',
    somDescricao: 'Sinal de troca de aula'
  },
  {
    key: 'leitura',
    label: 'Leitura / Biblioteca',
    disciplinaPadrao: 'Leitura',
    imagem: './images/materias/leitura.svg',
    corPadrao: 'orange',
    tipoAlerta: 'troca_aula',
    somDescricao: 'Sinal de troca de aula'
  },
  {
    key: 'psc',
    label: 'PSC',
    disciplinaPadrao: 'PSC',
    imagem: './images/materias/etica.svg',
    corPadrao: 'periwinkle',
    tipoAlerta: 'troca_aula',
    somDescricao: 'Sinal de troca de aula'
  }
];

export const DIAS_SEMANA_AULAS = [
  { key: 'segunda', label: 'Segunda-feira', curto: 'Seg' },
  { key: 'terca', label: 'Terça-feira', curto: 'Ter' },
  { key: 'quarta', label: 'Quarta-feira', curto: 'Qua' },
  { key: 'quinta', label: 'Quinta-feira', curto: 'Qui' },
  { key: 'sexta', label: 'Sexta-feira', curto: 'Sex' }
];

export const SALAS_FUNDAMENTAL_2 = [
  { key: '3', label: '3º Ano' },
  { key: '4', label: '4º Ano' },
  { key: '5', label: '5º Ano' }
];

export function getDiaSemanaAulaInfo(diaKey = 'segunda') {
  const found = DIAS_SEMANA_AULAS.find((d) => d.key === diaKey);
  return found || DIAS_SEMANA_AULAS[0];
}

export function getSalaInfo(salaKey = '3') {
  const found = SALAS_FUNDAMENTAL_2.find((s) => s.key === String(salaKey));
  return found || SALAS_FUNDAMENTAL_2[0];
}

export const CORES_CARD_AULA = [
  { key: 'cyan', label: 'Ciano', hex: '#BDFFF5' },
  { key: 'orange', label: 'Laranja', hex: '#FFC560' },
  { key: 'periwinkle', label: 'Azul Lilás', hex: '#A6B2FF' },
  { key: 'purple', label: 'Lilás', hex: '#ECD2FF' },
  { key: 'green', label: 'Verde', hex: '#DCFCE7' },
  { key: 'pink', label: 'Rosa', hex: '#FFDDF4' }
];

function normalize(str = '') {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function getMateriaInfo(materiaKeyOrNome = '') {
  const norm = normalize(materiaKeyOrNome);
  if (!norm) return MATERIAS_FUNDAMENTAL_1[6];

  const exact = MATERIAS_FUNDAMENTAL_1.find(
    (m) => m.key === norm || normalize(m.label) === norm || normalize(m.disciplinaPadrao) === norm
  );
  if (exact) return exact;

  if (norm.includes('entrad') || norm.includes('bom dia')) return MATERIAS_FUNDAMENTAL_1[0];
  if (norm.includes('said')) return MATERIAS_FUNDAMENTAL_1[1];
  if (norm.includes('cafe') && norm.includes('manh')) return MATERIAS_FUNDAMENTAL_1[2];
  if (norm.includes('almoc')) return MATERIAS_FUNDAMENTAL_1[3];
  if (norm.includes('cafe') && norm.includes('tard')) return MATERIAS_FUNDAMENTAL_1[4];
  if (norm.includes('interv') || norm.includes('recreio')) return MATERIAS_FUNDAMENTAL_1[5];
  if (norm.includes('portug') || norm.includes('lingua')) return MATERIAS_FUNDAMENTAL_1[6];
  if (norm.includes('matem')) return MATERIAS_FUNDAMENTAL_1[7];
  if (norm.includes('cienc')) return MATERIAS_FUNDAMENTAL_1[8];
  if (norm.includes('hist')) return MATERIAS_FUNDAMENTAL_1[9];
  if (norm.includes('geog')) return MATERIAS_FUNDAMENTAL_1[10];
  if (norm.includes('fisic') || norm.includes('esport') || norm.includes('pratic')) return MATERIAS_FUNDAMENTAL_1[11];
  if (norm.includes('art')) return MATERIAS_FUNDAMENTAL_1[12];
  if (norm.includes('ingl')) return MATERIAS_FUNDAMENTAL_1[13];
  if (norm.includes('robot') || norm.includes('tecnolog') || norm.includes('inform')) return MATERIAS_FUNDAMENTAL_1[14];
  if (norm.includes('music')) return MATERIAS_FUNDAMENTAL_1[15];
  if (norm.includes('leitur') || norm.includes('bibliot')) return MATERIAS_FUNDAMENTAL_1[16];
  if (norm === 'psc' || norm.includes('psc')) return MATERIAS_FUNDAMENTAL_1[17];

  return MATERIAS_FUNDAMENTAL_1[6];
}

export function getCorCardHex(corKey = 'cyan') {
  const found = CORES_CARD_AULA.find((c) => c.key === corKey);
  if (found) return found.hex;
  if (corKey === 'blue') return '#A6B2FF';
  if (corKey === 'yellow') return '#FFC560';
  return '#BDFFF5';
}
