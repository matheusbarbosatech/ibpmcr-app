/**
 * Dados Oficiais da Igreja Batista Pentecostal Mundial em Carvalho Ramos (IBPM CR)
 * Atualizado com o Product Discovery real dos 84 cultos de 2026 + Gerador PIX BACEN EMV/BR Code
 */

export const CHURCH_INFO = {
  nomeCurto: 'IBPM Carvalho Ramos',
  nomeCompleto: 'Igreja Batista Pentecostal Mundial em Carvalho Ramos',
  lema: 'Uma igreja de coração ardente!',
  saudacao: 'Príncipes e princesas de coração ardente • Maranata!',
  cnpj: '30.039.267/0002-34',
  endereco: 'Rua Punta Del Este, 18 — Campo Grande (Carvalho Ramos)',
  cidadeUf: 'Rio de Janeiro — RJ • CEP 23078-415',
  centroComunhao: 'Centro de Comunhão IBPMCR — Bairro Salim (Campo Grande, RJ)',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Rua+Punta+Del+Este+18+Campo+Grande+Rio+de+Janeiro+RJ',
  youtubeUrl: 'https://www.youtube.com/@ibpmcr',
  youtubeChannelId: 'UCHhLxWRcCB-xKo0ifOQ8MVQ',
  youtubeHandle: '@ibpmcr',
  instagramUrl: 'https://www.instagram.com/ibpmcr',
  instagramHandle: '@ibpmcr',
  tiktokUrl: 'https://www.tiktok.com/@ibpmcr_',
  facebookUrl: 'https://www.facebook.com/share/6PpsGN2sFhuoUgYa/',
  linktreeUrl: 'https://linktr.ee/ibpmcr',
  whatsappSecretaria: '5521964314263',
  whatsappIntercessao: '5521989913903',
  pix: {
    chaveExibicao: '21 96431-4263',
    chaveEmv: '+5521964314263', // Padrão E.164 exigido pelo BACEN
    tipoChave: 'Telefone / Celular',
    banco: 'Banco Bradesco',
    titular: 'IBPM CARVALHO RAMOS',
    cidade: 'RIO DE JANEIRO',
    versiculoTexto:
      '"Cada um dê conforme determinou em seu coração, não com pesar ou por obrigação, pois Deus ama quem dá com alegria."',
    versiculoRef: '2 Coríntios 9:7',
  },
  historia: {
    fundacao: '27 de junho de 2009',
    marcos: [
      'Origens em 2002 e 1º culto em 27/06/2009 na casa do irmão Júlio e da irmã Cátia.',
      'Crescemos de uma pequena lojinha e garagem até o templo próprio na Rua Punta Del Este, 18.',
      'Em 2027 celebramos 18 anos de caminhada — com o Centro de Comunhão no Salim, a Escola Corações Ardentes (Tingui), obra missionária no Sertão do Piauí e extensão em Portugal.',
    ],
  },
  horariosFixos: [
    { dia: 'Domingo', horario: '18:00', titulo: 'Domingo de Celebração (1º Dom: Santa Ceia • LIBRAS)' },
    { dia: 'Domingo', horario: '09:00', titulo: 'EBD (Escola Bíblica Dominical) & Aulas de Batismo' },
    { dia: 'Quarta-feira', horario: '19:30', titulo: 'Quarta Profética — Culto de Poder e Milagres' },
    { dia: 'Quarta-feira', horario: '08:00', titulo: 'Jardim de Oração (08h às 09h • ideal para quem trabalha por escala)' },
    { dia: 'Segunda-feira', horario: '19:30', titulo: 'RCA — Reunião de Corações Ardentes (nos lares)' },
    { dia: 'Terça-feira', horario: '19:00', titulo: 'Missões: Sopão Solidário (saída na porta do templo)' },
    { dia: 'Domingo', horario: '06:30', titulo: 'Missões: Café Social para Pessoas em Situação de Rua' },
  ],
  agendaEspecial2027: [
    { titulo: 'Culto da Virada & Ceia da Gratidão', data: '31 de Dezembro • 21h30', local: 'Templo IBPMCR' },
    { titulo: '8 Dias de Clamor — Novos Começos', data: '03 a 10 de Janeiro de 2027 • 19h30', local: 'Templo IBPMCR (8 cultos seguidos)' },
    { titulo: 'Santa Ceia de Janeiro (Encerramento)', data: '10 de Janeiro de 2027 • 18h00', local: 'Templo IBPMCR' },
    { titulo: 'Conferência da Família (3 Noites)', data: 'Maio de 2027', local: 'Templo IBPMCR' },
    { titulo: 'Festividade de 18 Anos da IBPMCR', data: 'Agosto / Novembro de 2027', local: 'Templo & Sítio (3 dias)' },
  ],
} as const;

