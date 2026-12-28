/**
 * Banco de Dados Rico de Jogos Bíblicos — IBPMCR Jogos V3.0
 * - Modo Adultos & Jovens (Termo Bíblico, Conexões, Quiz/Quem Sou Eu, Complete o Versículo & Caça-Palavras)
 * - Modo Salinha Kids (3–5 anos Pequenos & 6–10 anos Exploradores + Modo Professora)
 */

/* ============================================================================
 * 1. TERMO BÍBLICO (PALAVRA DO DIA — 5 LETRAS SEM ACENTO PARA TECLADO LIMPO)
 * ============================================================================ */
export interface TermoPalavra {
  palavra: string; // exatamente 5 letras maiúsculas sem acento
  exibicao: string; // com acento bonito
  dica: string;
  versiculo: string;
  referencia: string;
}

export const TERMO_PALAVRAS: TermoPalavra[] = [
  {
    palavra: 'GRACA',
    exibicao: 'GRAÇA',
    dica: 'Favor imerecido de Deus derramado sobre nós.',
    versiculo: 'Porque pela graça sois salvos, mediante a fé; e isto não vem de vós; é dom de Deus.',
    referencia: 'Efésios 2:8',
  },
  {
    palavra: 'SALMO',
    exibicao: 'SALMO',
    dica: 'Cântico de louvor e oração escrito em grande parte por Davi.',
    versiculo: 'O Senhor é o meu pastor; nada me faltará.',
    referencia: 'Salmos 23:1',
  },
  {
    palavra: 'SINAI',
    exibicao: 'SINAI',
    dica: 'Monte onde Moisés recebeu as tábuas dos Dez Mandamentos.',
    versiculo: 'Todo o monte Sinai fumegava, porque o Senhor descera sobre ele em fogo.',
    referencia: 'Êxodo 19:18',
  },
  {
    palavra: 'PEDRO',
    exibicao: 'PEDRO',
    dica: 'Apóstolo pescador que andou sobre as águas ao chamado de Jesus.',
    versiculo: 'Tu és o Cristo, o Filho do Deus vivo.',
    referencia: 'Mateus 16:16',
  },
  {
    palavra: 'JESUS',
    exibicao: 'JESUS',
    dica: 'O nome que está acima de todo nome, nosso Salvador.',
    versiculo: 'Eu sou o caminho, a verdade e a vida.',
    referencia: 'João 14:6',
  },
  {
    palavra: 'ALTAR',
    exibicao: 'ALTAR',
    dica: 'Lugar de consagração, entrega e adoração ao Senhor.',
    versiculo: 'O fogo arderá continuamente sobre o altar; não se apagará.',
    referencia: 'Levítico 6:13',
  },
  {
    palavra: 'PAULO',
    exibicao: 'PAULO',
    dica: 'Apóstolo dos gentios que escreveu grande parte do Novo Testamento.',
    versiculo: 'Tudo posso naquele que me fortalece.',
    referencia: 'Filipenses 4:13',
  },
  {
    palavra: 'ESTER',
    exibicao: 'ESTER',
    dica: 'Rainha corajosa usada por Deus para livrar o seu povo.',
    versiculo: 'Quem sabe se não foi para um momento como este que você chegou à posição de rainha?',
    referencia: 'Ester 4:14',
  },
  {
    palavra: 'PROVA',
    exibicao: 'PROVA',
    dica: 'Momento difícil que produz perseverança e fé aprovada.',
    versiculo: 'Bem-aventurado o homem que suporta com perseverança a provação.',
    referencia: 'Tiago 1:12',
  },
  {
    palavra: 'MONTE',
    exibicao: 'MONTE',
    dica: 'Lugar alto onde Jesus costumava subir para orar e ensinar.',
    versiculo: 'Elevo os meus olhos para os montes: de onde me virá o socorro?',
    referencia: 'Salmos 121:1',
  },
  {
    palavra: 'REINO',
    exibicao: 'REINO',
    dica: 'Governo eterno de Deus que Jesus veio anunciar.',
    versiculo: 'Buscai, pois, em primeiro lugar, o seu reino e a sua justiça.',
    referencia: 'Mateus 6:33',
  },
  {
    palavra: 'CLAMA',
    exibicao: 'CLAMA',
    dica: 'Verbo que Deus usa em Jeremias 33:3 para nos convidar à oração.',
    versiculo: 'Clama a mim, e responder-te-ei e anunciar-te-ei coisas grandes e firmes.',
    referencia: 'Jeremias 33:3',
  },
  {
    palavra: 'UNCAO',
    exibicao: 'UNÇÃO',
    dica: 'Capacitação sobrenatural do Espírito Santo sobre a vida do crente.',
    versiculo: 'O Espírito do Senhor está sobre mim, pelo que me ungiu para evangelizar.',
    referencia: 'Lucas 4:18',
  },
  {
    palavra: 'MANSO',
    exibicao: 'MANSO',
    dica: 'Característica do coração de Jesus e fruto do Espírito.',
    versiculo: 'Bem-aventurados os mansos, porque herdarão a terra.',
    referencia: 'Mateus 5:5',
  },
  {
    palavra: 'JUSTO',
    exibicao: 'JUSTO',
    dica: 'Aquele que vive pela fé e anda em retidão diante de Deus.',
    versiculo: 'O justo viverá pela fé.',
    referencia: 'Romanos 1:17',
  },
  {
    palavra: 'SANTO',
    exibicao: 'SANTO',
    dica: 'Separado para Deus; atributo proclamado pelos serafins em Isaías 6.',
    versiculo: 'Santo, santo, santo é o Senhor dos Exércitos; toda a terra está cheia da sua glória.',
    referencia: 'Isaías 6:3',
  },
  {
    palavra: 'TEMPO',
    exibicao: 'TEMPO',
    dica: 'Em Eclesiastes 3, há um determinado para todo propósito debaixo do céu.',
    versiculo: 'Tudo tem o seu tempo determinado, e há tempo para todo propósito.',
    referencia: 'Eclesiastes 3:1',
  },
  {
    palavra: 'TIAGO',
    exibicao: 'TIAGO',
    dica: 'Autor da carta que ensina que a fé sem obras é morta.',
    versiculo: 'Chegai-vos a Deus, e ele se chegará a vós outros.',
    referencia: 'Tiago 4:8',
  },
  {
    palavra: 'MARIA',
    exibicao: 'MARIA',
    dica: 'Jovem serva que disse "cumpra-se em mim segundo a tua palavra".',
    versiculo: 'Eis aqui a serva do Senhor; que se cumpra em mim conforme a tua palavra.',
    referencia: 'Lucas 1:38',
  },
  {
    palavra: 'LUCAS',
    exibicao: 'LUCAS',
    dica: 'Médico amado que escreveu um Evangelho e o livro de Atos.',
    versiculo: 'Pois o Filho do Homem veio buscar e salvar o perdido.',
    referencia: 'Lucas 19:10',
  },
];

