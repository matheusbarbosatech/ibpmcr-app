import { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
  Platform,
  StyleSheet,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import {
  FACE_A_FACE_EVENT,
  gerarPixCopiaECola,
  getPixQrCodeUrl,
} from '../lib/churchConfig';
import { AppIcon, useToast } from '../components/ui';
import { spacing, radius, fonts } from '../theme/tokens';

const F = FACE_A_FACE_EVENT.colors;

async function copyText(text: string): Promise<boolean> {
  try {
    await Clipboard.setStringAsync(text);
    return true;
  } catch {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
}

export default function FaceAFaceScreen() {
  const { showToast } = useToast();

  const pixCopiaECola = useMemo(
    () =>
      gerarPixCopiaECola(
        FACE_A_FACE_EVENT.valorNumerico,
        'FACE A FACE IBPMCR',
        FACE_A_FACE_EVENT.pixCnpjLimpo
      ),
    []
  );
  const qrCodeUrl = useMemo(() => getPixQrCodeUrl(pixCopiaECola), [pixCopiaECola]);

  async function copiarCnpj() {
    const ok = await copyText(FACE_A_FACE_EVENT.pixCnpjLimpo);
    if (ok) showToast(`Chave PIX CNPJ (${FACE_A_FACE_EVENT.pixCnpjLimpo}) copiada!`, 'success');
    else showToast(`CNPJ: ${FACE_A_FACE_EVENT.pixCnpjLimpo}`, 'info');
  }

  async function copiarBrCode() {
    const ok = await copyText(pixCopiaECola);
    if (ok) showToast('PIX Copia-e-Cola (R$ 220,00) copiado! Cole no app do banco.', 'success');
    else showToast('Escaneie o QR Code ou copie o CNPJ acima.', 'info');
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      <View style={styles.inner}>
        {/* HERO OFICIAL FACE A FACE (#1E0A02 Espresso + #E6B467 Ouro + #F6E8CB Creme) */}
        <View style={styles.hero}>
          <Image
            source={require('../assets/icon.png')}
            style={styles.heroLogo}
            accessibilityLabel="Brasão IBPM Carvalho Ramos"
          />
          <Text style={styles.heroTitle}>
            FACE <Text style={styles.heroTitleSmall}>A</Text> FACE
          </Text>
          <Text style={styles.heroSub}>{FACE_A_FACE_EVENT.subtitulo}</Text>
          <Text style={styles.dateBadge}>{FACE_A_FACE_EVENT.local}</Text>
          <View style={styles.dividerGold} />
          <Text style={styles.heroLead}>
            Um tempo separado por Deus para renovação espiritual, cura interior e intimidade com o Espírito Santo na Igreja Batista Pentecostal Mundial em Carvalho Ramos.
          </Text>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' }}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => Linking.openURL(FACE_A_FACE_EVENT.formularioUrl)}
              style={styles.ctaGoldBtn}
              accessibilityRole="button"
            >
              <Text style={styles.ctaGoldText}>Sou Encontrista ({FACE_A_FACE_EVENT.valorTexto})</Text>
              <AppIcon name="arrow-forward" size={18} color={F.bg} />
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() =>
                Linking.openURL(
                  'https://wa.me/5521964314284?text=Ol%C3%A1!%20J%C3%A1%20fiz%20o%20Face%20a%20Face%20e%20quero%20servir%20como%20*Trabalhador*%20na%20pr%C3%B3xima%20edi%C3%A7%C3%A3o!'
                )
              }
              style={styles.outlineGoldBtn}
              accessibilityRole="button"
            >
              <Text style={styles.outlineGoldText}>Quero Servir (Trabalhador)</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* CARD APADRINHAMENTO SOLIDÁRIO (GAP REAL DE 15/03 E 23/08) */}
        <View style={styles.balloonCard}>
          <Text style={styles.balloonTitleGold}>Apadrinhe uma Vida no Face a Face</Text>
          <Text style={styles.bodyLight}>
            Muitos jovens e irmãos desejam viver o Encontro com Deus, mas não têm condições financeiras no momento. Você pode semear uma cota solidária (R$ 55, R$ 110 ou R$ 220) via PIX CNPJ abaixo e enviar o comprovante para a secretaria indicando "Apadrinhamento Face a Face".
          </Text>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={async () => {
              const pixApad = gerarPixCopiaECola(55, 'APADRINHAR FACEAFACE', FACE_A_FACE_EVENT.pixCnpjLimpo, 'APADFACE');
              const ok = await copyText(pixApad);
              if (ok) showToast('PIX Solidário (Cota R$ 55,00) copiado! Deus abençoe sua semente.', 'success');
            }}
            style={styles.outlineGoldBtn}
          >
            <AppIcon name="heart-outline" size={16} color={F.gold} />
            <Text style={styles.outlineGoldText}>Copiar PIX Solidário (Cota R$ 55,00)</Text>
          </TouchableOpacity>
        </View>

        {/* CARD 1: INSCRIÇÃO & CONDIÇÕES */}
        <View style={styles.balloonCard}>
          <View style={styles.balloonHead}>
            <Text style={styles.balloonTitle}>
              <Text style={{ color: F.white }}>Faça </Text>
              <Text style={{ color: F.cream }}>sua </Text>
              <Text style={{ color: F.gold }}>Inscrição</Text>
            </Text>
            <Text style={styles.pricePill}>{FACE_A_FACE_EVENT.valorTexto}</Text>
          </View>

          <View style={styles.termsList}>
            {FACE_A_FACE_EVENT.termos.map((t) => (
              <View key={t} style={styles.termRow}>
                <Text style={styles.termBullet}>•</Text>
                <Text style={styles.termText}>{t}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => Linking.openURL(FACE_A_FACE_EVENT.formularioUrl)}
            style={styles.outlineGoldBtn}
          >
            <Text style={styles.outlineGoldText}>Abrir Formulário Oficial de Inscrição</Text>
            <AppIcon name="arrow-forward" size={16} color={F.gold} />
          </TouchableOpacity>
        </View>

        {/* CARD 2: PAGAMENTO PIX DA INSCRIÇÃO (CNPJ OFICIAL) */}
        <View style={styles.balloonCard}>
          <Text style={styles.balloonTitleGold}>Pagamento da Inscrição via PIX</Text>
          <Text style={styles.bodyLight}>
            Para realizar o pagamento da sua inscrição, escaneie o QR-Code ou copie e cole a chave CNPJ abaixo:
          </Text>

          <View style={styles.pixSplit}>
            <View style={{ flex: 1, minWidth: 200, gap: spacing.sm }}>
              <Text style={styles.fieldLabel}>CHAVE PIX (CNPJ)</Text>
              <Text style={styles.cnpjValue}>{FACE_A_FACE_EVENT.pixCnpjLimpo}</Text>
              <Text style={styles.cnpjFormatted}>({FACE_A_FACE_EVENT.pixCnpjFormatado})</Text>

              <View style={styles.pixBtns}>
                <TouchableOpacity onPress={copiarCnpj} style={styles.ctaGoldSmall}>
                  <AppIcon name="copy-outline" size={15} color={F.bg} />
                  <Text style={styles.ctaGoldSmallText}>Copiar CNPJ</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={copiarBrCode} style={styles.outlineGoldSmall}>
                  <AppIcon name="qr-code-outline" size={15} color={F.gold} />
                  <Text style={styles.outlineGoldSmallText}>Copia-e-Cola (R$ 220)</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.qrBox}>
              <Image
                source={{ uri: qrCodeUrl }}
                style={styles.qrImg}
                accessibilityLabel="QR Code PIX Face a Face IBPM"
              />
              <Text style={styles.qrLabel}>IBPM Carvalho Ramos</Text>
            </View>
          </View>
        </View>

        {/* CANAIS INTERATIVOS OFICIAIS DO EVENTO */}
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            activeOpacity={0.82}
            onPress={() => Linking.openURL(FACE_A_FACE_EVENT.whatsappSecretariaUrl)}
            style={styles.actionCard}
          >
            <View style={styles.actionIconWrap}>
              <AppIcon name="logo-whatsapp" size={20} color={F.gold} />
            </View>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={styles.actionTitle}>Mais Informações — Secretaria</Text>
              <Text style={styles.actionSub}>
                Fale direto no WhatsApp {FACE_A_FACE_EVENT.whatsappSecretariaExibicao}
              </Text>
            </View>
            <AppIcon name="arrow-forward" size={16} color={F.gold} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={() => Linking.openURL(FACE_A_FACE_EVENT.whatsappIntercessaoUrl)}
            style={styles.actionCard}
          >
            <View style={styles.actionIconWrap}>
              <AppIcon name="heart-outline" size={20} color={F.gold} />
            </View>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={styles.actionTitle}>Grupo de Intercessão</Text>
              <Text style={styles.actionSub}>
                Deixe seu pedido de oração ({FACE_A_FACE_EVENT.whatsappIntercessaoExibicao})
              </Text>
            </View>
            <AppIcon name="arrow-forward" size={16} color={F.gold} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={() => Linking.openURL(FACE_A_FACE_EVENT.mapsUrl)}
            style={styles.actionCard}
          >
            <View style={styles.actionIconWrap}>
              <AppIcon name="location-outline" size={20} color={F.gold} />
            </View>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={styles.actionTitle}>Localização — Rota GPS</Text>
              <Text style={styles.actionSub}>{FACE_A_FACE_EVENT.enderecoCurto}</Text>
            </View>
            <AppIcon name="arrow-forward" size={16} color={F.gold} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={() => Linking.openURL(FACE_A_FACE_EVENT.instagramUrl)}
            style={styles.actionCard}
          >
            <View style={styles.actionIconWrap}>
              <AppIcon name="logo-instagram" size={20} color={F.gold} />
            </View>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={styles.actionTitle}>Instagram da Igreja</Text>
              <Text style={styles.actionSub}>Siga @ibpmcr para novidades do Face a Face</Text>
            </View>
            <AppIcon name="arrow-forward" size={16} color={F.gold} />
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: F.bg,
  },
  pageContent: {
    padding: spacing.lg,
    paddingBottom: 56,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: 740,
    gap: spacing.xl,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
    gap: spacing.md,
  },
  heroLogo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
  },
  heroTitle: {
    fontFamily: fonts.serif,
    fontSize: 48,
    lineHeight: 54,
    fontWeight: '700',
    color: F.gold,
    letterSpacing: 3,
    textAlign: 'center',
  },
  heroTitleSmall: {
    fontSize: 28,
    fontStyle: 'italic',
  },
  heroSub: {
    fontFamily: fonts.serif,
    fontStyle: 'italic',
    fontSize: 22,
    lineHeight: 28,
    color: F.cream,
    textAlign: 'center',
  },
  dateBadge: {
    fontFamily: fonts.sans,
    fontSize: 12,
    fontWeight: '600',
    color: F.gold,
    borderWidth: 1,
    borderColor: 'rgba(230, 180, 103, 0.4)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  dividerGold: {
    width: 56,
    height: 1.5,
    backgroundColor: F.gold,
    opacity: 0.7,
  },
  heroLead: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 24,
    color: F.muted,
    textAlign: 'center',
    maxWidth: 540,
  },
  ctaGoldBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: F.gold,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: radius.md,
    marginTop: spacing.xs,
  },
  ctaGoldText: {
    fontFamily: fonts.sans,
    color: F.bg,
    fontSize: 15,
    fontWeight: '700',
  },
  balloonCard: {
    backgroundColor: F.cardBg,
    borderWidth: 1,
    borderColor: 'rgba(230, 180, 103, 0.45)',
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.md,
  },
  balloonHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  balloonTitle: {
    fontFamily: fonts.serif,
    fontSize: 28,
    fontWeight: '700',
  },
  balloonTitleGold: {
    fontFamily: fonts.serif,
    fontSize: 26,
    fontWeight: '700',
    color: F.gold,
  },
  pricePill: {
    fontFamily: fonts.sans,
    fontSize: 16,
    fontWeight: '800',
    color: F.bg,
    backgroundColor: F.gold,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  termsList: {
    gap: spacing.xs,
  },
  termRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  termBullet: {
    color: F.gold,
    fontSize: 16,
    lineHeight: 22,
  },
  termText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 22,
    color: F.cream,
    flex: 1,
  },
  outlineGoldBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: F.gold,
    borderRadius: radius.md,
    paddingVertical: 13,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xs,
  },
  outlineGoldText: {
    fontFamily: fonts.sans,
    color: F.gold,
    fontSize: 14,
    fontWeight: '700',
  },
  bodyLight: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 22,
    color: F.muted,
  },
  pixSplit: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xl,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  fieldLabel: {
    fontFamily: fonts.sans,
    fontSize: 10,
    fontWeight: '700',
    color: F.gold,
    letterSpacing: 1.1,
  },
  cnpjValue: {
    fontFamily: fonts.sans,
    fontSize: 22,
    fontWeight: '800',
    color: F.white,
    letterSpacing: 0.6,
  },
  cnpjFormatted: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: F.muted,
  },
  pixBtns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  ctaGoldSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: F.gold,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.md,
  },
  ctaGoldSmallText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    fontWeight: '700',
    color: F.bg,
  },
  outlineGoldSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: F.gold,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.md,
  },
  outlineGoldSmallText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    fontWeight: '700',
    color: F.gold,
  },
  qrBox: {
    backgroundColor: '#FFFFFF',
    padding: spacing.md,
    borderRadius: radius.lg,
    alignItems: 'center',
    gap: 6,
  },
  qrImg: {
    width: 152,
    height: 152,
  },
  qrLabel: {
    fontFamily: fonts.sans,
    fontSize: 11,
    fontWeight: '700',
    color: F.bg,
  },
  actionsGrid: {
    gap: spacing.md,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: F.cardBgSoft,
    borderWidth: 1,
    borderColor: 'rgba(230, 180, 103, 0.35)',
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  actionIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(230, 180, 103, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTitle: {
    fontFamily: fonts.sans,
    fontSize: 15,
    fontWeight: '700',
    color: F.cream,
  },
  actionSub: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: F.muted,
  },
});