export interface PixDestino {
  id: string;
  label: string;
  txid: string;
  descricao: string;
  impacto: string;
}

export const PIX_DESTINOS: PixDestino[] = [
  {
    id: 'dizimo',
    label: 'Dízimo',
    txid: 'IBPMDIZIMO',
    descricao: 'DIZIMO IBPMCR',
    impacto: 'Sustenta a casa de Deus, templo climatizado, ministérios e obras.',
  },
  {
    id: 'oferta',
    label: 'Oferta Geral',
    txid: 'IBPMOFERTA',
    descricao: 'OFERTA IBPMCR',
    impacto: 'Semeia nos projetos semanais, evangelismo e acolhimento da igreja.',
  },
  {
    id: 'acao_social',
    label: 'Ação Social',
    txid: 'IBPMSOCIAL',
    descricao: 'ACAO SOCIAL IBPMCR',
    impacto: 'Cestas básicas, remédios para irmãos e Café Social / Sopão em Campo Grande.',
  },
  {
    id: 'missoes',
    label: 'Missões (Piauí)',
    txid: 'IBPMMISSOES',
    descricao: 'MISSOES PIAUI IBPMCR',
    impacto: 'Mantém nossa obra missionária no Sertão do Piauí e caravanas.',
  },
  {
    id: 'obras',
    label: 'Centro de Comunhão',
    txid: 'IBPMOBRAS',
    descricao: 'CENTRO COMUNHAO',
    impacto: 'Manutenção e estrutura do nosso Centro de Comunhão no Salim.',
  },
  {
    id: 'midia',
    label: 'Mídia & LIBRAS',
    txid: 'IBPMMIDIA',
    descricao: 'MIDIA LIBRAS IBPMCR',
    impacto: 'Câmera profissional para lives e transmissão inclusiva com LIBRAS.',
  },
  {
    id: 'kids',
    label: 'Salinha Kids & EBD',
    txid: 'IBPMKIDS',
    descricao: 'SALINHA KIDS IBPMCR',
    impacto: 'Materiais didáticos, bíblias ilustradas e recursos educativos para as crianças.',
  },
];

/**
 * Feature flags da V3.0 — permite estruturar áreas futuras (ex.: Cursos Online / EBD em vídeo)
 * sem expor conteúdo vazio antes das gravações oficiais.
 */
export const IBPMCR_FEATURES = {
  SHOW_COURSES_TAB: false, // Altere para true quando as primeiras videoaulas/cursos forem gravadas
  ENABLE_GAMES_HUB: true,
  ENABLE_CHECKIN_KIDS: true,
  ENABLE_MODO_CULTO: true,
} as const;

export interface VideoPlayItem {
  id: string;
  videoId: string;
  titulo: string;
  subtitulo: string;
  categoria: 'culto' | 'corte' | 'kids';
  serie: string;
  duracao: string;
  data: string;
  faixaEtaria?: string;
  versiculo?: string;
}

export interface CursoOnlineModulo {
  id: string;
  titulo: string;
  aulas: Array<{
    id: string;
    titulo: string;
    duracao: string;
    videoId?: string;
    materialPdfUrl?: string;
  }>;
}

export interface CursoOnlineEstrutura {
  id: string;
  titulo: string;
  instrutor: string;
  categoria: 'Discipulado' | 'Batismo' | 'Liderança RCA' | 'EBD' | 'Família';
  descricao: string;
  publicado: boolean;
  modulos: CursoOnlineModulo[];
}