export function getDailyTermoIndex(offset = 0): number {
  const epoch = new Date(2026, 0, 1).getTime();
  const today = new Date();
  const days = Math.floor((today.getTime() - epoch) / (1000 * 60 * 60 * 24));
  const idx = (days + offset) % TERMO_PALAVRAS.length;
  return idx < 0 ? idx + TERMO_PALAVRAS.length : idx;
}

/* ============================================================================
 * 2. CONEXÕES BÍBLICAS (ESTILO NYT CONNECTIONS — 4 GRUPOS DE 4 PALAVRAS)
 * ============================================================================ */
export interface ConexaoGrupo {
  titulo: string;
  cor: string;
  textoCor: string;
  palavras: [string, string, string, string];
  explicacao: string;
}

export interface ConexaoTabuleiro {
  id: string;
  titulo: string;
  grupos: [ConexaoGrupo, ConexaoGrupo, ConexaoGrupo, ConexaoGrupo];
}

export const CONEXOES_TABULEIROS: ConexaoTabuleiro[] = [
  {
    id: 'conn-1',
    titulo: 'Desafio #1 — Pilares das Escrituras',
    grupos: [
      {
        titulo: '4 Evangelistas',
        cor: '#DCFCE7',
        textoCor: '#166534',
        palavras: ['MATEUS', 'MARCOS', 'LUCAS', 'JOÃO'],
        explicacao: 'Os quatro livros que narram a vida, morte e ressurreição de Jesus.',
      },
      {
        titulo: '4 Frutos do Espírito (Gl 5:22)',
        cor: '#FEF3C7',
        textoCor: '#92400E',
        palavras: ['AMOR', 'ALEGRIA', 'PAZ', 'BONDADE'],
        explicacao: 'Virtudes produzidas pelo Espírito Santo na vida do cristão.',
      },
      {
        titulo: '4 Profetas Maiores',
        cor: '#FEE2E2',
        textoCor: '#991B1B',
        palavras: ['ISAÍAS', 'JEREMIAS', 'EZEQUIEL', 'DANIEL'],
        explicacao: 'Profetas cujos livros têm grande extensão no Antigo Testamento.',
      },
      {
        titulo: '4 Peças da Armadura de Deus (Ef 6)',
        cor: '#E7E5E4',
        textoCor: '#292524',
        palavras: ['ESCUDO', 'CAPACETE', 'ESPADA', 'COURAÇA'],
        explicacao: 'Símbolos espirituais da fé, salvação, Palavra e justiça.',
      },
    ],
  },
  {
    id: 'conn-2',
    titulo: 'Desafio #2 — Histórias & Lugares',
    grupos: [
      {
        titulo: '4 Livros do Pentateuco',
        cor: '#DCFCE7',
        textoCor: '#166534',
        palavras: ['GÊNESIS', 'ÊXODO', 'LEVÍTICO', 'NÚMEROS'],
        explicacao: 'Os primeiros livros da Bíblia atribuídos a Moisés.',
      },
      {
        titulo: '4 Mulheres de Fé',
        cor: '#FEF3C7',
        textoCor: '#92400E',
        palavras: ['RUTE', 'ESTER', 'DÉBORA', 'SARA'],
        explicacao: 'Mulheres que marcaram a história da redenção com coragem e fé.',
      },
      {
        titulo: '4 Montes Bíblicos',
        cor: '#FEE2E2',
        textoCor: '#991B1B',
        palavras: ['SINAI', 'CARMELO', 'OLIVEIRAS', 'SIÃO'],
        explicacao: 'Montes ligados à Lei, ao fogo de Elias, à oração de Jesus e a Jerusalém.',
      },
      {
        titulo: '4 Símbolos do Espírito Santo',
        cor: '#E7E5E4',
        textoCor: '#292524',
        palavras: ['FOGO', 'POMBA', 'VENTO', 'ÓLEO'],
        explicacao: 'Imagens usadas nas Escrituras para revelar a ação do Espírito.',
      },
    ],
  },
  {
    id: 'conn-3',
    titulo: 'Desafio #3 — Milagres & Reis',
    grupos: [
      {
        titulo: '4 Reis de Israel/Judá',
        cor: '#DCFCE7',
        textoCor: '#166534',
        palavras: ['SAUL', 'DAVI', 'SALOMÃO', 'JOSIAS'],
        explicacao: 'Monarcas marcantes nos livros de Samuel, Reis e Crônicas.',
      },
      {
        titulo: '4 Pragas do Egito',
        cor: '#FEF3C7',
        textoCor: '#92400E',
        palavras: ['RÃS', 'PIOLHOS', 'GAFANHOTOS', 'TREVAS'],
        explicacao: 'Sinais enviados por Deus antes da libertação de Israel no Êxodo.',
      },
      {
        titulo: '4 Cartas de Paulo',
        cor: '#FEE2E2',
        textoCor: '#991B1B',
        palavras: ['ROMANOS', 'GÁLATAS', 'EFÉSIOS', 'FILIPENSES'],
        explicacao: 'Epístolas paulinas que edificam a doutrina e a vida da igreja.',
      },
      {
        titulo: '4 Elementos de Milagres de Jesus',
        cor: '#E7E5E4',
        textoCor: '#292524',
        palavras: ['PÃES', 'PEIXES', 'VINHO', 'LODO'],
        explicacao: 'Usados na multiplicação, nas bodas de Caná e na cura do cego.',
      },
    ],
  },
];

