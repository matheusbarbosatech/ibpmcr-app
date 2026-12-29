export interface BibleBook {
  id: number; // 1..66 (padrão bolls.life)
  nome: string;
  abrev: string;
  testamento: 'AT' | 'NT';
  capitulos: number;
}

export interface BibleVerse {
  verse: number;
  text: string;
}

export type BibleTranslation = 'ARA' | 'NTLH';

export const BIBLE_BOOKS: BibleBook[] = [
  // Antigo Testamento (1..39)
  { id: 1, nome: 'Gênesis', abrev: 'Gn', testamento: 'AT', capitulos: 50 },
  { id: 2, nome: 'Êxodo', abrev: 'Êx', testamento: 'AT', capitulos: 40 },
  { id: 3, nome: 'Levítico', abrev: 'Lv', testamento: 'AT', capitulos: 27 },
  { id: 4, nome: 'Números', abrev: 'Nm', testamento: 'AT', capitulos: 36 },
  { id: 5, nome: 'Deuteronômio', abrev: 'Dt', testamento: 'AT', capitulos: 34 },
  { id: 6, nome: 'Josué', abrev: 'Js', testamento: 'AT', capitulos: 24 },
  { id: 7, nome: 'Juízes', abrev: 'Jz', testamento: 'AT', capitulos: 21 },
  { id: 8, nome: 'Rute', abrev: 'Rt', testamento: 'AT', capitulos: 4 },
  { id: 9, nome: '1 Samuel', abrev: '1Sm', testamento: 'AT', capitulos: 31 },
  { id: 10, nome: '2 Samuel', abrev: '2Sm', testamento: 'AT', capitulos: 24 },
  { id: 11, nome: '1 Reis', abrev: '1Rs', testamento: 'AT', capitulos: 22 },
  { id: 12, nome: '2 Reis', abrev: '2Rs', testamento: 'AT', capitulos: 25 },
  { id: 13, nome: '1 Crônicas', abrev: '1Cr', testamento: 'AT', capitulos: 29 },
  { id: 14, nome: '2 Crônicas', abrev: '2Cr', testamento: 'AT', capitulos: 36 },
  { id: 15, nome: 'Esdras', abrev: 'Ed', testamento: 'AT', capitulos: 10 },
  { id: 16, nome: 'Neemias', abrev: 'Ne', testamento: 'AT', capitulos: 13 },
  { id: 17, nome: 'Ester', abrev: 'Et', testamento: 'AT', capitulos: 10 },
  { id: 18, nome: 'Jó', abrev: 'Jó', testamento: 'AT', capitulos: 42 },
  { id: 19, nome: 'Salmos', abrev: 'Sl', testamento: 'AT', capitulos: 150 },
  { id: 20, nome: 'Provérbios', abrev: 'Pv', testamento: 'AT', capitulos: 31 },
  { id: 21, nome: 'Eclesiastes', abrev: 'Ec', testamento: 'AT', capitulos: 12 },
  { id: 22, nome: 'Cantares', abrev: 'Ct', testamento: 'AT', capitulos: 8 },
  { id: 23, nome: 'Isaías', abrev: 'Is', testamento: 'AT', capitulos: 66 },
  { id: 24, nome: 'Jeremias', abrev: 'Jr', testamento: 'AT', capitulos: 52 },
  { id: 25, nome: 'Lamentações', abrev: 'Lm', testamento: 'AT', capitulos: 5 },
  { id: 26, nome: 'Ezequiel', abrev: 'Ez', testamento: 'AT', capitulos: 48 },
  { id: 27, nome: 'Daniel', abrev: 'Dn', testamento: 'AT', capitulos: 12 },
  { id: 28, nome: 'Oseias', abrev: 'Os', testamento: 'AT', capitulos: 14 },
  { id: 29, nome: 'Joel', abrev: 'Jl', testamento: 'AT', capitulos: 3 },
  { id: 30, nome: 'Amós', abrev: 'Am', testamento: 'AT', capitulos: 9 },
  { id: 31, nome: 'Obadias', abrev: 'Ob', testamento: 'AT', capitulos: 1 },
  { id: 32, nome: 'Jonas', abrev: 'Jn', testamento: 'AT', capitulos: 4 },
  { id: 33, nome: 'Miqueias', abrev: 'Mq', testamento: 'AT', capitulos: 7 },
  { id: 34, nome: 'Naum', abrev: 'Na', testamento: 'AT', capitulos: 3 },
  { id: 35, nome: 'Habacuque', abrev: 'Hc', testamento: 'AT', capitulos: 3 },
  { id: 36, nome: 'Sofonias', abrev: 'Sf', testamento: 'AT', capitulos: 3 },
  { id: 37, nome: 'Ageu', abrev: 'Ag', testamento: 'AT', capitulos: 2 },
  { id: 38, nome: 'Zacarias', abrev: 'Zc', testamento: 'AT', capitulos: 14 },
  { id: 39, nome: 'Malaquias', abrev: 'Ml', testamento: 'AT', capitulos: 4 },
  // Novo Testamento (40..66)
  { id: 40, nome: 'Mateus', abrev: 'Mt', testamento: 'NT', capitulos: 28 },
  { id: 41, nome: 'Marcos', abrev: 'Mc', testamento: 'NT', capitulos: 16 },
  { id: 42, nome: 'Lucas', abrev: 'Lc', testamento: 'NT', capitulos: 24 },
  { id: 43, nome: 'João', abrev: 'Jo', testamento: 'NT', capitulos: 21 },
  { id: 44, nome: 'Atos', abrev: 'At', testamento: 'NT', capitulos: 28 },
  { id: 45, nome: 'Romanos', abrev: 'Rm', testamento: 'NT', capitulos: 16 },
  { id: 46, nome: '1 Coríntios', abrev: '1Co', testamento: 'NT', capitulos: 16 },
  { id: 47, nome: '2 Coríntios', abrev: '2Co', testamento: 'NT', capitulos: 13 },
  { id: 48, nome: 'Gálatas', abrev: 'Gl', testamento: 'NT', capitulos: 6 },
  { id: 49, nome: 'Efésios', abrev: 'Ef', testamento: 'NT', capitulos: 6 },
  { id: 50, nome: 'Filipenses', abrev: 'Fp', testamento: 'NT', capitulos: 4 },
  { id: 51, nome: 'Colossenses', abrev: 'Cl', testamento: 'NT', capitulos: 4 },
  { id: 52, nome: '1 Tessalonicenses', abrev: '1Ts', testamento: 'NT', capitulos: 5 },
  { id: 53, nome: '2 Tessalonicenses', abrev: '2Ts', testamento: 'NT', capitulos: 3 },
  { id: 54, nome: '1 Timóteo', abrev: '1Tm', testamento: 'NT', capitulos: 6 },
  { id: 55, nome: '2 Timóteo', abrev: '2Tm', testamento: 'NT', capitulos: 4 },
  { id: 56, nome: 'Tito', abrev: 'Tt', testamento: 'NT', capitulos: 3 },
  { id: 57, nome: 'Filemom', abrev: 'Fm', testamento: 'NT', capitulos: 1 },
  { id: 58, nome: 'Hebreus', abrev: 'Hb', testamento: 'NT', capitulos: 13 },
  { id: 59, nome: 'Tiago', abrev: 'Tg', testamento: 'NT', capitulos: 5 },
  { id: 60, nome: '1 Pedro', abrev: '1Pe', testamento: 'NT', capitulos: 5 },
  { id: 61, nome: '2 Pedro', abrev: '2Pe', testamento: 'NT', capitulos: 3 },
  { id: 62, nome: '1 João', abrev: '1Jo', testamento: 'NT', capitulos: 5 },
  { id: 63, nome: '2 João', abrev: '2Jo', testamento: 'NT', capitulos: 1 },
  { id: 64, nome: '3 João', abrev: '3Jo', testamento: 'NT', capitulos: 1 },
  { id: 65, nome: 'Judas', abrev: 'Jd', testamento: 'NT', capitulos: 1 },
  { id: 66, nome: 'Apocalipse', abrev: 'Ap', testamento: 'NT', capitulos: 22 },
];

