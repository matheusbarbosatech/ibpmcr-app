import { useEffect, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { CHURCH_INFO, FACE_A_FACE_EVENT, buildWhatsAppUrl } from '../../lib/churchConfig';
import {
  AppIcon,
  ScreenContainer,
  Card,
  Badge,
  Button,
  SkeletonCard,
  EmptyState,
  ErrorState,
} from '../../components/ui';
import { colors, spacing, radius, typography, fonts } from '../../theme/tokens';

interface Aviso {
  id: string;
  titulo: string;
  descricao: string;
  destaque?: boolean;
  criado_em?: string;
}

export default function InicioScreen() {
  const router = useRouter();
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cfg, setCfg] = useState<{
    culto_ao_vivo?: boolean;
    titulo_culto_destaque?: string;
    versiculo_dia_texto?: string;
    versiculo_dia_ref?: string;
    devocional_reflexao?: string;
  } | null>(null);

  const carregarAvisos = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [resAvisos, resCfg] = await Promise.all([
      supabase
        .from('avisos')
        .select('*')
        .order('destaque', { ascending: false })
        .order('criado_em', { ascending: false }),
      supabase.from('configuracoes_igreja').select('*').eq('id', 1).maybeSingle(),
    ]);

    if (resAvisos.error) {
      setError(resAvisos.error.message);
    } else {
      setAvisos(resAvisos.data || []);
    }
    if (resCfg.data) {
      setCfg(resCfg.data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    carregarAvisos();
  }, [carregarAvisos]);

  const versiculoTexto = cfg?.versiculo_dia_texto || CHURCH_INFO.pix.versiculoTexto;
  const versiculoRef = cfg?.versiculo_dia_ref || CHURCH_INFO.pix.versiculoRef;

  function compartilharVersiculo() {
    const msg = `✨ *Palavra do Dia — IBPM Carvalho Ramos*\n\n${versiculoTexto}\n— ${versiculoRef}\n\nConheça nossa igreja: ${CHURCH_INFO.youtubeUrl}`;
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  }

  return (
    <ScreenContainer>
      <View style={styles.hero}>
        <View style={styles.heroTopRow}>
          <View style={styles.livePill}>
            <View style={styles.liveDot} />
            <Text style={styles.livePillText}>
              {cfg?.culto_ao_vivo
                ? 'CULTO AO VIVO AGORA • @IBPMCR'
                : `YOUTUBE OFICIAL • ${CHURCH_INFO.youtubeHandle.toUpperCase()}`}
            </Text>
          </View>
        </View>

        <Text style={styles.heroTitle}>
          {cfg?.titulo_culto_destaque || 'Domingo de Celebração & Quarta Profética'}
        </Text>
        <Text style={styles.heroSub}>
          Domingo às 18h e Quarta às 19h30 • Assista com anotações da pregação direto no app.
        </Text>

        <View style={styles.heroActions}>
          <Button
            label="Assistir & Anotar"
            icon="logo-youtube"
            variant="primary"
            onPress={() => router.push('/cultos')}
            style={{ flex: 1 }}
          />
          <Button
            label="Instagram"
            icon="logo-instagram"
            variant="white"
            onPress={() => Linking.openURL(CHURCH_INFO.instagramUrl)}
          />
        </View>
      </View>

      <View style={styles.quickGrid}>
        <TouchableOpacity
          style={styles.quickBtn}
          onPress={() => router.push('/biblia')}
          accessibilityRole="button"
        >
          <View style={styles.quickIconBox}>
            <AppIcon name="book-outline" size={19} color={colors.navy} />
          </View>
          <Text style={styles.quickLabel}>Bíblia</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickBtn}
          onPress={() => router.push('/cultos')}
          accessibilityRole="button"
        >
          <View style={styles.quickIconBox}>
            <AppIcon name="logo-youtube" size={19} color={colors.heartRed} />
          </View>
          <Text style={styles.quickLabel}>Cultos</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickBtn}
          onPress={() => router.push('/perfil')}
          accessibilityRole="button"
        >
          <View style={styles.quickIconBox}>
            <AppIcon name="qr-code-outline" size={19} color={colors.flameText} />
          </View>
          <Text style={styles.quickLabel}>PIX</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickBtn}
          onPress={() => router.push('/sou-novo')}
          accessibilityRole="button"
        >
          <View style={styles.quickIconBox}>
            <AppIcon name="hand-left" size={19} color={colors.navy} />
          </View>
          <Text style={styles.quickLabel}>Sou Novo</Text>
        </TouchableOpacity>
      </View>

      {/* DESTAQUE EVENTO: FACE A FACE (Identidade oficial #1E0A02 + #E6B467) */}
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={() => router.push('/face-a-face')}
        style={styles.faceBanner}
        accessibilityRole="button"
      >
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.faceOverline}>EVENTO ESPECIAL • IBPMCR</Text>
          <Text style={styles.faceTitle}>{FACE_A_FACE_EVENT.titulo}</Text>
          <Text style={styles.faceSub}>
            {FACE_A_FACE_EVENT.subtitulo} • Inscrições abertas ({FACE_A_FACE_EVENT.valorTexto})
          </Text>
        </View>
        <View style={styles.faceCta}>
          <Text style={styles.faceCtaText}>Acessar</Text>
          <AppIcon name="arrow-forward" size={14} color={FACE_A_FACE_EVENT.colors.bg} />
        </View>
      </TouchableOpacity>

      <Card style={styles.verseCard}>
        <View style={styles.rowBetween}>
          <Badge label="Palavra do Dia" tone="gold" />
          <TouchableOpacity onPress={compartilharVersiculo} style={styles.shareLink}>
            <AppIcon name="share-social-outline" size={16} color={colors.navy} />
            <Text style={styles.shareLinkText}>Compartilhar</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.verseQuote}>{versiculoTexto}</Text>
        <Text style={styles.verseRef}>— {versiculoRef}</Text>
        {cfg?.devocional_reflexao ? (
          <Text style={styles.avisoDesc}>{cfg.devocional_reflexao}</Text>
        ) : null}
      </Card>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Avisos da Semana</Text>
        <TouchableOpacity onPress={carregarAvisos}>
          <Text style={styles.sectionLink}>Atualizar</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <>
          <SkeletonCard lines={2} />
          <SkeletonCard lines={2} />
        </>
      ) : error ? (
        <ErrorState message={error} onRetry={carregarAvisos} />
      ) : avisos.length === 0 ? (
        <EmptyState
          icon="megaphone-outline"
          title="Nenhum aviso publicado"
          description="Os novos avisos da IBPM Carvalho Ramos aparecerão aqui assim que forem publicados."
        />
      ) : (
        <View style={{ gap: spacing.md }}>
          {avisos.map((a) => (
            <Card key={a.id} style={a.destaque ? styles.destaqueCard : undefined}>
              <View style={styles.rowBetween}>
                <Text style={styles.avisoTitle}>{a.titulo}</Text>
                {a.destaque ? <Badge label="Destaque" tone="red" /> : null}
              </View>
              <Text style={styles.avisoDesc}>{a.descricao}</Text>
            </Card>
          ))}
        </View>
      )}

      <Card style={styles.locationCard}>
        <Badge label="Venha nos visitar" tone="blue" />
        <Text style={styles.avisoTitle}>{CHURCH_INFO.nomeCompleto}</Text>
        <Text style={styles.avisoDesc}>
          {CHURCH_INFO.endereco}
          {'\n'}
          {CHURCH_INFO.cidadeUf}
        </Text>
        <View style={styles.heroActions}>
          <Button
            label="Abrir no Google Maps"
            icon="location"
            variant="navy"
            onPress={() => Linking.openURL(CHURCH_INFO.googleMapsUrl)}
            style={{ flex: 1 }}
          />
          <Button
            label="Falar no WhatsApp"
            icon="logo-whatsapp"
            variant="whatsapp"
            onPress={() =>
              Linking.openURL(
                buildWhatsAppUrl(
                  CHURCH_INFO.whatsappSecretaria,
                  'Olá! Vim pelo aplicativo da IBPM Carvalho Ramos e gostaria de mais informações.'
                )
              )
            }
          />
        </View>
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.navyDark,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.md,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(201, 150, 59, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(201, 150, 59, 0.42)',
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.heartRed,
  },
  livePillText: {
    color: '#F5EFE2',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  heroTitle: {
    ...typography.display,
    fontFamily: fonts.serif,
    color: colors.textInverse,
  },
  heroSub: {
    ...typography.body,
    color: colors.textInverseSoft,
  },
  heroActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  quickGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  quickBtn: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    gap: spacing.sm,
  },
  quickIconBox: {
    width: 38,
    height: 38,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  verseCard: {
    backgroundColor: '#FFFDF9',
  },
  verseQuote: {
    fontFamily: fonts.serif,
    fontSize: 17,
    lineHeight: 26,
    color: colors.textPrimary,
    fontStyle: 'italic',
  },
  verseRef: {
    ...typography.caption,
    color: colors.navy,
    fontWeight: '700',
  },
  shareLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  shareLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.navy,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  sectionTitle: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  sectionLink: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.cyanGlow,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  destaqueCard: {
    borderColor: colors.cyanGlow,
    borderWidth: 1.5,
  },
  avisoTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    flex: 1,
  },
  avisoDesc: {
    ...typography.body,
    color: colors.textSecondary,
  },
  locationCard: {
    backgroundColor: '#F8FAFC',
  },
  faceBanner: {
    backgroundColor: FACE_A_FACE_EVENT.colors.bg,
    borderWidth: 1,
    borderColor: 'rgba(230, 180, 103, 0.45)',
    borderRadius: radius.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  faceOverline: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    color: FACE_A_FACE_EVENT.colors.gold,
  },
  faceTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    fontWeight: '700',
    color: FACE_A_FACE_EVENT.colors.gold,
    letterSpacing: 1.2,
  },
  faceSub: {
    fontSize: 13,
    color: FACE_A_FACE_EVENT.colors.cream,
  },
  faceCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: FACE_A_FACE_EVENT.colors.gold,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.md,
  },
  faceCtaText: {
    fontSize: 12,
    fontWeight: '700',
    color: FACE_A_FACE_EVENT.colors.bg,
  },
});