/* ============================================================================
 * 3. QUIZ "QUEM SOU EU?" & DESAFIO EBD (ADULTOS E JOVENS)
 * ============================================================================ */
export interface QuizPergunta {
  id: string;
  categoria: 'Quem Sou Eu?' | 'Antigo Testamento' | 'Evangelhos' | 'Atos & Cartas';
  pergunta: string;
  dicas?: string[];
  opcoes: [string, string, string, string];
  correta: number;
  explicacao: string;
  referencia: string;
}

export const QUIZ_PERGUNTAS: QuizPergunta[] = [
  {
    id: 'q1',
    categoria: 'Quem Sou Eu?',
    pergunta: 'Quem sou eu na Bíblia?',
    dicas: [
      '1. Fui vendido pelos meus próprios irmãos e levado ao Egito.',
      '2. Deus me deu sabedoria para interpretar os sonhos do Faraó.',
      '3. Tornei-me governador do Egito e perdoei minha família.',
    ],
    opcoes: ['Moisés', 'José do Egito', 'Daniel', 'Samuel'],
    correta: 1,
    explicacao: 'José manteve a fidelidade a Deus na prisão e no palácio, salvando sua família da fome.',
    referencia: 'Gênesis 41–45',
  },
  {
    id: 'q2',
    categoria: 'Quem Sou Eu?',
    pergunta: 'Quem sou eu na Bíblia?',
    dicas: [
      '1. Eu subi em uma figueira-brava (sicômoro) porque era pequeno de estatura.',
      '2. Era chefe dos cobradores de impostos em Jericó.',
      '3. Jesus me chamou pelo nome e jantou na minha casa.',
    ],
    opcoes: ['Mateus', 'Zaqueu', 'Bartimeu', 'Nicodemos'],
    correta: 1,
    explicacao: 'O encontro de Zaqueu com Jesus transformou seu coração e sua casa inteira.',
    referencia: 'Lucas 19:1-10',
  },
  {
    id: 'q3',
    categoria: 'Quem Sou Eu?',
    pergunta: 'Quem sou eu na Bíblia?',
    dicas: [
      '1. Meu nome significa "estrela" e fui criada pelo meu primo Mardoqueu.',
      '2. Jejum de 3 dias antecedeu minha entrada corajosa diante do rei.',
      '3. Deus me usou para livrar o povo judeu na Pérsia.',
    ],
    opcoes: ['Rute', 'Ana', 'Ester', 'Débora'],
    correta: 2,
    explicacao: 'A rainha Ester arriscou a própria vida confiando na providência de Deus.',
    referencia: 'Ester 4:14-16',
  },
  {
    id: 'q4',
    categoria: 'Quem Sou Eu?',
    pergunta: 'Quem sou eu na Bíblia?',
    dicas: [
      '1. Fui lançado na cova dos leões por não parar de orar três vezes ao dia.',
      '2. Recusei contaminar-me com as iguarias do rei da Babilônia.',
      '3. Deus enviou Seu anjo e fechou a boca dos leões.',
    ],
    opcoes: ['Daniel', 'Elias', 'Ezequiel', 'Sadraque'],
    correta: 0,
    explicacao: 'Daniel permaneceu firme na oração mesmo sob decreto real contrário.',
    referencia: 'Daniel 6:10-22',
  },
  {
    id: 'q5',
    categoria: 'Evangelhos',
    pergunta: 'Qual foi o primeiro milagre registrado de Jesus no Evangelho de João?',
    opcoes: [
      'Multiplicação dos pães e peixes',
      'Cura do cego de nascença',
      'Transformação de água em vinho em Caná',
      'Ressurreição de Lázaro',
    ],
    correta: 2,
    explicacao: 'Nas bodas de Caná da Galileia, Jesus manifestou Sua glória pela primeira vez.',
    referencia: 'João 2:1-11',
  },
  {
    id: 'q6',
    categoria: 'Evangelhos',
    pergunta: 'Em Lucas 24, o que os discípulos de Emaús disseram que ardia dentro deles enquanto Jesus falava?',
    opcoes: ['O coração', 'A mente', 'Os olhos', 'As mãos'],
    correta: 0,
    explicacao: '"Não nos ardia o coração quando Ele nos falava pelo caminho e nos explicava as Escrituras?" — lema da IBPMCR!',
    referencia: 'Lucas 24:32',
  },
  {
    id: 'q7',
    categoria: 'Atos & Cartas',
    pergunta: 'Em qual livro lemos que "Deus ama quem dá com alegria"?',
    opcoes: ['Romanos', '2 Coríntios', 'Filipenses', 'Hebreus'],
    correta: 1,
    explicacao: 'Paulo ensina sobre generosidade voluntária e alegre em 2 Coríntios 9:7.',
    referencia: '2 Coríntios 9:7',
  },
  {
    id: 'q8',
    categoria: 'Atos & Cartas',
    pergunta: 'Qual dia marcou o derramamento do Espírito Santo sobre quase 120 discípulos no cenáculo?',
    opcoes: ['Páscoa', 'Tabernáculos', 'Pentecostes', 'Purim'],
    correta: 2,
    explicacao: 'No dia de Pentecostes, todos ficaram cheios do Espírito Santo e a igreja nasceu com poder.',
    referencia: 'Atos 2:1-4',
  },
  {
    id: 'q9',
    categoria: 'Antigo Testamento',
    pergunta: 'Quantas pedras lisas Davi escolheu no ribeiro antes de enfrentar Golias?',
    opcoes: ['Uma pedra', 'Três pedras', 'Cinco pedras', 'Sete pedras'],
    correta: 2,
    explicacao: 'Davi pegou cinco pedras lisas, mas venceu o gigante logo com a primeira em nome do Senhor.',
    referencia: '1 Samuel 17:40-49',
  },
  {
    id: 'q10',
    categoria: 'Antigo Testamento',
    pergunta: 'Qual profeta desafiou os profetas de Baal no Monte Carmelo e viu fogo descer do céu?',
    opcoes: ['Eliseu', 'Elias', 'Isaías', 'Samuel'],
    correta: 1,
    explicacao: 'Deus respondeu à oração de Elias com fogo, provando ao povo que só o Senhor é Deus.',
    referencia: '1 Reis 18:36-39',
  },
  {
    id: 'q11',
    categoria: 'Atos & Cartas',
    pergunta: 'Qual capítulo da Bíblia é conhecido como o "Hino do Amor"?',
    opcoes: ['Romanos 8', '1 Coríntios 13', 'Hebreus 11', 'Salmos 91'],
    correta: 1,
    explicacao: '1 Coríntios 13 descreve o amor paciente, bondoso e eterno acima de todos os dons.',
    referencia: '1 Coríntios 13',
  },
  {
    id: 'q12',
    categoria: 'Evangelhos',
    pergunta: 'Na parábola da Ovelha Perdida, quantas ovelhas o pastor deixou no campo para buscar a que se perdeu?',
    opcoes: ['12 ovelhas', '50 ovelhas', '99 ovelhas', '100 ovelhas'],
    correta: 2,
    explicacao: 'Cada vida tem valor infinito para Jesus — há festa no céu por um pecador que se arrepende!',
    referencia: 'Lucas 15:4-7',
  },
];