export const QUICK_PASSAGES: Array<{ label: string; bookId: number; chapter: number }> = [
  { label: 'Salmos 23', bookId: 19, chapter: 23 },
  { label: 'Salmos 91', bookId: 19, chapter: 91 },
  { label: 'Lucas 24', bookId: 42, chapter: 24 },
  { label: 'João 3', bookId: 43, chapter: 3 },
  { label: 'Romanos 8', bookId: 45, chapter: 8 },
  { label: '1 Coríntios 13', bookId: 46, chapter: 13 },
  { label: 'Filipenses 4', bookId: 50, chapter: 4 },
  { label: 'Isaías 41', bookId: 23, chapter: 41 },
];

// Fallback 100% OFFLINE para as passagens essenciais caso o celular fique sem sinal no templo
export const OFFLINE_CHAPTERS: Record<string, BibleVerse[]> = {
  '19-23': [
    { verse: 1, text: 'O Senhor é o meu pastor; nada me faltará.' },
    { verse: 2, text: 'Ele me faz repousar em pastos verdejantes. Leva-me para junto das águas de descanso;' },
    { verse: 3, text: 'refrigera-me a alma. Guia-me pelas veredas da justiça por amor do seu nome.' },
    { verse: 4, text: 'Ainda que eu ande pelo vale da sombra da morte, não temerei mal nenhum, porque tu estás comigo; o teu bordão e o teu cajado me consolam.' },
    { verse: 5, text: 'Preparas-me uma mesa na presença dos meus adversários, unges-me a cabeça com óleo; o meu cálice transborda.' },
    { verse: 6, text: 'Bondade e misericórdia certamente me seguirão todos os dias da minha vida; e habitarei na Casa do Senhor para todo o sempre.' },
  ],
  '19-91': [
    { verse: 1, text: 'O que habita no esconderijo do Altíssimo e descansa à sombra do Onipotente' },
    { verse: 2, text: 'diz ao Senhor: Meu refúgio e meu baluarte, Deus meu, em quem confio.' },
    { verse: 3, text: 'Pois ele te livrará do laço do passarinheiro e da peste perniciosa.' },
    { verse: 4, text: 'Cobrir-te-á com as suas penas, e, sob suas asas, estarás seguro; a sua verdade é pavês e escudo.' },
    { verse: 5, text: 'Não te assustarás do terror noturno, nem da seta que voa de dia,' },
    { verse: 6, text: 'nem da peste que se propaga nas trevas, nem da mortandade que assola ao meio-dia.' },
    { verse: 7, text: 'Caiam mil ao teu lado, e dez mil, à tua direita; tu não serás atingido.' },
    { verse: 11, text: 'Porque aos seus anjos dará ordens a teu respeito, para que te guardem em todos os teus caminhos.' },
  ],
  '42-24': [
    { verse: 28, text: 'Ao aproximarem-se da aldeia para onde iam, fez ele menção de passar adiante.' },
    { verse: 29, text: 'Mas eles o constrangeram, dizendo: Fica conosco, porque é tarde, e o dia já declina. E entrou para ficar com eles.' },
    { verse: 30, text: 'E aconteceu que, quando estavam à mesa, tomando ele o pão, abençoou-o e, tendo-o partido, lhes deu;' },
    { verse: 31, text: 'então, se lhes abriram os olhos, e o reconheceram; mas ele desapareceu da presença deles.' },
    { verse: 32, text: 'E disseram um ao outro: Porventura, não nos ardia o coração, quando ele, pelo caminho, nos falava, quando nos expunha as Escrituras?' },
  ],
  '43-3': [
    { verse: 16, text: 'Porque Deus amou ao mundo de tal maneira que deu o seu Filho unigênito, para que todo o que nele crê não pereça, mas tenha a vida eterna.' },
    { verse: 17, text: 'Porquanto Deus enviou o seu Filho ao mundo, não para que julgasse o mundo, mas para que o mundo fosse salvo por ele.' },
  ],
  '45-8': [
    { verse: 1, text: 'Agora, pois, já nenhuma condenação há para os que estão em Cristo Jesus.' },
    { verse: 28, text: 'Sabemos que todas as coisas cooperam para o bem daqueles que amam a Deus, daqueles que são chamados segundo o seu propósito.' },
    { verse: 31, text: 'Que diremos, pois, à vista destas coisas? Se Deus é por nós, quem será contra nós?' },
    { verse: 37, text: 'Em todas estas coisas, porém, somos mais que vencedores, por meio daquele que nos amou.' },
  ],
  '50-4': [
    { verse: 6, text: 'Não andeis ansiosos de coisa alguma; em tudo, porém, sejam conhecidas, diante de Deus, as vossas petições, pela oração e pela súplica, com ações de graças.' },
    { verse: 7, text: 'E a paz de Deus, que excede todo o entendimento, guardará o vosso coração e a vossa mente em Cristo Jesus.' },
    { verse: 13, text: 'Tudo posso naquele que me fortalece.' },
  ],
};