export const IBPMCR_PLAY_CATALOG: VideoPlayItem[] = [
  // CULTOS E PALAVRAS REAIS DO CANAL @ibpmcr (UCHhLxWRcCB-xKo0ifOQ8MVQ)
  {
    id: 'Eu1j0stbyl4',
    videoId: 'Eu1j0stbyl4',
    titulo: 'Domingo de Celebração (27/12/2026)',
    subtitulo: 'Culto completo de celebração, louvor e Palavra na IBPM Carvalho Ramos.',
    categoria: 'culto',
    serie: 'Domingo de Celebração',
    duracao: 'Culto Completo',
    data: '27/12/2026',
  },
  {
    id: 'gdWjLXIruJs',
    videoId: 'gdWjLXIruJs',
    titulo: 'Quarta Profética (23/12/2026)',
    subtitulo: 'Noite de clamor, intercessão e fé viva na Palavra.',
    categoria: 'culto',
    serie: 'Quarta Profética',
    duracao: 'Culto Completo',
    data: '23/12/2026',
  },
  {
    id: 'tZiVakeLDlY',
    videoId: 'tZiVakeLDlY',
    titulo: 'Domingo — Culto de Natal (20/12/2026)',
    subtitulo: 'Celebrando o nascimento de Jesus com toda a família IBPMCR.',
    categoria: 'culto',
    serie: 'Domingo de Celebração',
    duracao: 'Culto Especial',
    data: '20/12/2026',
    versiculo: 'Lucas 2:11',
  },
  {
    id: 'kerl3BaazWs',
    videoId: 'kerl3BaazWs',
    titulo: 'Estações (Ao Vivo) — Larissa Liz',
    subtitulo: 'Louvor ao vivo gravado na IBPM Carvalho Ramos.',
    categoria: 'culto',
    serie: 'Louvor Ao Vivo',
    duracao: 'Louvor',
    data: '15/12/2026',
  },
  {
    id: 'IbqCzFyfMxA',
    videoId: 'IbqCzFyfMxA',
    titulo: 'Domingo de Celebração — O Convite (13/12/2026)',
    subtitulo: 'Uma palavra profética sobre responder ao chamado de Deus sem reservas.',
    categoria: 'culto',
    serie: 'Domingo de Celebração',
    duracao: 'Culto Completo',
    data: '13/12/2026',
    versiculo: 'Mateus 11:28',
  },
  {
    id: 'rvpamcQXgeM',
    videoId: 'rvpamcQXgeM',
    titulo: 'Quarta Profética (09/12/2026)',
    subtitulo: 'Culto de poder, cura e renovo no meio da semana.',
    categoria: 'culto',
    serie: 'Quarta Profética',
    duracao: 'Culto Completo',
    data: '09/12/2026',
  },
  {
    id: 'SB9wXB37yaQ',
    videoId: 'SB9wXB37yaQ',
    titulo: 'Não Tenha Medo Desse Novo Ciclo! — Pr. Anderson Medeiros',
    subtitulo: 'Palavra profética de encorajamento e direção para o novo tempo.',
    categoria: 'culto',
    serie: 'Palavra Pastoral',
    duracao: 'Mensagem',
    data: '08/12/2026',
  },
  {
    id: 'J4djDktYqfc',
    videoId: 'J4djDktYqfc',
    titulo: 'Domingo — Santa Ceia do Senhor (06/12/2026)',
    subtitulo: 'Comunhão, aliança e renovo espiritual no 1º domingo do mês.',
    categoria: 'culto',
    serie: 'Domingo de Celebração',
    duracao: 'Santa Ceia',
    data: '06/12/2026',
    versiculo: '1 Coríntios 11:24',
  },
  {
    id: 'egORWGn8KCY',
    videoId: 'egORWGn8KCY',
    titulo: 'Cansado de Esperar? Quando Deus Parece Demorar — Bruno Chagas',
    subtitulo: 'Edificação na Palavra para fortalecer a fé na espera.',
    categoria: 'culto',
    serie: 'Palavra Pastoral',
    duracao: 'Mensagem',
    data: '01/12/2026',
  },
  {
    id: 'vF8IolQ-Vbs',
    videoId: 'vF8IolQ-Vbs',
    titulo: 'Domingo de Celebração (29/11/2026)',
    subtitulo: 'Culto dominical completo com adoração e exposição bíblica.',
    categoria: 'culto',
    serie: 'Domingo de Celebração',
    duracao: 'Culto Completo',
    data: '29/11/2026',
  },
  {
    id: '8n2FuXsADng',
    videoId: '8n2FuXsADng',
    titulo: 'Quarta Profética (25/11/2026)',
    subtitulo: 'Culto de quarta-feira com intercessão e Palavra.',
    categoria: 'culto',
    serie: 'Quarta Profética',
    duracao: 'Culto Completo',
    data: '25/11/2026',
  },
];