/* ============================================================================
 * 4. COMPLETE O VERSÍCULO & CAÇA-PALAVRAS (PÚBLICO 40+/50+ & FAMÍLIAS)
 * ============================================================================ */
export interface CompleteVersiculoItem {
  id: string;
  antes: string;
  lacuna: string;
  depois: string;
  opcoes: [string, string, string];
  referencia: string;
}

export const COMPLETE_VERSICULOS: CompleteVersiculoItem[] = [
  {
    id: 'cv1',
    antes: 'Lâmpada para os meus pés é a tua ',
    lacuna: 'Palavra',
    depois: ', e luz para o meu caminho.',
    opcoes: ['Palavra', 'Graça', 'Bandeira'],
    referencia: 'Salmos 119:105',
  },
  {
    id: 'cv2',
    antes: 'Entrega o teu caminho ao Senhor, ',
    lacuna: 'confia',
    depois: ' nele, e o mais ele fará.',
    opcoes: ['corre', 'confia', 'fala'],
    referencia: 'Salmos 37:5',
  },
  {
    id: 'cv3',
    antes: 'O choro pode durar uma noite, mas a ',
    lacuna: 'alegria',
    depois: ' vem pela manhã.',
    opcoes: ['calma', 'alegria', 'chuva'],
    referencia: 'Salmos 30:5',
  },
  {
    id: 'cv4',
    antes: 'Porque onde estiverem dois ou três reunidos em meu ',
    lacuna: 'nome',
    depois: ', ali estou no meio deles.',
    opcoes: ['templo', 'nome', 'monte'],
    referencia: 'Mateus 18:20',
  },
  {
    id: 'cv5',
    antes: 'Esforça-te, e tem bom ',
    lacuna: 'ânimo',
    depois: '; não temas, nem te espantes, porque o Senhor é contigo.',
    opcoes: ['ânimo', 'passo', 'plano'],
    referencia: 'Josué 1:9',
  },
];

