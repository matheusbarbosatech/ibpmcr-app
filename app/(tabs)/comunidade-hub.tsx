import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { AppIcon, AppIconName, ScreenContainer } from '../../components/ui';
import { colors, spacing, radius, fonts } from '../../theme/tokens';

interface GridTile {
  id: string;
  titulo: string;
  subtitulo: string;
  icon: AppIconName;
  iconColor: string;
  iconBg: string;
  route: string;
}

const GRID_TILES: GridTile[] = [
  {
    id: 'rcas',
    titulo: 'RCAs / Células',
    subtitulo: 'Grupos nos lares',
    icon: 'heart',
    iconColor: colors.heartRed,
    iconBg: colors.heartRedSoft,
    route: '/rcas',
  },
  {
    id: 'cantina',
    titulo: 'Cantina R$ 8',
    subtitulo: 'Pedir sem fila',
    icon: 'restaurant-outline',
    iconColor: colors.heartRed,
    iconBg: colors.heartRedSoft,
    route: '/cantina',
  },
  {
    id: 'loja',
    titulo: 'Lojinha & Bazar',
    subtitulo: 'Camisas e EBD',
    icon: 'bag-handle-outline',
    iconColor: colors.navy,
    iconBg: colors.surfaceAlt,
    route: '/loja',
  },
  {
    id: 'kids',
    titulo: 'Salinha Kids',
    subtitulo: 'Check-in seguro',
    icon: 'shield-checkmark-outline',
    iconColor: colors.success,
    iconBg: '#DCFCE7',
    route: '/checkin-kids',
  },
  {
    id: 'louvor',
    titulo: 'Louvores 2026',
    subtitulo: 'Letras e player',
    icon: 'musical-notes-outline',
    iconColor: colors.flameText,
    iconBg: colors.flameSoft,
    route: '/louvor',
  },
  {
    id: 'profissionais',
    titulo: 'Profissionais',
    subtitulo: 'Guia da igreja',
    icon: 'briefcase-outline',
    iconColor: colors.navy,
    iconBg: colors.surfaceAlt,
    route: '/profissionais',
  },
  {
    id: 'missoes',
    titulo: 'Missões & Social',
    subtitulo: 'Sopão e Piauí',
    icon: 'globe-outline',
    iconColor: colors.success,
    iconBg: '#DCFCE7',
    route: '/missoes',
  },
  {
    id: 'batismo',
    titulo: 'Batismo',
    subtitulo: 'Trilha 4 passos',
    icon: 'sparkles-outline',
    iconColor: colors.flameText,
    iconBg: colors.flameSoft,
    route: '/batismo',
  },
  {
    id: 'escalas',
    titulo: 'Escalas',
    subtitulo: 'Voluntários',
    icon: 'clipboard-outline',
    iconColor: colors.navy,
    iconBg: colors.surfaceAlt,
    route: '/escalas',
  },
  {
    id: 'jogos',
    titulo: 'Jogos Bíblicos',
    subtitulo: 'Família & Kids',
    icon: 'game-controller-outline',
    iconColor: colors.flameText,
    iconBg: colors.flameSoft,
    route: '/jogos-igreja',
  },
  {
    id: 'rifas',
    titulo: 'Rifas Solidárias',
    subtitulo: 'Apoie o Retiro',
    icon: 'ticket-outline',
    iconColor: colors.heartRed,
    iconBg: colors.heartRedSoft,
    route: '/rifas',
  },
  {
    id: 'sou-novo',
    titulo: 'Sou Novo Aqui',
    subtitulo: 'Quero conhecer',
    icon: 'hand-left',
    iconColor: colors.success,
    iconBg: '#DCFCE7',
    route: '/sou-novo',
  },
];

/**
 * Nova Aba "Igreja" (v3.5) — 100% em rotas Stack nativas:
 * Tocar em qualquer card abre instantaneamente e clicar em "← Voltar" SEMPRE retorna direto para "Igreja"!
 */
export default function IgrejaHubScreen() {
  const router = useRouter();

  return (
    <ScreenContainer>
      {/* 2 CARDS DESTAQUE NO TOPO (PADRÃO VISUAL APROVADO) */}
      <View style={styles.featuredRow}>
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => router.push('/oracao-igreja')}
          style={[styles.featuredCard, styles.featuredCrimson]}
          accessibilityRole="button"
        >
          <View style={styles.featuredIconWrap}>
            <AppIcon name="heart" size={22} color="#FFFFFF" />
          </View>
          <Text style={styles.featuredTitle}>Oração &amp;{'\n'}Refúgio</Text>
          <Text style={styles.featuredSub}>Mural, sigilo e gabinete</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => router.push('/agenda-igreja')}
          style={[styles.featuredCard, styles.featuredObsidian]}
          accessibilityRole="button"
        >
          <View style={[styles.featuredIconWrap, { backgroundColor: 'rgba(201,150,59,0.22)' }]}>
            <AppIcon name="calendar" size={22} color={colors.flameGold} />
          </View>
          <Text style={styles.featuredTitle}>Agenda &amp;{'\n'}Eventos</Text>
          <Text style={styles.featuredSub}>Cultos e Face a Face</Text>
        </TouchableOpacity>
      </View>

      {/* GRADE LIMPA DE 2 COLUNAS — CADA CARD ABRE SUA PRÓPRIA TELA DIRETA */}
      <View style={styles.gridWrap}>
        {GRID_TILES.map((tile) => (
          <TouchableOpacity
            key={tile.id}
            activeOpacity={0.82}
            onPress={() => router.push(tile.route as any)}
            style={styles.tileCard}
            accessibilityRole="button"
          >
            <View style={styles.tileTopRow}>
              <View style={[styles.tileIconBox, { backgroundColor: tile.iconBg }]}>
                <AppIcon name={tile.icon} size={19} color={tile.iconColor} />
              </View>
              <AppIcon name="arrow-forward" size={14} color={colors.textMuted} />
            </View>
            <View style={{ gap: 2 }}>
              <Text style={styles.tileTitle} numberOfLines={1}>
                {tile.titulo}
              </Text>
              <Text style={styles.tileSub} numberOfLines={1}>
                {tile.subtitulo}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  featuredRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  featuredCard: {
    flex: 1,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.xs,
    minHeight: 136,
    justifyContent: 'space-between',
  },
  featuredCrimson: {
    backgroundColor: colors.heartRed,
  },
  featuredObsidian: {
    backgroundColor: colors.navyDark,
    borderWidth: 1,
    borderColor: 'rgba(201, 150, 59, 0.35)',
  },
  featuredIconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuredTitle: {
    fontFamily: fonts.serif,
    fontSize: 19,
    lineHeight: 23,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 4,
  },
  featuredSub: {
    fontSize: 11.5,
    color: 'rgba(255,255,255,0.78)',
  },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tileCard: {
    width: '48.2%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
  },
  tileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tileIconBox: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  tileSub: {
    fontSize: 11.5,
    color: colors.textSecondary,
  },
});
