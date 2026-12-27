import { useMemo, useRef } from 'react';
import {
  Platform,
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
  StyleSheet,
} from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import {
  CHURCH_INFO,
  buildWhatsAppUrl,
  gerarPixCopiaECola,
  getPixQrCodeUrl,
} from '../lib/churchConfig';
import { AppIcon, Button, useToast } from '../components/ui';
import { colors, spacing, radius, typography, fonts } from '../theme/tokens';

async function copyText(text: string): Promise<boolean> {
  try {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

/**
 * Site Institucional IBPM Carvalho Ramos (Web "/")
 * - Navegação honesta e previsível: links do menu rolam suavemente pelas seções do próprio site.
 * - PIX (QR Code + Copiar Chave + Copia-e-Cola) funciona direto no site, sem jogar o visitante pro WebApp.
 * - O WebApp (/inicio) só abre quando o usuário clica explicitamente em "Abrir App da Igreja".
 * - No App Nativo (Android/iOS): redireciona direto para "/inicio".
 */
export default function InstitutionalLandingPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const scrollRef = useRef<ScrollView>(null);
  const sectionY = useRef<Record<string, number>>({});

  const pixCopiaECola = useMemo(() => gerarPixCopiaECola(), []);
  const qrCodeUrl = useMemo(() => getPixQrCodeUrl(pixCopiaECola), [pixCopiaECola]);

  if (Platform.OS !== 'web') {
    return <Redirect href="/inicio" />;
  }
  // Na arquitetura Opção A (Astro Fachada em ibpm-carvalho-ramos.vercel.app + WebApp em app-ibpmcr.vercel.app),
  // a raiz do WebApp abre direto em /inicio!
  return <Redirect href="/inicio" />;

  function scrollToSection(key: string) {
    const y = sectionY.current[key];
    if (typeof y === 'number' && scrollRef.current) {
      scrollRef.current.scrollTo({ y: Math.max(0, y - 16), animated: true });
    }
  }

  async function copiarChavePix() {
    const ok = await copyText(CHURCH_INFO.pix.chaveExibicao.replace(/\D/g, ''));
    if (ok) showToast('Chave PIX (21 96431-4263) copiada!', 'success');
    else showToast(`Chave PIX: ${CHURCH_INFO.pix.chaveExibicao}`, 'info');
  }

  async function copiarPixBrCode() {
    const ok = await copyText(pixCopiaECola);
    if (ok) showToast('PIX Copia-e-Cola copiado! Cole no app do seu banco.', 'success');
    else showToast('Use o QR Code ou a chave telefone 21 96431-4263.', 'info');
  }

  const recursosApp = [
    {
      titulo: 'Culto ao Vivo, Bíblia & Anotações',
      detalhe: 'Assista aos cultos do YouTube sem sair do app, leia a Bíblia e salve anotações.',
    },
    {
      titulo: 'Cantina Digital & PIX Exato',
      detalhe: 'Veja o cardápio do culto, reserve salgados/bebidas e retire sem fila no balcão.',
    },
    {
      titulo: 'Refúgio Silencioso, Oração & Gabinete',
      detalhe: 'Botões anônimos de socorro em 1 toque, mural de clamor, testemunhos e gabinete pastoral.',
    },
    {
      titulo: 'RCA, Face a Face & Comunidade',
      detalhe: 'Reunião de Corações Ardentes (Segundas 19h30), inscrições, rifas, missões e trilha de batismo.',
    },
  ];

  return (
    <ScrollView ref={scrollRef} style={styles.page} contentContainerStyle={styles.pageContent}>
      {/* NAVEGAÇÃO DO SITE (Âncoras internas claras + 1 botão explícito para o App) */}
      <View style={styles.headerWrap}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <Image
              source={require('../assets/icon.png')}
              style={styles.brandLogo}
              accessibilityLabel="Brasão IBPM Carvalho Ramos"
            />
            <View>
              <Text style={styles.brandName}>{CHURCH_INFO.nomeCurto}</Text>
              <Text style={styles.brandPlace}>Campo Grande, Rio de Janeiro</Text>
            </View>
          </View>

          <View style={styles.navLinks}>
            <TouchableOpacity onPress={() => scrollToSection('quem-somos')} style={styles.navItem}>
              <Text style={styles.navItemText}>Quem Somos</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => scrollToSection('cultos')} style={styles.navItem}>
              <Text style={styles.navItemText}>Cultos &amp; Local</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => scrollToSection('contribuir')} style={styles.navItem}>
              <Text style={styles.navItemText}>Contribuir</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/face-a-face')} style={styles.navItem}>
              <Text style={styles.navItemText}>Face a Face</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/sou-novo')} style={styles.navItem}>
              <Text style={styles.navItemText}>Sou Novo</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/login')} style={styles.navItem}>
              <Text style={styles.navItemText}>Entrar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/inicio')}
              style={styles.navPrimaryBtn}
              accessibilityRole="button"
            >
              <Text style={styles.navPrimaryText}>Abrir App</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* HERO ARQUITETÔNICO AUTÊNTICO */}
      <View style={styles.heroBg}>
        <View style={styles.heroScrim}>
          <View style={styles.heroContainer}>
            <View style={styles.heroContent}>
              <Text style={styles.heroTitle}>
                Uma igreja de{'\n'}
                <Text style={styles.heroTitleItalic}>coração ardente</Text> pela Palavra e pelo Espírito.
              </Text>

              <Text style={styles.heroSubtitle}>
                Igreja Batista Pentecostal Mundial em Carvalho Ramos. Domingo de Celebração, Quarta Profética e comunhão verdadeira para toda a sua família em Campo Grande, RJ.
              </Text>

              <View style={styles.heroActions}>
                <Button
                  label="Planejar minha visita"
                  variant="primary"
                  onPress={() => router.push('/sou-novo')}
                  style={styles.heroBtnPrimary}
                />
                <TouchableOpacity
                  onPress={() => scrollToSection('cultos')}
                  style={styles.heroTextLink}
                  accessibilityRole="button"
                >
                  <Text style={styles.heroTextLinkLabel}>Ver horários e endereço</Text>
                  <AppIcon name="arrow-forward" size={16} color={colors.flameGold} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.heroMetaBar}>
              <View style={styles.heroMetaCell}>
                <Text style={styles.heroMetaLabel}>DOMINGO DE CELEBRAÇÃO</Text>
                <Text style={styles.heroMetaValue}>Todo domingo às 18h</Text>
              </View>
              <View style={styles.heroMetaCell}>
                <Text style={styles.heroMetaLabel}>QUARTA PROFÉTICA</Text>
                <Text style={styles.heroMetaValue}>Toda quarta às 19h30</Text>
              </View>
              <View style={styles.heroMetaCell}>
                <Text style={styles.heroMetaLabel}>TEMPLO SEDE</Text>
                <Text style={styles.heroMetaValue}>Rua Punta Del Este, 18 — Campo Grande, RJ</Text>
              </View>
              <TouchableOpacity
                onPress={() => Linking.openURL(CHURCH_INFO.youtubeUrl)}
                style={styles.heroYoutubeCell}
              >
                <AppIcon name="logo-youtube" size={18} color={colors.flameGold} />
                <Text style={styles.heroYoutubeText}>@ibpmcr</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>

      {/* QUEM SOMOS */}
      <View
        style={styles.lightBand}
        onLayout={(e) => {
          sectionY.current['quem-somos'] = e.nativeEvent.layout.y;
        }}
      >
        <View style={styles.container}>
          <View style={styles.editorialSplit}>
            <View style={styles.editorialLeft}>
              <Text style={styles.editorialQuote}>
                "Não ardia o nosso coração dentro de nós, enquanto Ele nos falava pelo caminho e nos abria as Escrituras?"
              </Text>
              <Text style={styles.editorialRef}>Lucas 24:32</Text>
            </View>

            <View style={styles.editorialRight}>
              <Text style={styles.sectionHeading}>Quem somos</Text>
              <Text style={styles.prose}>
                A Igreja Batista Pentecostal Mundial em Carvalho Ramos nasce do compromisso inegociável com as Escrituras e da dependência viva do Espírito Santo. Mais do que reuniões aos domingos, somos uma família que ora junta, reparte o pão nas células e serve a cidade de Campo Grande com o amor de Cristo.
              </Text>

              <View style={styles.convictionList}>
                <View style={styles.convictionRow}>
                  <Text style={styles.convictionTitle}>Palavra Viva</Text>
                  <Text style={styles.convictionDesc}>
                    Ensino bíblico fiel, claro e aplicável às decisões reais da família e da caminhada cristã.
                  </Text>
                </View>
                <View style={styles.convictionRow}>
                  <Text style={styles.convictionTitle}>Fervor no Espírito</Text>
                  <Text style={styles.convictionDesc}>
                    Uma igreja que busca o avivamento, a oração perseverante e a presença manifesta de Deus.
                  </Text>
                </View>
                <View style={[styles.convictionRow, { borderBottomWidth: 0 }]}>
                  <Text style={styles.convictionTitle}>Comunhão nos Lares</Text>
                  <Text style={styles.convictionDesc}>
                    Cuidado próximo por meio das células e ministérios — ninguém caminha sozinho.
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* HORÁRIOS & ONDE ESTAMOS */}
      <View
        style={styles.parchmentBand}
        onLayout={(e) => {
          sectionY.current['cultos'] = e.nativeEvent.layout.y;
        }}
      >
        <View style={styles.container}>
          <View style={styles.visitSplit}>
            <View style={styles.visitCol}>
              <Text style={styles.sectionHeading}>Venha nos visitar</Text>
              <Text style={styles.prose}>
                {CHURCH_INFO.endereco}
                {'\n'}
                {CHURCH_INFO.cidadeUf}
              </Text>
              <View style={styles.visitActions}>
                <Button
                  label="Abrir no Google Maps"
                  icon="location"
                  variant="navy"
                  onPress={() => Linking.openURL(CHURCH_INFO.googleMapsUrl)}
                />
                <Button
                  label="Falar com a Secretaria"
                  icon="logo-whatsapp"
                  variant="outline"
                  onPress={() =>
                    Linking.openURL(
                      buildWhatsAppUrl(
                        CHURCH_INFO.whatsappSecretaria,
                        'Olá! Visitei o site da IBPM Carvalho Ramos e gostaria de mais informações.'
                      )
                    )
                  }
                />
              </View>
            </View>

            <View style={styles.scheduleCol}>
              {CHURCH_INFO.horariosFixos.map((h, i) => (
                <View
                  key={`${h.dia}-${h.titulo}`}
                  style={[
                    styles.scheduleRow,
                    i === CHURCH_INFO.horariosFixos.length - 1 && { borderBottomWidth: 0 },
                  ]}
                >
                  <Text style={styles.scheduleDay}>{h.dia}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.scheduleName}>{h.titulo}</Text>
                    <Text style={styles.scheduleTime}>{h.horario} · Presencial e YouTube</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>

      {/* SEÇÃO DEDICADA AO APP DA IGREJA (Deixa 100% claro quando o usuário está entrando no App) */}
      <View style={styles.lightBand}>
        <View style={styles.container}>
          <View style={styles.appSplit}>
            <View style={styles.appIntro}>
              <Text style={styles.sectionHeading}>Aplicativo da IBPMCR</Text>
              <Text style={styles.prose}>
                Para o dia a dia dos membros e frequentadores, criamos o WebApp da igreja — funciona direto no navegador do seu celular (Android ou iPhone) sem precisar instalar nada.
              </Text>
              <View style={{ alignSelf: 'flex-start', marginTop: spacing.sm }}>
                <Button
                  label="Abrir WebApp da Igreja"
                  icon="phone-portrait-outline"
                  variant="primary"
                  onPress={() => router.push('/inicio')}
                />
              </View>
            </View>

            <View style={styles.directoryList}>
              {recursosApp.map((item, idx) => (
                <View
                  key={item.titulo}
                  style={[
                    styles.directoryRow,
                    idx === recursosApp.length - 1 && { borderBottomWidth: 0 },
                  ]}
                >
                  <Text style={styles.directoryTitle}>{item.titulo}</Text>
                  <Text style={styles.directoryDetail}>{item.detalhe}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>

      {/* DÍZIMOS & OFERTAS INLINE NO PRÓPRIO SITE (QR Code + Cópia direta sem sair do site!) */}
      <View
        style={styles.givingBand}
        onLayout={(e) => {
          sectionY.current['contribuir'] = e.nativeEvent.layout.y;
        }}
      >
        <View style={styles.container}>
          <View style={styles.givingSplit}>
            <View style={{ flex: 1, minWidth: 260, gap: spacing.md }}>
              <Text style={styles.givingTitle}>Dízimos &amp; Ofertas</Text>
              <Text style={styles.givingVerse}>
                {CHURCH_INFO.pix.versiculoTexto} — {CHURCH_INFO.pix.versiculoRef}
              </Text>
              <View style={styles.givingMeta}>
                <Text style={styles.givingLabel}>CHAVE PIX (TELEFONE)</Text>
                <Text style={styles.givingValue}>{CHURCH_INFO.pix.chaveExibicao}</Text>
                <Text style={[styles.givingLabel, { marginTop: spacing.sm }]}>
                  CNPJ · {CHURCH_INFO.pix.banco.toUpperCase()}
                </Text>
                <Text style={styles.givingValueSmall}>{CHURCH_INFO.cnpj}</Text>
              </View>
              <View style={styles.givingButtons}>
                <Button
                  label="Copiar Chave PIX"
                  icon="copy-outline"
                  variant="white"
                  onPress={copiarChavePix}
                />
                <Button
                  label="PIX Copia-e-Cola"
                  icon="qr-code-outline"
                  variant="primary"
                  onPress={copiarPixBrCode}
                />
              </View>
            </View>

            <View style={styles.qrPanel}>
              <Image
                source={{ uri: qrCodeUrl }}
                style={styles.qrImg}
                accessibilityLabel="QR Code PIX IBPM Carvalho Ramos"
              />
              <Text style={styles.qrCaption}>{CHURCH_INFO.pix.banco}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* RODAPÉ DISCRETO */}
      <View style={styles.footerBand}>
        <View style={styles.footerInner}>
          <Text style={styles.footerCopy}>
            {CHURCH_INFO.nomeCompleto} · CNPJ {CHURCH_INFO.cnpj}
          </Text>
          <View style={styles.footerLinks}>
            <TouchableOpacity onPress={() => Linking.openURL(CHURCH_INFO.youtubeUrl)}>
              <Text style={styles.footerLink}>YouTube</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => Linking.openURL(CHURCH_INFO.instagramUrl)}>
              <Text style={styles.footerLink}>Instagram</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/inicio')}>
              <Text style={styles.footerLink}>WebApp</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/cantina')}>
              <Text style={styles.footerLink}>Cantina</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/privacidade')}>
              <Text style={styles.footerLink}>Privacidade</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/admin')}>
              <Text style={styles.footerLink}>Admin</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  pageContent: {
    flexGrow: 1,
  },
  headerWrap: {
    backgroundColor: colors.navyDark,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    alignItems: 'center',
  },
  header: {
    width: '100%',
    maxWidth: 1120,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  brandLogo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
  },
  brandName: {
    fontFamily: fonts.sans,
    color: colors.textInverse,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  brandPlace: {
    fontFamily: fonts.sans,
    color: colors.textInverseSoft,
    fontSize: 11,
  },
  navLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  navItem: {
    paddingVertical: 6,
  },
  navItemText: {
    fontFamily: fonts.sans,
    color: colors.textInverseSoft,
    fontSize: 13,
    fontWeight: '500',
  },
  navPrimaryBtn: {
    backgroundColor: colors.heartRed,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radius.md,
  },
  navPrimaryText: {
    fontFamily: fonts.sans,
    color: colors.textInverse,
    fontSize: 13,
    fontWeight: '600',
  },
  heroBg: {
    width: '100%',
    backgroundColor: colors.navyDark,
  },
  heroScrim: {
    backgroundColor: colors.navyDark,
    paddingHorizontal: spacing.lg,
    paddingTop: 72,
    paddingBottom: 36,
    alignItems: 'center',
  },
  heroContainer: {
    width: '100%',
    maxWidth: 1120,
    gap: 56,
  },
  heroContent: {
    maxWidth: 680,
    gap: spacing.lg,
  },
  heroTitle: {
    fontFamily: fonts.serif,
    color: colors.textInverse,
    fontSize: 52,
    lineHeight: 58,
    fontWeight: '600',
    letterSpacing: -0.5,
  },
  heroTitleItalic: {
    fontStyle: 'italic',
    color: colors.flameGold,
  },
  heroSubtitle: {
    fontFamily: fonts.sans,
    color: '#DFDBD4',
    fontSize: 16,
    lineHeight: 26,
    maxWidth: 560,
  },
  heroActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.lg,
    marginTop: spacing.xs,
  },
  heroBtnPrimary: {
    paddingHorizontal: 26,
    paddingVertical: 14,
  },
  heroTextLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
  },
  heroTextLinkLabel: {
    fontFamily: fonts.sans,
    color: colors.textInverse,
    fontSize: 14,
    fontWeight: '600',
  },
  heroMetaBar: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.14)',
    paddingTop: spacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
  },
  heroMetaCell: {
    gap: 3,
  },
  heroMetaLabel: {
    fontFamily: fonts.sans,
    color: colors.flameGold,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.2,
  },
  heroMetaValue: {
    fontFamily: fonts.sans,
    color: colors.textInverse,
    fontSize: 14,
    fontWeight: '500',
  },
  heroYoutubeCell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heroYoutubeText: {
    fontFamily: fonts.sans,
    color: colors.textInverse,
    fontSize: 14,
    fontWeight: '600',
  },
  lightBand: {
    width: '100%',
    backgroundColor: colors.bg,
  },
  container: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: 64,
  },
  editorialSplit: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 48,
    alignItems: 'flex-start',
  },
  editorialLeft: {
    flex: 1,
    minWidth: 260,
    gap: spacing.md,
  },
  editorialQuote: {
    fontFamily: fonts.serif,
    fontStyle: 'italic',
    fontSize: 28,
    lineHeight: 38,
    color: colors.textPrimary,
  },
  editorialRef: {
    fontFamily: fonts.sans,
    fontSize: 13,
    fontWeight: '600',
    color: colors.heartRed,
    letterSpacing: 0.4,
  },
  editorialRight: {
    flex: 1.35,
    minWidth: 280,
    gap: spacing.lg,
  },
  sectionHeading: {
    fontFamily: fonts.serif,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '600',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  prose: {
    ...typography.body,
    color: colors.textSecondary,
    maxWidth: 620,
  },
  convictionList: {
    marginTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  convictionRow: {
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 4,
  },
  convictionTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  convictionDesc: {
    ...typography.body,
    color: colors.textSecondary,
  },
  parchmentBand: {
    backgroundColor: colors.surfaceAlt,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  visitSplit: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 48,
    alignItems: 'flex-start',
  },
  visitCol: {
    flex: 1,
    minWidth: 280,
    gap: spacing.md,
  },
  visitActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  scheduleCol: {
    flex: 1,
    minWidth: 280,
    borderTopWidth: 1,
    borderTopColor: colors.borderStrong,
  },
  scheduleRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
    alignItems: 'baseline',
  },
  scheduleDay: {
    fontFamily: fonts.sans,
    fontSize: 12,
    fontWeight: '700',
    color: colors.heartRed,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    width: 110,
  },
  scheduleName: {
    fontFamily: fonts.serif,
    fontSize: 21,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  scheduleTime: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  appSplit: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 48,
    alignItems: 'flex-start',
  },
  appIntro: {
    flex: 1,
    minWidth: 260,
    gap: spacing.md,
  },
  directoryList: {
    flex: 1.3,
    minWidth: 280,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  directoryRow: {
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 4,
  },
  directoryTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  directoryDetail: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  givingBand: {
    backgroundColor: colors.navyDark,
  },
  givingSplit: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 40,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  givingTitle: {
    fontFamily: fonts.serif,
    fontSize: 36,
    lineHeight: 42,
    fontWeight: '600',
    color: colors.textInverse,
  },
  givingVerse: {
    fontFamily: fonts.serif,
    fontStyle: 'italic',
    fontSize: 18,
    lineHeight: 28,
    color: colors.textInverseSoft,
    maxWidth: 540,
  },
  givingMeta: {
    gap: 2,
    marginTop: spacing.xs,
  },
  givingLabel: {
    fontFamily: fonts.sans,
    fontSize: 10,
    fontWeight: '600',
    color: colors.flameGold,
    letterSpacing: 1.1,
  },
  givingValue: {
    fontFamily: fonts.sans,
    fontSize: 24,
    fontWeight: '700',
    color: colors.textInverse,
    letterSpacing: 0.4,
  },
  givingValueSmall: {
    fontFamily: fonts.sans,
    fontSize: 16,
    fontWeight: '600',
    color: colors.textInverse,
  },
  givingButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  qrPanel: {
    backgroundColor: '#FFFFFF',
    padding: spacing.md,
    borderRadius: radius.lg,
    alignItems: 'center',
    gap: 6,
  },
  qrImg: {
    width: 168,
    height: 168,
  },
  qrCaption: {
    fontFamily: fonts.sans,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  footerBand: {
    backgroundColor: '#0E0C0A',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  footerInner: {
    width: '100%',
    maxWidth: 1120,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  footerCopy: {
    fontFamily: fonts.sans,
    color: colors.textInverseSoft,
    fontSize: 12,
  },
  footerLinks: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  footerLink: {
    fontFamily: fonts.sans,
    color: colors.textInverse,
    fontSize: 12,
    fontWeight: '600',
  },
});