export interface CacaPalavrasPuzzle {
  id: string;
  tema: string;
  grid: string[]; // 8 linhas x 8 colunas
  palavras: Array<{ palavra: string; dica: string; coords: Array<[number, number]> }>;
}

export const CACA_PALAVRAS_BIBLICO: CacaPalavrasPuzzle = {
  id: 'cp-frutos',
  tema: 'Frutos do Espírito & Fé',
  grid: [
    'AMORXPAZ',
    'LDFEDAVI',
    'EGARCANO',
    'GRACAJSE',
    'RUIZEMAL',
    'IELIASRU',
    'ANOEJESU',
    'ORACAOTZ',
  ],
  palavras: [
    {
      palavra: 'AMOR',
      dica: 'Maior de todos os mandamentos (1 Co 13)',
      coords: [
        [0, 0],
        [0, 1],
        [0, 2],
        [0, 3],
      ],
    },
    {
      palavra: 'PAZ',
      dica: 'A que excede todo entendimento (Fp 4:7)',
      coords: [
        [0, 5],
        [0, 6],
        [0, 7],
      ],
    },
    {
      palavra: 'DAVI',
      dica: 'Rei segundo o coração de Deus',
      coords: [
        [1, 4],
        [1, 5],
        [1, 6],
        [1, 7],
      ],
    },
    {
      palavra: 'ARCA',
      dica: 'Construída por Noé em obediência',
      coords: [
        [2, 2],
        [2, 3],
        [2, 4],
        [2, 5],
      ],
    },
    {
      palavra: 'GRACA',
      dica: 'Favor imerecido de Deus (Ef 2:8)',
      coords: [
        [3, 0],
        [3, 1],
        [3, 2],
        [3, 3],
        [3, 4],
      ],
    },
    {
      palavra: 'ELIAS',
      dica: 'Profeta do fogo no Monte Carmelo',
      coords: [
        [5, 1],
        [5, 2],
        [5, 3],
        [5, 4],
        [5, 5],
      ],
    },
    {
      palavra: 'ORACAO',
      dica: 'Conversa diária com o Pai',
      coords: [
        [7, 0],
        [7, 1],
        [7, 2],
        [7, 3],
        [7, 4],
        [7, 5],
      ],
    },
  ],
};

