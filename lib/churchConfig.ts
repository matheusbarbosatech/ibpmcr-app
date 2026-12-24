/**
 * Dados Oficiais da Igreja Batista Pentecostal Mundial em Carvalho Ramos (IBPM CR)
 * + Gerador de PIX Copia-e-Cola padrão Banco Central (EMV / BR Code com CRC16-CCITT)
 */

export const CHURCH_INFO = {
  nomeCurto: 'IBPM Carvalho Ramos',
  nomeCompleto: 'Igreja Batista Pentecostal Mundial em Carvalho Ramos',
  lema: 'Uma igreja de coração ardente!',
  cnpj: '30.039.267/0002-34',
  endereco: 'Rua Punta Del Este, 18 — Campo Grande (Carvalho Ramos)',
  cidadeUf: 'Rio de Janeiro — RJ • CEP 23078-415',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Rua+Punta+Del+Este+18+Campo+Grande+Rio+de+Janeiro+RJ',
  youtubeUrl: 'https://www.youtube.com/@ibpmcr',
  youtubeHandle: '@ibpmcr',
  instagramUrl: 'https://www.instagram.com/ibpmcr',
  instagramHandle: '@ibpmcr',
  tiktokUrl: 'https://www.tiktok.com/@ibpmcr_',
  facebookUrl: 'https://www.facebook.com/share/6PpsGN2sFhuoUgYa/',
  linktreeUrl: 'https://linktr.ee/ibpmcr',
  whatsappSecretaria: '5521964314263',
  pix: {
    chaveExibicao: '21 96431-4263',
    chaveEmv: '+5521964314263', // Chave Telefone no padrão E.164 exigido pelo BACEN
    tipoChave: 'Telefone / Celular',
    banco: 'Banco Bradesco',
    titular: 'IBPM CARVALHO RAMOS',
    cidade: 'RIO DE JANEIRO',
    versiculoTexto:
      '"Cada um dê conforme determinou em seu coração, não com pesar ou por obrigação, pois Deus ama quem dá com alegria."',
    versiculoRef: '2 Coríntios 9:7',
  },
  horariosFixos: [
    { dia: 'Domingo', horario: '18:00', titulo: 'Domingo de Celebração' },
    { dia: 'Quarta-feira', horario: '19:30', titulo: 'Quarta Profética — Culto de Poder e Milagres' },
  ],
} as const;

export const FACE_A_FACE_EVENT = {
  titulo: 'FACE A FACE',
  subtitulo: 'Um Encontro de Coração Ardente!',
  valorTexto: 'R$ 220,00',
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
    'Valor da inscrição: R$ 220,00.',
    'A inscrição será confirmada somente após o pagamento da 1ª parcela.',
    'Formas de pagamento: Dinheiro, Pix e Cartão (sujeito a juros da máquina).',
    'Em caso de desistência, não haverá devolução dos valores já pagos.',
  ],
  // Paleta oficial do microsite Face a Face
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

/**
 * Formata um campo TLV (Tag-Length-Value) do padrão EMV QR Code do PIX
 */
function tlv(id: string, value: string): string {
  const len = String(value.length).padStart(2, '0');
  return `${id}${len}${value}`;
}

/**
 * Calcula checksum CRC16-CCITT (polinômio 0x1021, inicial 0xFFFF) exigido pelo BACEN
 */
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

/**
 * Gera string PIX Copia-e-Cola válida para qualquer chave (Telefone ou CNPJ)
 */
export function gerarPixCopiaECola(
  valorOpcional?: number,
  descricao = 'DIZIMO OFERTA',
  chaveOverride?: string
): string {
  const chave = chaveOverride || CHURCH_INFO.pix.chaveEmv;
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
    tlv('62', tlv('05', 'IBPMCR')) +
    '6304';

  return payloadSemCrc + crc16Ccitt(payloadSemCrc);
}

/**
 * URL de QR Code gerado dinamicamente (funciona na Web, Android e iOS sem depender de lib nativa pesada)
 */
export function getPixQrCodeUrl(payload: string): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data=${encodeURIComponent(payload)}`;
}

/**
 * Monta link do WhatsApp com mensagem pré-preenchida
 */
export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const clean = phoneDigits.replace(/\D/g, '');
  const full = clean.startsWith('55') ? clean : `55${clean}`;
  return `https://wa.me/${full}?text=${encodeURIComponent(message)}`;
}