/**
 * Arquitetura pronta para receber os Cursos Online / Videoaulas gravadas pela IBPMCR
 * (Ativada pela flag IBPMCR_FEATURES.SHOW_COURSES_TAB = true)
 */
export const CURSOS_ONLINE_BLUEPRINT: CursoOnlineEstrutura[] = [
  {
    id: 'curso-batismo-ibpmcr',
    titulo: 'Trilha do Batismo & Novos Começos',
    instrutor: 'Liderança Pastoral IBPMCR',
    categoria: 'Batismo',
    descricao: 'Videoaulas práticas sobre salvação, batismo nas águas, vida devocional e aliança com a igreja.',
    publicado: false,
    modulos: [
      {
        id: 'm1',
        titulo: 'Módulo 1 — Fundamentos da Fé',
        aulas: [
          { id: 'a1', titulo: 'O que é o novo nascimento?', duracao: '12 min' },
          { id: 'a2', titulo: 'O significado do batismo nas águas', duracao: '15 min' },
        ],
      },
    ],
  },
  {
    id: 'curso-lideres-rca',
    titulo: 'Escola de Líderes & Anfitriões de RCA',
    instrutor: 'Pr. Anderson & Equipe',
    categoria: 'Liderança RCA',
    descricao: 'Como acolher vidas nos lares, conduzir a palavra na RCA e cuidar de pessoas com amor.',
    publicado: false,
    modulos: [
      {
        id: 'm2',
        titulo: 'Módulo 1 — Coração de Pastor no Lar',
        aulas: [
          { id: 'a3', titulo: 'A visão da RCA na IBPMCR', duracao: '18 min' },
          { id: 'a4', titulo: 'Acolhendo visitantes e formando discípulos', duracao: '16 min' },
        ],
      },
    ],
  },
  {
    id: 'curso-ebd-panoramica',
    titulo: 'EBD Online — Panorama Bíblico Completo',
    instrutor: 'Professores EBD IBPMCR',
    categoria: 'EBD',
    descricao: 'Estudo organizado de Gênesis a Apocalipse para quem trabalha por escala e quer acompanhar de casa.',
    publicado: false,
    modulos: [
      {
        id: 'm3',
        titulo: 'Módulo 1 — Pentateuco e Alianças',
        aulas: [
          { id: 'a5', titulo: 'Criação, Queda e Promessa em Gênesis', duracao: '22 min' },
        ],
      },
    ],
  },
];

export interface CantinaItemSeed {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  categoria: string;
  ativo: boolean;
  esgotado: boolean;
}

export const CANTINA_DEFAULT_ITEMS: CantinaItemSeed[] = [
  {
    id: 'seed-coxinha',
    nome: 'Combo Coxinha de Galinha + Refri',
    descricao: 'Coxinha quentinha + copo de refrigerante ou suco',
    preco: 8,
    categoria: 'Combo R$ 8',
    ativo: true,
    esgotado: false,
  },
  {
    id: 'seed-aipim',
    nome: 'Combo Bolinho de Aipim c/ Carne Seca + Refri',
    descricao: 'Bolinho artesanal recheado + copo de refrigerante',
    preco: 8,
    categoria: 'Combo R$ 8',
    ativo: true,
    esgotado: false,
  },
  {
    id: 'seed-empadao',
    nome: 'Combo Empadão da Cerdileia + Refri',
    descricao: 'Empadão caseiro tradicional da igreja + guaraná',
    preco: 8,
    categoria: 'Combo R$ 8',
    ativo: true,
    esgotado: false,
  },
  {
    id: 'seed-minipizza',
    nome: 'Combo Mini Pizza + Refri',
    descricao: 'Mini pizza assada na hora + copo de refrigerante',
    preco: 8,
    categoria: 'Combo R$ 8',
    ativo: true,
    esgotado: false,
  },
  {
    id: 'seed-pastel',
    nome: 'Combo Pastel de Forno + Refri',
    descricao: 'Sabores frango, carne ou queijo + copo de refrigerante',
    preco: 8,
    categoria: 'Combo R$ 8',
    ativo: true,
    esgotado: false,
  },
  {
    id: 'seed-joelho',
    nome: 'Combo Joelho / Hambúrguer + Refri',
    descricao: 'Salgado assado + copo de refrigerante ou suco',
    preco: 8,
    categoria: 'Combo R$ 8',
    ativo: true,
    esgotado: false,
  },
  {
    id: 'seed-quentinha',
    nome: 'Quentinha / Jantinha Completa',
    descricao: 'Arroz, feijão, farofa, macarronese e frango empanado',
    preco: 12,
    categoria: 'Refeição',
    ativo: true,
    esgotado: false,
  },
];