/* ============================================================================
 * 5. MODO SALINHA KIDS (3–5 ANOS PEQUENOS & 6–10 ANOS EXPLORADORES)
 * ============================================================================ */
export const KIDS_FRUTOS_BOLHAS = [
  { id: 'amor', emoji: '❤️', label: 'Amor', cor: '#E11D48', frase: 'Deus é Amor! Ame a mamãe, o papai e os amiguinhos!' },
  { id: 'alegria', emoji: '😊', label: 'Alegria', cor: '#D97706', frase: 'A alegria do Senhor é a nossa força!' },
  { id: 'paz', emoji: '🕊️', label: 'Paz', cor: '#0D9488', frase: 'Jesus traz paz para o nosso coração!' },
  { id: 'bondade', emoji: '🌟', label: 'Bondade', cor: '#C88A2B', frase: 'Ser bondoso é ajudar e dividir com carinho!' },
  { id: 'fe', emoji: '✨', label: 'Fé', cor: '#9333EA', frase: 'Ter fé é confiar que Papai do Céu cuida de nós!' },
  { id: 'mansidao', emoji: '🐑', label: 'Carinho', cor: '#16A34A', frase: 'Jesus é o Bom Pastor que abraça cada ovelhinha!' },
];

export const KIDS_ARCA_ANIMAIS = [
  { id: 'leao', emoji: '🦁', nome: 'Leão', som: 'Roooar!' },
  { id: 'girafa', emoji: '🦒', nome: 'Girafa', som: 'Nhac nhac!' },
  { id: 'elefante', emoji: '🐘', nome: 'Elefante', som: 'Fuuuuum!' },
  { id: 'ovelha', emoji: '🐑', nome: 'Ovelhinha', som: 'Méééé!' },
  { id: 'pomba', emoji: '🕊️', nome: 'Pombinha', som: 'Pruuu!' },
  { id: 'zebra', emoji: '🦓', nome: 'Zebra', som: 'Pocotó!' },
  { id: 'tartaruga', emoji: '🐢', nome: 'Tartaruga', som: 'Splash!' },
  { id: 'baleia', emoji: '🐳', nome: 'Baleia', som: 'Chuuáá!' },
];

