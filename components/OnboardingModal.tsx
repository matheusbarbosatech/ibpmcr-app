import { useState, useEffect } from 'react';
import { Modal, View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppIcon, Button } from './ui';
import type { AppIconName } from './ui/AppIcon';
import { colors, spacing, radius, typography, fonts } from '../theme/tokens';

const STORAGE_KEY = 'ibpmcr_onboarding_v2_seen';

const SLIDES: Array<{
  overline: string;
  title: string;
  body: string;
  icon: AppIconName;
  highlights: string[];
}> = [
  {
    overline: 'BEM-VINDO • IBPM CARVALHO RAMOS',
    title: 'Uma igreja de coração ardente na palma da mão',
    body: 'Tudo o que vivemos juntos em Campo Grande — cultos, avisos oficiais, Palavra do Dia e nossa grade semanal — reunido em um só lugar.',
    icon: 'flame',
    highlights: [
      'Domingo 18h (Celebração • LIBRAS) e 09h (EBD)',
      'Quarta 08h (Jardim de Oração) e 19h30 (Profética)',
      'Segunda 19h30 — RCA (Reunião de Corações Ardentes)',
    ],
  },
  {
    overline: 'CANTINA EXPRESSA & PIX IDENTIFICADO',
    title: 'Reserve seu lanche sem fila e contribua com clareza',
    body: 'Veja o cardápio real da Cantina de Hoje (Combo R$ 8 e Quentinhas), faça sua pré-reserva com senha e contribua no PIX escolhendo o destino.',
    icon: 'restaurant-outline',
    highlights: [
      'Cardápio do dia com propósito (Infantil, Missões, Jovens)',
      'PIX com valor exato e taxa zero + senha de retirada',
      'Dízimo, Oferta, Ação Social, Missões Piauí e Obras',
    ],
  },
  {
    overline: 'REFÚGIO SILENCIOSO & CUIDADO PASTORAL',
    title: 'Você não precisa carregar seu peso sozinho',
    body: 'Na aba Oração, toque em 1 botão para pedir intercessão anônima sem precisar digitar, agende um Gabinete Pastoral discreto ou leia a Bíblia com fonte ajustável.',
    icon: 'heart-outline',
    highlights: [
      'Refúgio Silencioso: 1 toque anônimo em sigilo pastoral',
      'Agendamento discreto de Gabinete com a liderança',
      'Bíblia Sagrada com A+/A- e cultos com anotações',
    ],
  },
  {
    overline: 'COMUNIDADE, MISSÕES & GOVERNANÇA',
    title: 'Participe de enquetes, RCAs, Face a Face e Missões',
    body: 'Vote nas decisões da igreja, encontre uma RCA perto de casa, apoie rifas solidárias, inscreva-se no Café Social/Sopão e conheça os profissionais da nossa casa.',
    icon: 'people-outline',
    highlights: [
      'Enquetes oficiais (ex.: 18 Anos da IBPMCR em 2027)',
      'Trilha digital "Quero me Batizar" para quem trabalha por escala',
      'Carteirinha digital, aniversariantes e escalas de serviço',
    ],
  },
];

export function OnboardingModal({
  forceVisible,
  onDismiss,
}: {
  forceVisible?: boolean;
  onDismiss?: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (forceVisible) {
      setStep(0);
      setVisible(true);
      return;
    }
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((val) => {
        if (mounted && !val) setVisible(true);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [forceVisible]);

  async function concluir() {
    setVisible(false);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, '1');
    } catch {}
    onDismiss?.();
  }

  if (!visible) return null;

  const current = SLIDES[step];
  const isLast = step === SLIDES.length - 1;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={concluir}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.topRow}>
            <View style={styles.brandMini}>
              <Image source={require('../assets/icon.png')} style={styles.logo} />
              <Text style={styles.stepCounter}>
                Guia Rápido • {step + 1}/{SLIDES.length}
              </Text>
            </View>
            <TouchableOpacity onPress={concluir} style={styles.skipBtn}>
              <Text style={styles.skipText}>Pular</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.iconCircle}>
            <AppIcon name={current.icon} size={28} color={colors.heartRed} />
          </View>

          <Text style={styles.overline}>{current.overline}</Text>
          <Text style={styles.title}>{current.title}</Text>
          <Text style={styles.body}>{current.body}</Text>

          <View style={styles.highlightsBox}>
            {current.highlights.map((h) => (
              <View key={h} style={styles.hlRow}>
                <AppIcon name="checkmark-circle" size={16} color={colors.flameGold} />
                <Text style={styles.hlText}>{h}</Text>
              </View>
            ))}
          </View>

          <View style={styles.dotsRow}>
            {SLIDES.map((_, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => setStep(i)}
                style={[styles.dot, i === step && styles.dotActive]}
              />
            ))}
          </View>

          <View style={styles.actionsRow}>
            {step > 0 ? (
              <Button
                label="Voltar"
                variant="outline"
                onPress={() => setStep((s) => Math.max(0, s - 1))}
              />
            ) : null}
            <Button
              label={isLast ? 'Começar a Usar o App' : 'Próximo'}
              icon={isLast ? 'checkmark-done' : 'arrow-forward'}
              variant="primary"
              onPress={() => {
                if (isLast) concluir();
                else setStep((s) => s + 1);
              }}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 17, 15, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandMini: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  logo: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  stepCounter: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
  },
  skipBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  skipText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FDF2F2',
    borderWidth: 1,
    borderColor: '#F6D3D3',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  overline: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
    color: colors.flameText,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 25,
    lineHeight: 30,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  body: {
    ...typography.body,
    color: colors.textSecondary,
  },
  highlightsBox: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  hlRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  hlText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 2,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.borderStrong,
  },
  dotActive: {
    width: 24,
    backgroundColor: colors.heartRed,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
