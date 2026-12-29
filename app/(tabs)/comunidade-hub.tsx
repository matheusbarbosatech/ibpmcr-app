import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { AppIcon, AppIconName, ScreenContainer, Badge } from '../../components/ui';
import { colors, spacing, radius, fonts } from '../../theme/tokens';

interface HubAction {
  id: string;
  titulo: string;
  subtitulo: string;
  icon: AppIconName;
  iconColor: string;
  iconBg: string;
  route: string;
  badge?: string;
}

interface HubSection {
  titulo: string;
  itens: HubAction[];
}

const SECTIONS: HubSection[] = [
  {
    titulo: 'Vida Espiritual & Cuidado',
    itens: [
      {
        id: 'oracao',
        titulo: 'Pedidos de Oração & Gabinete',
        subtitulo: 'Mural "Estou orando", pedido sigiloso ao Pastor e agendamento.',
        icon: 'heart',
        iconColor: colors.heartRed,
        iconBg: colors.heartRedSoft,
        route: '/oracao',
      },
      {
        id: 'rcas',
        titulo: 'RCAs — Células nos Bairros',
        subtitulo: 'Encontre uma Reunião de Corações Ardentes perto de casa.',
        icon: 'people',
        iconColor: colors.navy,
        iconBg: colors.surfaceAlt,
        route: '/celulas',
      },
      {
        id: 'agenda',
        titulo: 'Agenda, Eventos & Face a Face',
        subtitulo: 'Programação da semana, retiro Sítio Peniel e inscrições.',
        icon: 'calendar',
        iconColor: colors.flameText,
        iconBg: colors.flameSoft,
        route: '/agenda',
      },
      {
        id: 'sou-novo',
        titulo: 'Sou Novo na IBPMCR',
        subtitulo: 'Deixe seu contato para receber acolhimento da igreja.',
        icon: 'hand-left',
        iconColor: colors.success,
        iconBg: '#DCFCE7',
        route: '/sou-novo',
      },
    ],
  },
  {
    titulo: 'Dia de Culto & Serviços',
    itens: [
      {
        id: 'modo-culto',
        titulo: 'Modo Culto de Domingo',
        subtitulo: 'Bíblia, Louvor, Anotações, Cantina e Decisão num só lugar.',
        icon: 'flame',
        iconColor: colors.heartRed,
        iconBg: colors.heartRedSoft,
        route: '/modo-culto',
        badge: 'Culto',
      },
      {
        id: 'cantina',
        titulo: 'Cantina Expressa (R$ 8)',
        subtitulo: 'Reserve seu salgado/refri sem fila e retire com senha.',
        icon: 'restaurant-outline',
        iconColor: colors.heartRed,
        iconBg: colors.heartRedSoft,
        route: '/cantina',
      },
      {
        id: 'loja',
        titulo: 'Lojinha, Revistas EBD & Bazar',
        subtitulo: 'Camisas da igreja, material didático e bazar solidário.',
        icon: 'bag-handle-outline',
        iconColor: colors.navy,
        iconBg: colors.surfaceAlt,
        route: '/loja',
      },
      {
        id: 'louvor',
        titulo: 'Louvores da IBPMCR (2026)',
        subtitulo: 'Repertório real dos cultos de 2026 + hinos da Harpa Cristã.',
        icon: 'musical-notes-outline',
        iconColor: colors.flameText,
        iconBg: colors.flameSoft,
        route: '/louvor',
      },
    ],
  },
  {
    titulo: 'Família, Crianças & Ação Social',
    itens: [
      {
        id: 'checkin-kids',
        titulo: 'Salinha Kids — Check-in Seguro',
        subtitulo: 'Cadastre seus filhos e gere código seguro de retirada.',
        icon: 'shield-checkmark-outline',
        iconColor: colors.success,
        iconBg: '#DCFCE7',
        route: '/checkin-kids',
      },
      {
        id: 'jogos',
        titulo: 'Jogos Bíblicos & Salinha Kids',
        subtitulo: 'Termo Bíblico, Quiz EBD e jogos educativos para 3–10 anos.',
        icon: 'game-controller-outline',
        iconColor: colors.flameText,
        iconBg: colors.flameSoft,
        route: '/jogos',
        badge: 'Família',
      },
      {
        id: 'comunidade',
        titulo: 'Guia de Profissionais, Missões & Rifas',
        subtitulo: 'Irmãos empreendedores, Sopão, Missões Piauí e Achados.',
        icon: 'briefcase-outline',
        iconColor: colors.navy,
        iconBg: colors.surfaceAlt,
        route: '/comunidade',
      },
      {
        id: 'escalas',
        titulo: 'Escalas de Voluntários',
        subtitulo: 'Confira e confirme sua escala nos ministérios da igreja.',
        icon: 'clipboard-outline',
        iconColor: colors.navy,
        iconBg: colors.surfaceAlt,
        route: '/escalas',
      },
    ],
  },
];

/**
 * Guia Limpo da Igreja (Padrão PIB Curitiba / Church Center):
 * Zero sub-abas dentro de sub-abas — cada recurso abre em 1 toque na sua tela limpa!
 */
export default function IgrejaHubScreen() {
  const router = useRouter();

  return (
    <ScreenContainer>
      <View style={styles.headerBlock}>
        <Text style={styles.pageTitle}>Vida da Igreja</Text>
        <Text style={styles.pageSub}>
          Tudo da IBPM Carvalho Ramos organizado por tema para você encontrar em 1 toque.
        </Text>
      </View>

      {SECTIONS.map((sec) => (
        <View key={sec.titulo} style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>{sec.titulo}</Text>
          <View style={styles.cardGroup}>
            {sec.itens.map((item, idx) => (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.78}
                onPress={() => router.push(item.route as any)}
                style={[styles.rowItem, idx < sec.itens.length - 1 && styles.rowDivider]}
                accessibilityRole="button"
              >
                <View style={[styles.iconBox, { backgroundColor: item.iconBg }]}>
                  <AppIcon name={item.icon} size={20} color={item.iconColor} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={styles.titleLine}>
                    <Text style={styles.itemTitle}>{item.titulo}</Text>
                    {item.badge ? <Badge label={item.badge} tone="gold" /> : null}
                  </View>
                  <Text style={styles.itemSub} numberOfLines={2}>
                    {item.subtitulo}
                  </Text>
                </View>
                <AppIcon name="arrow-forward" size={16} color={colors.textMuted} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerBlock: { gap: 4, paddingTop: 2 },
  pageTitle: { fontFamily: fonts.serif, fontSize: 26, fontWeight: '700', color: colors.textPrimary },
  pageSub: { fontSize: 13, color: colors.textSecondary, lineHeight: 19 },
  sectionBlock: { gap: spacing.xs },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    color: colors.textMuted,
    paddingLeft: 4,
  },
  cardGroup: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleLine: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  itemTitle: { fontSize: 14.5, fontWeight: '800', color: colors.textPrimary },
  itemSub: { fontSize: 12, color: colors.textSecondary, lineHeight: 17 },
});