export interface KidsColoringScene {
  id: string;
  titulo: string;
  versiculo: string;
  partes: Array<{
    id: string;
    label: string;
    emoji: string;
    defaultColor: string;
    x: number;
    y: number;
    w: number;
    h: number;
    radius: number;
  }>;
}

export const KIDS_COLORING_SCENES: KidsColoringScene[] = [
  {
    id: 'arca-noe',
    titulo: 'A Arca de Noé & o Arco-Íris',
    versiculo: 'Gênesis 9:13 — O arco-íris é sinal da promessa de Deus!',
    partes: [
      { id: 'ceu', label: 'Céu', emoji: '☁️', defaultColor: '#F3EFEA', x: 0, y: 0, w: 100, h: 48, radius: 14 },
      { id: 'sol', label: 'Sol', emoji: '☀️', defaultColor: '#FDE68A', x: 74, y: 6, w: 20, h: 20, radius: 99 },
      { id: 'arco', label: 'Arco-Íris', emoji: '🌈', defaultColor: '#F5EFE2', x: 10, y: 12, w: 54, h: 22, radius: 99 },
      { id: 'mar', label: 'Mar', emoji: '🌊', defaultColor: '#E7E5E4', x: 0, y: 68, w: 100, h: 32, radius: 12 },
      { id: 'casco', label: 'Arca', emoji: '⛵', defaultColor: '#E6DFD6', x: 18, y: 48, w: 64, h: 26, radius: 18 },
      { id: 'cabine', label: 'Casinha', emoji: '🏠', defaultColor: '#FAF8F5', x: 34, y: 31, w: 32, h: 20, radius: 10 },
    ],
  },
  {
    id: 'estrela-belem',
    titulo: 'A Estrela de Belém & a Manjedoura',
    versiculo: 'Mateus 2:10 — Vendo a estrela, alegraram-se com grande júbilo!',
    partes: [
      { id: 'noite', label: 'Céu da Noite', emoji: '🌙', defaultColor: '#EDE9FE', x: 0, y: 0, w: 100, h: 65, radius: 14 },
      { id: 'estrela', label: 'Estrela', emoji: '⭐', defaultColor: '#FEF3C7', x: 38, y: 8, w: 24, h: 24, radius: 99 },
      { id: 'colina', label: 'Chão', emoji: '🌿', defaultColor: '#E7E5E4', x: 0, y: 65, w: 100, h: 35, radius: 12 },
      { id: 'teto', label: 'Telhado', emoji: '⛺', defaultColor: '#F3EDE6', x: 20, y: 38, w: 60, h: 16, radius: 12 },
      { id: 'estabulo', label: 'Manjedoura', emoji: '💛', defaultColor: '#FAF8F5', x: 26, y: 52, w: 48, h: 26, radius: 12 },
    ],
  },
];

export const KIDS_PALETTE = [
  { nome: 'Carmesim', hex: '#C81E32' },
  { nome: 'Ouro Sol', hex: '#F59E0B' },
  { nome: 'Verde Folha', hex: '#16A34A' },
  { nome: 'Turquesa Mar', hex: '#0EA5E9' },
  { nome: 'Rosa Flor', hex: '#EC4899' },
  { nome: 'Lilás', hex: '#8B5CF6' },
  { nome: 'Caramelo Arca', hex: '#92400E' },
  { nome: 'Noite Estrelada', hex: '#1E293B' },
];

export const KIDS_PUZZLE_STORIES = [
  {
    id: 'puz-arca',
    titulo: 'Arca de Noé',
    moral: 'Noé obedeceu a Deus com amor e cuidou de toda a sua família e dos bichinhos!',
    pecas4: ['🌈 Arco-íris', '☀️ Sol Brilhando', '⛵ Arca Firme', '🦁🦒 Bichinhos'],
    pecas9: [
      '☁️ Nuvem',
      '🌈 Promessa',
      '☀️ Sol',
      '🕊️ Pomba',
      '🏠 Casinha',
      '🦜 Aves',
      '🌊 Águas',
      '⛵ Arca',
      '🦁🐘 Pares',
    ],
  },
  {
    id: 'puz-davi',
    titulo: 'Davi, o Pastor Corajoso',
    moral: 'Mesmo pequeno, quem confia em Deus tem coragem gigante!',
    pecas4: ['👑 Coroa', '🎵 Harpa', '🐑 Ovelhinhas', '🪨 5 Pedrinhas'],
    pecas9: [
      '☀️ Manhã',
      '⛰️ Vale',
      '☁️ Céu',
      '🎵 Harpa',
      '👦 Davi',
      '🐑 Ovelha',
      '🌿 Campo',
      '🪨 Pedrinha',
      '🏆 Vitória',
    ],
  },
];