function sanitizeHtmlVerse(raw: string): string {
  return raw
    .replace(/<S>.*?<\/S>/gi, '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function fetchBibleChapter(
  bookId: number,
  chapter: number,
  translation: BibleTranslation = 'ARA'
): Promise<{ verses: BibleVerse[]; offline: boolean }> {
  const key = `${bookId}-${chapter}`;
  try {
    const res = await fetch(`https://bolls.life/get-text/${translation}/${bookId}/${chapter}/`, {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return {
          verses: data.map((v: any) => ({
            verse: Number(v.verse),
            text: sanitizeHtmlVerse(String(v.text || '')),
          })),
          offline: false,
        };
      }
    }
  } catch {
    // cai no fallback abaixo
  }

  // Tenta tradução alternativa caso a selecionada falhe
  const alt: BibleTranslation = translation === 'ARA' ? 'NTLH' : 'ARA';
  try {
    const resAlt = await fetch(`https://bolls.life/get-text/${alt}/${bookId}/${chapter}/`);
    if (resAlt.ok) {
      const dataAlt = await resAlt.json();
      if (Array.isArray(dataAlt) && dataAlt.length > 0) {
        return {
          verses: dataAlt.map((v: any) => ({
            verse: Number(v.verse),
            text: sanitizeHtmlVerse(String(v.text || '')),
          })),
          offline: false,
        };
      }
    }
  } catch {
    // cai no cache offline
  }

  if (OFFLINE_CHAPTERS[key]) {
    return { verses: OFFLINE_CHAPTERS[key], offline: true };
  }

  throw new Error('Não foi possível carregar este capítulo agora. Verifique sua internet ou tente Salmos 23 / Lucas 24 (disponíveis offline).');
}
