import type { PerfilMembro } from './AuthContext';

export type AdminScope =
  | 'superadmin'
  | 'pastor'
  | 'secretaria'
  | 'cantina_bazar'
  | 'salinha_kids'
  | 'louvor_midia'
  | 'rcas'
  | 'membro';

export type AdminTab =
  | 'overview'
  | 'culto'
  | 'push'
  | 'louvores'
  | 'oracao'
  | 'pessoas'
  | 'avisos'
  | 'cantina'
  | 'loja'
  | 'kids'
  | 'celulas'
  | 'escalas'
  | 'equipe';

export interface ScopeProfile {
  id: AdminScope;
  label: string;
  shortLabel: string;
  emoji: string;
  badgeTone: 'gold' | 'red' | 'blue' | 'green';
  roleSummary: string;
  lgpdNote: string;
  allowedTabs: AdminTab[];
  canToggleLive: boolean;
  canSendPush: boolean;
  canToggleCantina: boolean;
  canViewConfidentialPrayer: boolean;
  canManageTeam: boolean;
  canManageStore: boolean;
  canManageKids: boolean;
  canManageVisitors: boolean;
  canManageBirthdays: boolean;
  canManageAvisos: boolean;
  defaultMinisterioEscala: string;
}

export const SCOPE_PROFILES: Record<AdminScope, ScopeProfile> = {
  superadmin: {
    id: 'superadmin',
    label: 'SuperAdmin & Arquitetura',
    shortLabel: 'SuperAdmin',
    emoji: '👑',
    badgeTone: 'gold',
    roleSummary: 'Acesso total a todos os módulos, equipe, segurança, Push e simulador de visões por ministério.',
    lgpdNote: 'Nível máximo de governança técnica e suporte pastoral.',
    allowedTabs: [
      'overview',
      'culto',
      'push',
      'louvores',
      'oracao',
      'pessoas',
      'avisos',
      'cantina',
      'loja',
      'kids',
      'celulas',
      'escalas',
      'equipe',
    ],
    canToggleLive: true,
    canSendPush: true,
    canToggleCantina: true,
    canViewConfidentialPrayer: true,
    canManageTeam: true,
    canManageStore: true,
    canManageKids: true,
    canManageVisitors: true,
    canManageBirthdays: true,
    canManageAvisos: true,
    defaultMinisterioEscala: 'Mídia & Transmissão',
  },
  pastor: {
    id: 'pastor',
    label: 'Pastorado (Acesso Total)',
    shortLabel: 'Pastor',
    emoji: '✝️',
    badgeTone: 'red',
    roleSummary: 'Visão pastoral completa: sigilo de orações, gabinete, Push no celular, cultos, avisos e equipe.',
    lgpdNote: 'Acesso autorizado a pedidos sigilosos, gabinete pastoral e permissões da liderança.',
    allowedTabs: [
      'overview',
      'culto',
      'push',
      'louvores',
      'oracao',
      'pessoas',
      'avisos',
      'cantina',
      'loja',
      'kids',
      'celulas',
      'escalas',
      'equipe',
    ],
    canToggleLive: true,
    canSendPush: true,
    canToggleCantina: true,
    canViewConfidentialPrayer: true,
    canManageTeam: true,
    canManageStore: true,
    canManageKids: true,
    canManageVisitors: true,
    canManageBirthdays: true,
    canManageAvisos: true,
    defaultMinisterioEscala: 'Pastorado',
  },
  secretaria: {
    id: 'secretaria',
    label: 'Secretaria da Igreja',
    shortLabel: 'Secretaria',
    emoji: '📋',
    badgeTone: 'blue',
    roleSummary: 'Centraliza avisos, Push, agenda, aniversariantes do altar, visitantes, EBD/Lojinha e escalas.',
    lgpdNote: 'Blindagem LGPD ativa: pedidos de oração sigilosos e gabinete ficam ocultos (exclusivos do Pastor).',
    allowedTabs: ['overview', 'push', 'avisos', 'pessoas', 'loja', 'escalas'],
    canToggleLive: false,
    canSendPush: true,
    canToggleCantina: false,
    canViewConfidentialPrayer: false,
    canManageTeam: false,
    canManageStore: true,
    canManageKids: false,
    canManageVisitors: true,
    canManageBirthdays: true,
    canManageAvisos: true,
    defaultMinisterioEscala: 'Recepção & Secretaria',
  },
  cantina_bazar: {
    id: 'cantina_bazar',
    label: 'Líder Cantina & Bazar',
    shortLabel: 'Cantina/Bazar',
    emoji: '🍽️',
    badgeTone: 'green',
    roleSummary: 'Opera cardápio da Cantina, 1-toque Esgotado, fila de senhas, fechamento PDF/WhatsApp e Lojinha/Bazar.',
    lgpdNote: 'Workspace focado (zero distração): sem acesso a dados pessoais de membros ou sigilo pastoral.',
    allowedTabs: ['overview', 'cantina', 'loja'],
    canToggleLive: false,
    canSendPush: false,
    canToggleCantina: true,
    canViewConfidentialPrayer: false,
    canManageTeam: false,
    canManageStore: true,
    canManageKids: false,
    canManageVisitors: false,
    canManageBirthdays: false,
    canManageAvisos: false,
    defaultMinisterioEscala: 'Cantina',
  },
  salinha_kids: {
    id: 'salinha_kids',
    label: 'Líder Salinha Kids',
    shortLabel: 'Salinha Kids',
    emoji: '🧸',
    badgeTone: 'gold',
    roleSummary: 'Recepção Check-in Seguro (código + alertas de alergia), Modo Professora, avisos e escalas Kids.',
    lgpdNote: 'Padrão Planning Center Check-Ins: dados de crianças restritos à equipe infantil e pastorado.',
    allowedTabs: ['overview', 'kids', 'avisos', 'escalas'],
    canToggleLive: false,
    canSendPush: false,
    canToggleCantina: false,
    canViewConfidentialPrayer: false,
    canManageTeam: false,
    canManageStore: false,
    canManageKids: true,
    canManageVisitors: false,
    canManageBirthdays: false,
    canManageAvisos: true,
    defaultMinisterioEscala: 'Salinha Kids',
  },
  louvor_midia: {
    id: 'louvor_midia',
    label: 'Líder Louvor & Mídia',
    shortLabel: 'Louvor/Mídia',
    emoji: '🎵',
    badgeTone: 'blue',
    roleSummary: 'Liga/desliga selo AO VIVO, dispara Push do culto, gerencia letras de louvores e escalas.',
    lgpdNote: 'Foco operacional de culto e transmissão — sem acesso a dados sigilosos ou financeiros.',
    allowedTabs: ['overview', 'culto', 'push', 'louvores', 'escalas', 'avisos'],
    canToggleLive: true,
    canSendPush: true,
    canToggleCantina: false,
    canViewConfidentialPrayer: false,
    canManageTeam: false,
    canManageStore: false,
    canManageKids: false,
    canManageVisitors: false,
    canManageBirthdays: false,
    canManageAvisos: true,
    defaultMinisterioEscala: 'Louvor & Mídia',
  },
  rcas: {
    id: 'rcas',
    label: 'Líder de RCAs (Células)',
    shortLabel: 'RCAs',
    emoji: '❤️',
    badgeTone: 'red',
    roleSummary: 'Gerencia RCAs nos bairros, acolhe novos visitantes em até 48h para integração e organiza escalas.',
    lgpdNote: 'Acesso focado em acolhimento de visitantes e pastoreio de pequenos grupos (RCAs).',
    allowedTabs: ['overview', 'celulas', 'pessoas', 'escalas'],
    canToggleLive: false,
    canSendPush: false,
    canToggleCantina: false,
    canViewConfidentialPrayer: false,
    canManageTeam: false,
    canManageStore: false,
    canManageKids: false,
    canManageVisitors: true,
    canManageBirthdays: false,
    canManageAvisos: false,
    defaultMinisterioEscala: 'RCAs & Acolhimento',
  },
  membro: {
    id: 'membro',
    label: 'Membro da Congregação',
    shortLabel: 'Membro',
    emoji: '👤',
    badgeTone: 'blue',
    roleSummary: 'Acesso apenas ao app do membro (sem acesso ao painel administrativo).',
    lgpdNote: 'Acesso administrativo bloqueado por política de menor privilégio.',
    allowedTabs: [],
    canToggleLive: false,
    canSendPush: false,
    canToggleCantina: false,
    canViewConfidentialPrayer: false,
    canManageTeam: false,
    canManageStore: false,
    canManageKids: false,
    canManageVisitors: false,
    canManageBirthdays: false,
    canManageAvisos: false,
    defaultMinisterioEscala: 'Congregação',
  },
};

