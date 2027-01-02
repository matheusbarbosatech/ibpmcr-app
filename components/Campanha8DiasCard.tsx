import { useMemo } from 'react';
import { View, Text, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { CAMPANHA_8_DIAS, TEMA_ANUAL_2027, getEstadoCampanha8Dias } from '../lib/campanhaAtual';
import { AppIcon } from './ui';
import { colors, spacing, radius, fonts } from '../theme/tokens';

export function Campanha8DiasCard() {
  const router = useRouter();
  const estado = useMemo(() => getEstadoCampanha8Dias(), []);

  // Auto-encerra automaticamente após 10/01/2027 às 23h59 (Horário de Brasília)
  if (!estado.visivel) return null;

  function compartilharConvite() {
    Linking.openURL(
      `https://wa.me/?text=${encodeURIComponent(CAMPANHA_8_DIAS.whatsappConvite)}`
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.livePill}>
          <View style={styles.dot} />
          <Text style={styles.liveText} numberOfLines={1}>
            {estado.badgePrincipal}
          </Text>
        </View>
        <View style={styles.goldPill}>
          <Text style={styles.goldText} numberOfLines={1}>
            {estado.badgeSecundario}
          </Text>
        </View>
      </View>

      <Text style={styles.title}>{CAMPANHA_8_DIAS.titulo}</Text>

      <View style={styles.verseBox}>
        <Text style={styles.verseText}>{TEMA_ANUAL_2027.versiculo}</Text>
        <Text style={styles.verseRef}>— {TEMA_ANUAL_2027.referencia}</Text>
      </View>

      <Text style={styles.desc}>{TEMA_ANUAL_2027.paragrafo1}</Text>
      <Text style={styles.descStrong}>
        Estamos iniciando um novo ano, e não sabemos tudo o que encontraremos pelo caminho, mas
        sabemos quem estará conosco durante toda a caminhada:{' '}
        <Text style={styles.jesusHighlight}>JESUS!</Text>
      </Text>
      <Text style={styles.metaNote}>{CAMPANHA_8_DIAS.subtitulo}</Text>

      <View style={styles.schedWrap}>
        {CAMPANHA_8_DIAS.horarios.map((h) => {
          const isHoje =
            estado.fase === 'ativa' &&
            (h.weekdays as readonly number[]).includes(estado.weekdayHoje);
          return (
            <View key={h.dias} style={[styles.schedRow, isHoje && styles.schedRowHoje]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.schedDay}>{h.dias}</Text>
                <Text style={styles.schedDetail}>{h.detalhe}</Text>
              </View>
              <Text style={styles.schedTime}>{h.hora}</Text>
            </View>
          );
        })}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={compartilharConvite}
          style={styles.btnRed}
        >
          <AppIcon name="logo-whatsapp" size={16} color="#FFFFFF" />
          <Text style={styles.btnRedText}>Convidar Família</Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => router.push('/videos')}
          style={styles.btnGhost}
        >
          <AppIcon name="play-circle-outline" size={16} color="#FAF8F5" />
          <Text style={styles.btnGhostText}>Cultos / Live</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#171311',
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(231, 184, 106, 0.35)',
    padding: spacing.md,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.heartRed,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FEF08A',
  },
  liveText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  goldPill: {
    backgroundColor: 'rgba(231, 184, 106, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(231, 184, 106, 0.35)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  goldText: {
    color: '#F3D299',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 25,
    lineHeight: 28,
    fontWeight: '700',
    color: '#FAF8F5',
  },
  verseBox: {
    borderLeftWidth: 3,
    borderLeftColor: '#E7B86A',
    backgroundColor: 'rgba(231, 184, 106, 0.1)',
    borderTopRightRadius: radius.md,
    borderBottomRightRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 3,
  },
  verseText: {
    fontFamily: fonts.serif,
    fontSize: 15.5,
    lineHeight: 21,
    fontStyle: 'italic',
    color: '#F7DFAD',
  },
  verseRef: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    color: 'rgba(250, 248, 245, 0.72)',
    textTransform: 'uppercase',
  },
  desc: {
    fontSize: 13,
    lineHeight: 19.5,
    color: 'rgba(250, 248, 245, 0.86)',
  },
  descStrong: {
    fontSize: 13,
    lineHeight: 19.5,
    color: '#FAF8F5',
  },
  jesusHighlight: {
    fontWeight: '800',
    color: '#F3D299',
  },
  metaNote: {
    fontSize: 12,
    lineHeight: 17.5,
    color: 'rgba(250, 248, 245, 0.68)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingTop: 8,
  },
  schedWrap: {
    gap: 7,
    marginTop: 2,
  },
  schedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.09)',
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  schedRowHoje: {
    backgroundColor: 'rgba(169, 29, 29, 0.32)',
    borderColor: 'rgba(231, 184, 106, 0.6)',
  },
  schedDay: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FAF8F5',
  },
  schedDetail: {
    fontSize: 11.5,
    color: 'rgba(250, 248, 245, 0.7)',
    marginTop: 1,
  },
  schedTime: {
    fontSize: 14,
    fontWeight: '800',
    color: '#F3D299',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  btnRed: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.heartRed,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: radius.md,
  },
  btnRedText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  btnGhost: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: radius.md,
  },
  btnGhostText: {
    color: '#FAF8F5',
    fontSize: 13,
    fontWeight: '700',
  },
});