export interface SalinhaLicao {
  id: string;
  domingo: string;
  tema: string;
  versiculo: string;
  historiaPassos: string[];
  perguntasCriancas: string[];
  jogoRecomendado: 'bolhas' | 'arca' | 'colorir' | 'paes' | 'puzzle';
  jogoLabel: string;
}

export const SALINHA_LICOES_PROFESSORA: SalinhaLicao[] = [
  {
    id: 'lic-1',
    domingo: 'Lição 1 • Ministério Infantil IBPMCR',
    tema: 'Os Frutos do Espírito no Meu Coração',
    versiculo: '"O fruto do Espírito é amor, alegria, paz, paciência, bondade..." (Gálatas 5:22)',
    historiaPassos: [
      '1. Pergunte às crianças qual é a fruta favorita delas (morango, uva, banana) e mostre que uma árvore boa dá frutos gostosos.',
      '2. Explique que quando Jesus mora no nosso coração, nascem "frutinhos" invisíveis: abraçar quem está triste (Amor), sorrir (Alegria) e dividir o brinquedo (Bondade).',
      '3. Faça uma oração bem curtinha de mãos dadas agradecendo a Jesus pelos amigos da salinha.',
    ],
    perguntasCriancas: [
      'Como podemos mostrar AMOR hoje para a mamãe ou o papai?',
      'O que faz você ficar muito alegre na igreja?',
      'Você consegue dividir um brinquedo com seu amiguinho hoje?',
    ],
    jogoRecomendado: 'bolhas',
    jogoLabel: 'Abrir Jogo: Estoure os Frutos do Espírito',
  },
  {
    id: 'lic-2',
    domingo: 'Lição 2 • Ministério Infantil IBPMCR',
    tema: 'Noé Obedeceu e Deus Cuidou de Tudo',
    versiculo: '"Porei o meu arco nas nuvens, como sinal da aliança." (Gênesis 9:13)',
    historiaPassos: [
      '1. Conte que Deus pediu a Noé para construir um barco gigante chamado Arca, mesmo quando ainda não estava chovendo.',
      '2. Os bichinhos entraram de dois em dois (imite o som do leão, da ovelha e do elefante com a turma!).',
      '3. Quando a chuva passou, Deus pintou o arco-íris no céu para mostrar que sempre cumpre Suas promessas.',
    ],
    perguntasCriancas: [
      'Qual animal você mais gostaria de abraçar dentro da Arca?',
      'Obedecer logo na primeira vez deixa o coração de Deus feliz?',
      'O que o arco-íris no céu nos lembra?',
    ],
    jogoRecomendado: 'arca',
    jogoLabel: 'Abrir Jogo: Memória da Arca de Noé',
  },
  {
    id: 'lic-3',
    domingo: 'Lição 3 • Ministério Infantil IBPMCR',
    tema: 'O Menino que Dividiu Seu Lanche com Jesus',
    versiculo: '"Aqui está um menino que tem cinco pães e dois peixinhos." (João 6:9)',
    historiaPassos: [
      '1. Muita gente foi ouvir Jesus e sentiu fome, mas ninguém tinha comida suficiente.',
      '2. Um menino pequenininho entregou o seu lanche (5 pães e 2 peixinhos) nas mãos de Jesus.',
      '3. Jesus agradeceu a Deus e multiplicou o lanche até todo mundo ficar satisfeito e ainda sobrarem 12 cestos!',
    ],
    perguntasCriancas: [
      'O que você mais gosta de comer no lanche?',
      'Quando dividimos o que temos, Jesus fica feliz?',
      'Quantos pães e quantos peixes o menino entregou?',
    ],
    jogoRecomendado: 'paes',
    jogoLabel: 'Abrir Jogo: Cestinha dos Pães e Peixes',
  },
];
