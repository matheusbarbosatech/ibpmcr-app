import { Platform } from 'react-native';

/**
 * Design System v4 — Identidade Visual 100% Autêntica da IBPM Carvalho Ramos
 * Baseado diretamente nos canais oficiais da igreja (youtube.com/@ibpmcr e linktr.ee/ibpmcr):
 * - ZERO azul misturado com vermelho.
 * - Base minimalista em Branco Puro (#FFFFFF) e Alabastro Quente (#FAF8F5) — igual ao banner oficial.
 * - Superfícies escuras em Carvão/Obsidiana Quente (#14110F / #1E1A17) — igual à Quarta Profética e Santa Ceia.
 * - Carmesim IBPM (#A91D1D) — a cor real do coração ardente no brasão e banner oficial.
 * - Âmbar/Ouro da Chama (#C88A2B) — a chama sobre a Palavra ("Uma igreja de coração ardente").
 */

export const colors = {
  // Superfícies Escuras Quentes (Carvão / Obsidiana — ZERO azul)
  navyDark: '#14110F',       // Carvão quente profundo (Header, Hero, Footer)
  navy: '#211C19',           // Carvão médio para botões secundários e cards escuros
  navyLight: '#2E2723',      // Carvão elevado para bordas sutis em fundo escuro
  cyanGlow: '#C88A2B',       // Âmbar/Ouro da Chama
  cyanSoft: '#F3EDE6',       // Linho quente
  cyanText: '#211C19',       // Texto sóbrio escuro

  // Coração Ardente (Carmesim oficial IBPM)
  heartRed: '#A91D1D',       // Carmesim nobre (contraste 6.9:1 com branco)
  heartRedDark: '#821515',   // Carmesim profundo
  heartRedSoft: '#F7EAEA',   // Vermelho-terra ultra suave

  // Chama do Espírito (Âmbar / Ouro Envelhecido)
  flameGold: '#C88A2B',      // Dourado quente sobre fundo escuro
  flameSoft: '#F5EFE2',      // Linho dourado suave
  flameText: '#7A4E10',      // Âmbar escuro acessível sobre claro

  // Superfícies Claras (Banner branco + Alabastro quente)
  bg: '#FAF8F5',
  surface: '#FFFFFF',
  surfaceAlt: '#F2ECE4',
  border: '#E6DFD6',
  borderStrong: '#D0C6B9',

  // Tipografia (Carvão quente — WCAG AAA)
  textPrimary: '#181412',
  textSecondary: '#544D47',
  textMuted: '#786F68',
  textInverse: '#FAF8F5',
  textInverseSoft: '#CBC3BA',

  // Semânticas sóbrias
  success: '#166534',
  successSoft: '#ECFDF5',
  danger: '#991B1B',
  dangerSoft: '#FEF2F2',
  whatsapp: '#15803D',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 14,
  full: 999,
} as const;

export const fonts = {
  serif: Platform.select({
    web: '"Cormorant Garamond", Georgia, serif',
    ios: 'Georgia',
    android: 'serif',
    default: 'serif',
  }),
  sans: Platform.select({
    web: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
    default: undefined,
  }),
};

export const typography = {
  display: {
    fontFamily: fonts.serif,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '600' as const,
    letterSpacing: -0.3,
  },
  h1: {
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '600' as const,
    letterSpacing: -0.2,
  },
  h2: {
    fontFamily: fonts.sans,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600' as const,
    letterSpacing: -0.2,
  },
  h3: {
    fontFamily: fonts.sans,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600' as const,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 24,
    fontWeight: '400' as const,
  },
  bodyBold: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '600' as const,
  },
  caption: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '400' as const,
  },
  micro: {
    fontFamily: fonts.sans,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600' as const,
    letterSpacing: 0.8,
  },
} as const;

export const layout = {
  maxWidthApp: 720,
  maxWidthAdmin: 1120,
} as const;