export const FACE_A_FACE_EVENT = {
  titulo: 'FACE A FACE',
  subtitulo: 'Um Encontro de Coração Ardente!',
  local: 'Sítio Peniel — Seropédica, RJ (ônibus saindo da porta da igreja sexta às 20h)',
  valorTexto: 'R$ 220,00',
  valorCasalTexto: 'R$ 350,00 (Casal)',
  valorNumerico: 220,
  formularioUrl: 'https://forms.gle/rzhK782T7MVzgbCR7',
  whatsappSecretariaUrl:
    'https://wa.me/5521964314284?text=Ol%C3%A1!%20%0AQuero%20mais%20informa%C3%A7%C3%B5es%20sobre%20o%20*_Face%20A%20Face_*.',
  whatsappSecretariaExibicao: '(21) 96431-4284',
  whatsappIntercessaoUrl:
    'https://wa.me/5521989913903?text=Ol%C3%A1!%20%0AVim%20fazer%20meu%20*_Pedido%20de%20Ora%C3%A7%C3%A3o_*.',
  whatsappIntercessaoExibicao: '(21) 98991-3903',
  instagramUrl: 'https://www.instagram.com/ibpmcr/',
  mapsUrl: 'https://maps.app.goo.gl/P5aMwxxjbBCURKkJ7',
  enderecoCurto: 'Rua Punta Del Este, 18, Campo Grande — RJ',
  pixCnpjLimpo: '30039267000234',
  pixCnpjFormatado: '30.039.267/0002-34',
  termos: [
    'Valor individual: R$ 220,00 (inclui ônibus, hospedagem e 7 refeições completas).',
    'Condição especial para casais: R$ 350,00 (fale com a liderança/secretaria).',
    'A inscrição será confirmada somente após o pagamento da 1ª parcela.',
    'Formas de pagamento: Dinheiro, Pix e Cartão (sujeito a juros da máquina).',
    'Em caso de desistência, não haverá devolução dos valores já pagos.',
  ],
  colors: {
    bg: '#1E0A02',
    cardBg: '#33170A',
    cardBgSoft: '#281106',
    gold: '#E6B467',
    cream: '#F6E8CB',
    white: '#FFFFFF',
    muted: '#D4BEA0',
  },
} as const;

function tlv(id: string, value: string): string {
  const len = String(value.length).padStart(2, '0');
  return `${id}${len}${value}`;
}

function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function gerarPixCopiaECola(
  valorOpcional?: number,
  descricao = 'DIZIMO OFERTA',
  chaveOverride?: string,
  txidOverride = 'IBPMCR'
): string {
  const chave = chaveOverride || CHURCH_INFO.pix.chaveEmv;
  const cleanTxid = txidOverride.replace(/[^A-Za-z0-9]/g, '').slice(0, 20) || 'IBPMCR';
  const merchantAccount = tlv(
    '26',
    tlv('00', 'br.gov.bcb.pix') +
      tlv('01', chave) +
      tlv('02', descricao.slice(0, 25))
  );

  const amountField =
    valorOpcional && valorOpcional > 0 ? tlv('54', valorOpcional.toFixed(2)) : '';

  const payloadSemCrc =
    tlv('00', '01') +
    merchantAccount +
    tlv('52', '0000') +
    tlv('53', '986') +
    amountField +
    tlv('58', 'BR') +
    tlv('59', CHURCH_INFO.pix.titular.slice(0, 25)) +
    tlv('60', CHURCH_INFO.pix.cidade.slice(0, 15)) +
    tlv('62', tlv('05', cleanTxid)) +
    '6304';

  return payloadSemCrc + crc16Ccitt(payloadSemCrc);
}

export function getPixQrCodeUrl(payload: string): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data=${encodeURIComponent(payload)}`;
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const clean = phoneDigits.replace(/\D/g, '');
  const full = clean.startsWith('55') ? clean : `55${clean}`;
  return `https://wa.me/${full}?text=${encodeURIComponent(message)}`;
}