export const SIMULATOR_SCOPES: AdminScope[] = [
  'superadmin',
  'pastor',
  'secretaria',
  'cantina_bazar',
  'salinha_kids',
  'louvor_midia',
  'rcas',
  'membro',
];

export const MINISTRY_PRESETS: Array<{ label: string; role: 'admin' | 'lider' | 'membro'; ministerio: string }> = [
  { label: '👑 SuperAdmin', role: 'admin', ministerio: 'SuperAdmin' },
  { label: '✝️ Pastorado (Total)', role: 'admin', ministerio: 'Pastorado' },
  { label: '📋 Secretaria', role: 'lider', ministerio: 'Secretaria' },
  { label: '🍽️ Cantina & Bazar', role: 'lider', ministerio: 'Cantina & Bazar' },
  { label: '🧸 Salinha Kids', role: 'lider', ministerio: 'Salinha Kids' },
  { label: '🎵 Louvor & Mídia', role: 'lider', ministerio: 'Louvor & Mídia' },
  { label: '❤️ RCAs (Células)', role: 'lider', ministerio: 'RCAs' },
  { label: '👤 Membro Comum', role: 'membro', ministerio: 'Congregação' },
];

export function isSuperAdminAccount(perfil: PerfilMembro | null, email?: string | null): boolean {
  const normEmail = (email || '').trim().toLowerCase();
  const normMin = (perfil?.ministerio || '').trim().toLowerCase();
  return (
    normEmail === 'matheus@ibpmcr.org.br' ||
    (perfil?.role === 'admin' && normMin.includes('superadmin'))
  );
}

export function resolveAdminScope(perfil: PerfilMembro | null, email?: string | null): AdminScope {
  if (!perfil) return 'membro';
  if (isSuperAdminAccount(perfil, email)) return 'superadmin';

  const min = (perfil.ministerio || '').toLowerCase();

  if (perfil.role === 'admin') {
    if (min.includes('secretaria')) return 'secretaria';
    return 'pastor';
  }

  if (perfil.role === 'lider') {
    if (min.includes('secretaria')) return 'secretaria';
    if (min.includes('cantina') || min.includes('bazar') || min.includes('loja')) return 'cantina_bazar';
    if (min.includes('kids') || min.includes('infantil') || min.includes('salinha')) return 'salinha_kids';
    if (min.includes('louvor') || min.includes('mídia') || min.includes('midia') || min.includes('som')) {
      return 'louvor_midia';
    }
    if (min.includes('rca') || min.includes('célula') || min.includes('celula') || min.includes('acolhimento')) {
      return 'rcas';
    }
    return 'rcas';
  }

  return 'membro';
}
