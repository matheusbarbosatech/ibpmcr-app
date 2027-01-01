// Campanha Oficial Programada — 8 Dias de Novos Começos (03 a 10/01/2027)
// Exibe contagem regressiva antes do dia 03/01, ativa automaticamente de 03/01 a 10/01
// mostrando o dia atual (1 a 8) e o horário exato do dia, e se encerra automaticamente
// após 10/01/2027 às 23:59:59 (Horário de Brasília -03:00).

export const CAMPANHA_8_DIAS = {
  id: 'campanha-8-dias-novos-comecos-2027',
  titulo: '8 Dias de Novos Começos',
  subtitulo:
    '8 dias seguidos de clamor, jejum e ministrações consagrando 2027 ao Senhor — com Pr. Marcos Portelo, Jean Caleu e convidados. Encerramento com Santa Ceia no dia 10!',
  periodoTexto: '03 a 10 de Janeiro de 2027',
  showFromIso: '2027-01-01T00:00:00-03:00',
  startIso: '2027-01-03T00:00:00-03:00',
  endIso: '2027-01-10T23:59:59-03:00',
  horarios: [
    {
      dias: 'Domingos (03/01 e 10/01)',
      hora: '18h00',
      detalhe: 'Abertura dia 03 • Encerramento com Santa Ceia dia 10',
      weekdays: [0],
    },
    {
      dias: 'Segunda a Sexta (04 a 08/01)',
      hora: '19h30',
      detalhe: 'Noites de clamor, jejum e Palavra',
      weekdays: [1, 2, 3, 4, 5],
    },
    {
      dias: 'Sábado (09/01)',
      hora: '19h00',
      detalhe: 'Penúltima noite da campanha',
      weekdays: [6],
    },
  ],
  whatsappConvite:
    '🔥 *8 Dias de Novos Começos — IBPM Carvalho Ramos*\n\n' +
    'De *03 a 10 de janeiro de 2027*: 8 dias seguidos de clamor, jejum e ministrações!\n\n' +
    '⏰ *Horários:*\n' +
    '• Domingos (03/01 e 10/01): *18h* (dia 10: Encerramento com Santa Ceia)\n' +
    '• Segunda a Sexta (04 a 08/01): *19h30*\n' +
    '• Sábado (09/01): *19h*\n\n' +
    '📍 Rua Punta Del Este, 18 — Campo Grande, RJ\n' +
    'Venha com sua família viver o algo novo de Deus em 2027!\n' +
    'https://ibpm-carvalho-ramos.vercel.app',
} as const;

export interface EstadoCampanha8Dias {
  visivel: boolean;
  fase: 'antes' | 'ativa' | 'encerrada';
  badgePrincipal: string;
  badgeSecundario: string;
  diaAtual: number | null; // 1..8 quando ativa
  weekdayHoje: number; // 0..6 (fuso de Brasília)
}

export function getEstadoCampanha8Dias(nowDate: Date = new Date()): EstadoCampanha8Dias {
  const nowMs = nowDate.getTime();
  const showFromMs = new Date(CAMPANHA_8_DIAS.showFromIso).getTime();
  const startMs = new Date(CAMPANHA_8_DIAS.startIso).getTime();
  const endMs = new Date(CAMPANHA_8_DIAS.endIso).getTime();

  // Converte para calendário de Brasília (UTC-3)
  const brt = new Date(nowMs - 3 * 60 * 60 * 1000);
  const brtDay = brt.getUTCDate();
  const brtMonth = brt.getUTCMonth() + 1;
  const brtYear = brt.getUTCFullYear();
  const weekdayHoje = brt.getUTCDay();

  if (nowMs < showFromMs || nowMs > endMs) {
    return {
      visivel: false,
      fase: 'encerrada',
      badgePrincipal: '',
      badgeSecundario: '',
      diaAtual: null,
      weekdayHoje,
    };
  }

  if (nowMs < startMs) {
    const diffDays = Math.max(1, Math.ceil((startMs - nowMs) / (24 * 60 * 60 * 1000)));
    return {
      visivel: true,
      fase: 'antes',
      badgePrincipal:
        diffDays === 1
          ? 'COMEÇA AMANHÃ (03/01) • 03 A 10 DE JANEIRO'
          : `FALTAM ${diffDays} DIAS • 03 A 10 DE JANEIRO`,
      badgeSecundario: 'ABERTURA DOMINGO 03/01 ÀS 18H',
      diaAtual: null,
      weekdayHoje,
    };
  }

  const diaAtual =
    brtYear === 2027 && brtMonth === 1 && brtDay >= 3 && brtDay <= 10 ? brtDay - 2 : 1;
  const horarioHoje = weekdayHoje === 0 ? '18h' : weekdayHoje === 6 ? '19h' : '19h30';

  return {
    visivel: true,
    fase: 'ativa',
    badgePrincipal:
      diaAtual === 8
        ? 'ÚLTIMO DIA (8 DE 8) • SANTA CEIA DO SENHOR'
        : `CAMPANHA ATIVA • DIA ${diaAtual} DE 8`,
    badgeSecundario:
      diaAtual === 8 ? 'HOJE ÀS 18H • ENCERRAMENTO' : `CULTO HOJE ÀS ${horarioHoje.toUpperCase()}`,
    diaAtual,
    weekdayHoje,
  };
}
