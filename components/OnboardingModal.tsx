import { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppIcon, Button } from './ui';
import type { AppIconName } from './ui/AppIcon';
import { colors, spacing, radius, typography, fonts } from '../theme/tokens';

const STORAGE_KEY = 'ibpmcr_onboarding_v3_5_seen';

interface GuideSlide {
  badge: string;
  title: string;
  body: string;
  icon: AppIconName;
  iconColor: string;
  iconBg: string;
  highlights: Array<{ icon: AppIconName; text: string }>;
  tip?: string;
}

const SLIDES: GuideSlide[] = [
  {
    badge: 'BEM-VINDO • IBPM CARVALHO RAMOS',
    title: 'Sua igreja na palma da mão, simples de navegar',
    body: 'Tudo foi organizado em 5 abas diretas na barra inferior para você encontrar cultos, Bíblia, oração e serviços em poucos segundos.',
    icon: 'flame',
    iconColor: colors.heartRed,
    iconBg: '#FDF2F2',
    highlights: [
      {
        icon: 'home',
        text: 'Início: Destaques da semana, avisos oficiais, devocional e enquetes.',
      },
      {
        icon: 'search',
        text: 'Lupa de Busca no topo: encontre qualquer culto, louvor ou serviço na hora.',
      },
      {
        icon: 'time-outline',
        text: 'Domingo 09h (EBD) e 18h (Celebração) • Quarta 08h e 19h30 • RCA Segunda 19h30.',
      },
    ],
  },
  {
    badge: 'ABA CULTOS • 508 VÍDEOS @IBPMCR',
    title: 'Assista ao culto e abra a Bíblia sem sair do vídeo',
    body: 'Todo o acervo oficial do canal @ibpmcr já está catalogado dentro do app, dividido por Playlists, Temas bíblicos e Anos.',
    icon: 'play-circle',
    iconColor: colors.heartRed,
    iconBg: '#FDF2F2',
    highlights: [
      {
        icon: 'videocam-outline',
        text: 'Playlists organizadas: Domingos, Quartas, Santa Ceia, Festividades e Conferências.',
      },
      {
        icon: 'book',
        text: 'Bíblia embaixo do player: leia o capítulo enquanto o pastor prega sem pausar o vídeo.',
      },
      {
        icon: 'document-text-outline',
        text: 'Caderno de Anotações salvo direto no seu celular para rever depois.',
      },
    ],
  },
  {
    badge: 'BÍBLIA SAGRADA & LOUVORES 2026',
    title: '66 livros completos e louvores 100% dentro do app',
    body: 'Leia a Palavra em ARA ou NTLH (inclusive sem internet nos capítulos principais) e acompanhe as letras dos louvores tocados nos cultos.',
    icon: 'book',
    iconColor: colors.navy,
    iconBg: colors.surfaceAlt,
    highlights: [
      {
        icon: 'book-outline',
        text: 'Bíblia com ajuste de letra (A- / A+), busca rápida e marcação de leitura.',
      },
      {
        icon: 'musical-notes-outline',
        text: '21 Louvores de 2026 com player embutido e letra limpa — sem sair do app.',
      },
      {
        icon: 'moon-outline',
        text: 'Modo Telão escuro nos Louvores para acompanhar perfeitamente durante o culto.',
      },
    ],
  },
  {
    badge: 'ABA IGREJA • VIDA EM COMUNIDADE',
    title: 'Oração, RCAs, Cantina, Salinha Kids e muito mais',
    body: 'Na aba Igreja você abre cada ministério em 1 toque — e ao clicar em Voltar, retorna sempre para a lista sem se perder.',
    icon: 'grid',
    iconColor: colors.flameText,
    iconBg: colors.flameSoft,
    highlights: [
      {
        icon: 'heart',
        text: 'Oração & Refúgio Silencioso: peça intercessão pública ou 100% sigilosa ao pastor.',
      },
      {
        icon: 'fast-food-outline',
        text: 'Cantina R$ 8 sem fila, Lojinha & Bazar, Check-in da Salinha Kids e Jogos Bíblicos.',
      },
      {
        icon: 'heart-circle-outline',
        text: 'RCAs nos bairros, Guia de Profissionais da igreja, Missões e Trilha de Batismo.',
      },
    ],
  },
  {
    badge: 'ABA MEMBRO • CONTRIBUIÇÃO & AJUDA',
    title: 'Carteirinha, PIX transparente e Guia sempre salvo',
    body: 'Acesse sua Carteirinha Digital, contribua via PIX escolhendo o destino exato (Dízimo, Oferta, Missões) e consulte suas escalas.',
    icon: 'person-circle',
    iconColor: colors.success,
    iconBg: '#DCFCE7',
    highlights: [
      {
        icon: 'qr-code-outline',
        text: 'PIX 1-toque oficial da IBPMCR (Bradesco) com QR Code e cópia rápida.',
      },
      {
        icon: 'clipboard-outline',
        text: 'Escalas de voluntários, sugestões para a equipe e acesso ao Painel Pastoral.',
      },
      {
        icon: 'help-circle-outline',
        text: 'Precisa rever este tutorial? Abra a aba Membro → "Abrir Guia de Uso do App".',
      },
    ],
    tip: 'Este guia aparece apenas no primeiro acesso, mas fica salvo para sempre na aba Membro.',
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
  const progressPct = ((step + 1) / SLIDES.length) * 100;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={concluir}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {/* Topo: Logo + Passo + Pular */}
          <View style={styles.topRow}>
            <View style={styles.brandMini}>
              <Image source={require('../assets/icon.png')} style={styles.logo} />
              <Text style={styles.stepCounter}>
                Guia de Uso • Passo {step + 1} de {SLIDES.length}
              </Text>
            </View>
            <TouchableOpacity onPress={concluir} style={styles.skipBtn} accessibilityRole="button">
              <Text style={styles.skipText}>{forceVisible ? 'Fechar' : 'Pular'}</Text>
            </TouchableOpacity>
          </View>

          {/* Barra de Progresso Limpa */}
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
          </View>

          {/* Conteúdo Rolável para funcionar em qualquer tamanho de tela */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollBody}
          >
            <View style={styles.heroHeaderRow}>
              <View style={[styles.iconCircle, { backgroundColor: current.iconBg }]}>
                <AppIcon name={current.icon} size={26} color={current.iconColor} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.overline}>{current.badge}</Text>
              </View>
            </View>

            <Text style={styles.title}>{current.title}</Text>
            <Text style={styles.body}>{current.body}</Text>

            <View style={styles.highlightsBox}>
              {current.highlights.map((h) => (
                <View key={h.text} style={styles.hlRow}>
                  <View style={styles.hlIconBadge}>
                    <AppIcon name={h.icon} size={15} color={colors.heartRed} />
                  </View>
                  <Text style={styles.hlText}>{h.text}</Text>
                </View>
              ))}
            </View>

            {current.tip ? (
              <View style={styles.tipBox}>
                <AppIcon name="information-circle" size={16} color={colors.flameText} />
                <Text style={styles.tipText}>{current.tip}</Text>
              </View>
            ) : null}
          </ScrollView>

          {/* Indicadores clicáveis */}
          <View style={styles.dotsRow}>
            {SLIDES.map((_, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => setStep(i)}
                style={[styles.dot, i === step && styles.dotActive]}
                accessibilityLabel={`Ir para passo ${i + 1}`}
              />
            ))}
          </View>

          {/* Botões de Navegação */}
          <View style={styles.actionsRow}>
            {step > 0 ? (
              <Button
                label="Anterior"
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
    backgroundColor: 'rgba(15, 13, 12, 0.80)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    maxHeight: '90%',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.sm,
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
    fontWeight: '800',
    color: colors.textSecondary,
  },
  skipBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceAlt,
  },
  skipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  progressTrack: {
    height: 4,
    borderRadius: 99,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 99,
    backgroundColor: colors.heartRed,
  },
  scrollBody: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  heroHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overline: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1,
    color: colors.flameText,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 23,
    lineHeight: 28,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  body: {
    ...typography.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  highlightsBox: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.lg,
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
  hlIconBadge: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  hlText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.flameSoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#EBD3A7',
  },
  tipText: {
    flex: 1,
    fontSize: 11.5,
    lineHeight: 16,
    fontWeight: '700',
    color: colors.flameText,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 7,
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
  },
});
