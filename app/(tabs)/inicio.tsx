import { useEffect, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { CHURCH_INFO, FACE_A_FACE_EVENT, buildWhatsAppUrl } from '../../lib/churchConfig';
import { loadGameProgress, GameProgress, DEFAULT_PROGRESS } from '../../lib/gameProgress';
import { OnboardingModal } from '../../components/OnboardingModal';
import {
  AppIcon,
  ScreenContainer,
  Card,
  Badge,
  Button,
  SkeletonCard,
  EmptyState,
  ErrorState,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius, typography, fonts } from '../../theme/tokens';

interface Aviso {
  id: string;
  titulo: string;
  descricao: string;
  destaque?: boolean;
  criado_em?: string;
}

interface EnqueteItem {
  id: string;
  titulo: string;
  descricao: string;
  opcoes: string[];
}

const DEFAULT_ENQUETE: EnqueteItem = {
  id: 'default-18-anos-2027',
  titulo: 'Confraternização de 18 Anos da IBPMCR (2027)',
  descricao:
    'Em 2027 completamos 18 anos! O Pr. Anderson quer ouvir a igreja sobre a confraternização de 3 dias em sítio (nov/dez 2027).',
  opcoes: [
    'Sim! Quero ir os 3 dias com minha família',
    'Quero ir passar 1 dia (sábado ou domingo)',
    'Ainda vou confirmar minha escala de trabalho',
    'Prefiro celebração no templo',
  ],
};

export default function InicioScreen() {
  const router = useRouter();
  const { showToast } = useToast();

  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cfg, setCfg] = useState<{
    culto_ao_vivo?: boolean;
    titulo_culto_destaque?: string;
    versiculo_dia_texto?: string;
    versiculo_dia_ref?: string;
    devocional_reflexao?: string;
    cantina_aberta?: boolean;
    cantina_departamento?: string;
    alerta_urgente?: string;
  } | null>(null);

  const [enquete, setEnquete] = useState<EnqueteItem>(DEFAULT_ENQUETE);
  const [votoSelecionado, setVotoSelecionado] = useState<number | null>(null);
  const [contagemVotos, setContagemVotos] = useState<number[]>([18, 9, 5, 2]);
  const [showGrade, setShowGrade] = useState(false);
  const [gameProg, setGameProg] = useState<GameProgress>(DEFAULT_PROGRESS);

  useEffect(() => {
    loadGameProgress().then(setGameProg);
  }, []);

  const carregarAvisos = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [resAvisos, resCfg, resEnq] = await Promise.all([
      supabase
        .from('avisos')
        .select('*')
        .order('destaque', { ascending: false })
        .order('criado_em', { ascending: false }),
      supabase.from('configuracoes_igreja').select('*').eq('id', 1).maybeSingle(),
      supabase.from('enquetes').select('*').eq('ativa', true).order('criado_em', { ascending: false }).limit(1),
    ]);

    if (resAvisos.error) setError(resAvisos.error.message);
    else setAvisos(resAvisos.data || []);

    if (resCfg.data) setCfg(resCfg.data);

    if (!resEnq.error && resEnq.data && resEnq.data.length > 0) {
      const e = resEnq.data[0];
      const ops: string[] = Array.isArray(e.opcoes) ? e.opcoes : DEFAULT_ENQUETE.opcoes;
      setEnquete({
        id: String(e.id),
        titulo: e.titulo,
        descricao: e.descricao || '',
        opcoes: ops,
      });
      const resVotos = await supabase.from('enquete_votos').select('opcao_idx').eq('enquete_id', e.id);
      if (!resVotos.error && resVotos.data) {
        const counts = ops.map(() => 0);
        resVotos.data.forEach((v: any) => {
          if (typeof v.opcao_idx === 'number' && counts[v.opcao_idx] !== undefined) {
            counts[v.opcao_idx] += 1;
          }
        });
        setContagemVotos(counts);
      }
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    carregarAvisos();
  }, [carregarAvisos]);

  useEffect(() => {
    AsyncStorage.getItem(`ibpmcr_voto_${enquete.id}`)
      .then((val) => {
        if (val !== null) setVotoSelecionado(Number(val));
      })
      .catch(() => {});
  }, [enquete.id]);

  async function votarEnquete(idx: number) {
    if (votoSelecionado !== null) {
      showToast('Seu voto nesta enquete já foi registrado!', 'info');
      return;
    }
    setVotoSelecionado(idx);
    setContagemVotos((prev) => prev.map((c, i) => (i === idx ? c + 1 : c)));
    try {
      await AsyncStorage.setItem(`ibpmcr_voto_${enquete.id}`, String(idx));
    } catch {}

    if (enquete.id !== DEFAULT_ENQUETE.id) {
      const voterKey = `v-${Date.now()}-${Math.floor(Math.random() * 9999)}`;
      await supabase.from('enquete_votos').insert({
        enquete_id: enquete.id,
        opcao_idx: idx,
        voter_key: voterKey,
      });
    }
    showToast('Voto registrado! Obrigado por participar das decisões da igreja.', 'success');
  }

  const versiculoTexto = cfg?.versiculo_dia_texto || CHURCH_INFO.pix.versiculoTexto;
  const versiculoRef = cfg?.versiculo_dia_ref || CHURCH_INFO.pix.versiculoRef;
  const cantinaAberta = cfg?.cantina_aberta !== false;
  const cantinaDepto = cfg?.cantina_departamento || 'Departamento Infantil';
  const totalVotos = contagemVotos.reduce((a, b) => a + b, 0) || 1;

  function compartilharVersiculo() {
    const msg = `✨ *Palavra do Dia — IBPM Carvalho Ramos*\n\n${versiculoTexto}\n— ${versiculoRef}\n\n${CHURCH_INFO.saudacao}\n${CHURCH_INFO.youtubeUrl}`;
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  }

  return (
    <ScreenContainer>
      <OnboardingModal />

      {/* ALERTA URGENTE OPCIONAL (Ex: chuva forte / mudança de horário) */}
      {cfg?.alerta_urgente ? (
        <View style={styles.alertBanner}>
          <AppIcon name="megaphone-outline" size={18} color={colors.textInverse} />
          <Text style={styles.alertText}>{cfg.alerta_urgente}</Text>
        </View>
      ) : null}

      {/* HERO PRINCIPAL */}
      <View style={styles.hero}>
        <View style={styles.heroTopRow}>
          <View style={styles.livePill}>
            <View style={styles.liveDot} />
            <Text style={styles.livePillText}>
              {cfg?.culto_ao_vivo
                ? 'CULTO AO VIVO AGORA • @IBPMCR'
                : `IBPM CARVALHO RAMOS • ${CHURCH_INFO.youtubeHandle.toUpperCase()}`}
            </Text>
          </View>
        </View>

        <Text style={styles.heroTitle}>
          {cfg?.titulo_culto_destaque || 'Domingo de Celebração & Quarta Profética'}
        </Text>
        <Text style={styles.heroSub}>
          {CHURCH_INFO.saudacao} • Domingo às 18h (LIBRAS), EBD às 09h, Quarta às 08h e 19h30, RCA Segunda às 19h30.
        </Text>

        <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
          <Button
            label="Assistir no IBPMCR Play"
            icon="play-circle"
            variant="primary"
            onPress={() => router.push('/videos')}
          />
          <View style={styles.heroActions}>
            <Button
              label="Modo Culto"
              icon="flame"
              variant="white"
              onPress={() => router.push('/modo-culto')}
              style={{ flex: 1 }}
            />
            <Button
              label="Sou Novo"
              icon="hand-left"
              variant="white"
              onPress={() => router.push('/sou-novo')}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>

      {/* CARD DESTAQUE: DESAFIO BÍBLICO DO DIA (ADULTOS + SALINHA KIDS) */}
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={() => router.push('/jogos')}
        style={styles.gameBanner}
        accessibilityRole="button"
      >
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.gameOverline}>
            IBPMCR JOGOS • OFENSIVA 🔥 {gameProg.streak} DIAS · ⚡ {gameProg.xp} XP
          </Text>
          <Text style={styles.gameTitle}>Desafio Bíblico do Dia + Salinha Kids</Text>
          <Text style={styles.gameSub}>
            Termo Bíblico, Conexões, Quiz das RCAs e jogos seguros para crianças (3–10 anos).
          </Text>
        </View>
        <View style={styles.gameCta}>
          <Text style={styles.cantinaCtaText}>Jogar</Text>
          <AppIcon name="arrow-forward" size={14} color={colors.textInverse} />
        </View>
      </TouchableOpacity>

      {/* ATALHOS RÁPIDOS (8 AÇÕES ESSENCIAIS EM 2 LINHAS LIMPAS) */}
      <View style={styles.quickGrid}>
        <TouchableOpacity style={styles.quickBtn} onPress={() => router.push('/modo-culto')}>
          <View style={styles.quickIconBox}>
            <AppIcon name="flame" size={19} color={colors.heartRed} />
          </View>
          <Text style={styles.quickLabel}>Modo Culto</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.quickBtn} onPress={() => router.push('/checkin-kids')}>
          <View style={styles.quickIconBox}>
            <AppIcon name="shield-checkmark-outline" size={19} color={colors.success} />
          </View>
          <Text style={styles.quickLabel}>Check-in Kids</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.quickBtn} onPress={() => router.push('/louvor')}>
          <View style={styles.quickIconBox}>
            <AppIcon name="musical-notes-outline" size={19} color={colors.flameText} />
          </View>
          <Text style={styles.quickLabel}>Louvor</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.quickBtn} onPress={() => router.push('/devocional')}>
          <View style={styles.quickIconBox}>
            <AppIcon name="sparkles-outline" size={19} color={colors.navy} />
          </View>
          <Text style={styles.quickLabel}>Devocional</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.quickGrid}>
        <TouchableOpacity style={styles.quickBtn} onPress={() => router.push('/biblia')}>
          <View style={styles.quickIconBox}>
            <AppIcon name="book-outline" size={19} color={colors.navy} />
          </View>
          <Text style={styles.quickLabel}>Bíblia</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.quickBtn} onPress={() => router.push('/cantina')}>
          <View style={styles.quickIconBox}>
            <AppIcon name="restaurant-outline" size={19} color={colors.heartRed} />
          </View>
          <Text style={styles.quickLabel}>Cantina</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.quickBtn} onPress={() => router.push('/escalas')}>
          <View style={styles.quickIconBox}>
            <AppIcon name="clipboard-outline" size={19} color={colors.flameText} />
          </View>
          <Text style={styles.quickLabel}>Escalas</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.quickBtn} onPress={() => router.push('/perfil')}>
          <View style={styles.quickIconBox}>
            <AppIcon name="qr-code-outline" size={19} color={colors.navy} />
          </View>
          <Text style={styles.quickLabel}>PIX</Text>
        </TouchableOpacity>
      </View>

      {/* BANNER CANTINA DE HOJE (72,6% DOS CULTOS DE 2026!) */}
      {cantinaAberta ? (
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => router.push('/cantina')}
          style={styles.cantinaBanner}
          accessibilityRole="button"
        >
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.cantinaOverline}>CANTINA DE HOJE • RENDA: {cantinaDepto.toUpperCase()}</Text>
            <Text style={styles.cantinaTitle}>Combo Salgado + Refri • R$ 8,00</Text>
            <Text style={styles.cantinaSub}>
              Coxinha, bolinho de aipim, empadão, mini pizza, quentinha R$ 12 — reserve agora e retire sem fila!
            </Text>
          </View>
          <View style={styles.cantinaCta}>
            <Text style={styles.cantinaCtaText}>Pedir</Text>
            <AppIcon name="arrow-forward" size={14} color={colors.textInverse} />
          </View>
        </TouchableOpacity>
      ) : null}

      {/* BANNER LOJINHA, MATERIAL EBD & BAZAR SOLIDÁRIO */}
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={() => router.push('/loja')}
        style={styles.cantinaBanner}
        accessibilityRole="button"
      >
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.cantinaOverline}>LOJINHA, EBD &amp; BAZAR • RETIRADA NO TEMPLO</Text>
          <Text style={styles.cantinaTitle}>Camisas, Revistas EBD &amp; Bazar Solidário</Text>
          <Text style={styles.cantinaSub}>
            Escolha tamanho, reserve com PIX taxa zero e abençoe Missões Piauí, Salinha Kids e Ação Social.
          </Text>
        </View>
        <View style={[styles.cantinaCta, { backgroundColor: colors.navyDark }]}>
          <Text style={styles.cantinaCtaText}>Ver Loja</Text>
          <AppIcon name="bag-handle-outline" size={14} color={colors.textInverse} />
        </View>
      </TouchableOpacity>

      {/* DESTAQUE EVENTO: FACE A FACE */}
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={() => router.push('/face-a-face')}
        style={styles.faceBanner}
        accessibilityRole="button"
      >
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.faceOverline}>ENCONTRO COM DEUS • SÍTIO PENIEL</Text>
          <Text style={styles.faceTitle}>{FACE_A_FACE_EVENT.titulo}</Text>
          <Text style={styles.faceSub}>
            {FACE_A_FACE_EVENT.subtitulo} • Encontrista, Trabalhador ou Apadrinhamento
          </Text>
        </View>
        <View style={styles.faceCta}>
          <Text style={styles.faceCtaText}>Acessar</Text>
          <AppIcon name="arrow-forward" size={14} color={FACE_A_FACE_EVENT.colors.bg} />
        </View>
      </TouchableOpacity>

      {/* PALAVRA DO DIA */}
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
        <Button
          label="Abrir Devocional de 3 Min & Trilha 7 Dias"
          icon="book-outline"
          variant="outline"
          onPress={() => router.push('/devocional')}
        />
      </Card>

      {/* ENQUETE OFICIAL DA IGREJA (GOVERNANÇA PARTICIPATIVA) */}
      <Card>
        <View style={styles.rowBetween}>
          <Badge label="Enquete Oficial" tone="red" />
          <Text style={styles.voteMeta}>{totalVotos} votos</Text>
        </View>
        <Text style={styles.avisoTitle}>{enquete.titulo}</Text>
        {enquete.descricao ? <Text style={styles.avisoDesc}>{enquete.descricao}</Text> : null}

        <View style={{ gap: spacing.xs, marginTop: 4 }}>
          {enquete.opcoes.map((opt, idx) => {
            const pct = Math.round(((contagemVotos[idx] || 0) / totalVotos) * 100);
            const chosen = votoSelecionado === idx;
            return (
              <TouchableOpacity
                key={opt}
                onPress={() => votarEnquete(idx)}
                style={[styles.pollOption, chosen && styles.pollOptionChosen]}
              >
                <View style={styles.rowBetween}>
                  <Text style={[styles.pollOptText, chosen && { color: colors.heartRed, fontWeight: '700' }]}>
                    {chosen ? '✓ ' : ''}
                    {opt}
                  </Text>
                  {votoSelecionado !== null ? <Text style={styles.pollPct}>{pct}%</Text> : null}
                </View>
                {votoSelecionado !== null ? (
                  <View style={styles.pollBarBg}>
                    <View style={[styles.pollBarFill, { width: `${pct}%` }]} />
                  </View>
                ) : null}
              </TouchableOpacity>
            );
          })}
        </View>
      </Card>

      {/* AVISOS DA SEMANA */}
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

      {/* GRADE SEMANAL COMPLETA + NOSSA HISTÓRIA (2009–2027) */}
      <Card>
        <View style={styles.rowBetween}>
          <Badge label="Grade Semanal Real • IBPMCR" tone="gold" />
          <TouchableOpacity onPress={() => setShowGrade(!showGrade)}>
            <Text style={styles.sectionLink}>{showGrade ? 'Recolher' : 'Ver todos (7)'}</Text>
          </TouchableOpacity>
        </View>
        {(showGrade ? CHURCH_INFO.horariosFixos : CHURCH_INFO.horariosFixos.slice(0, 4)).map((h) => (
          <View key={`${h.dia}-${h.horario}`} style={styles.gradeRow}>
            <Text style={styles.gradeDay}>
              {h.dia} • {h.horario}
            </Text>
            <Text style={styles.gradeTitle}>{h.titulo}</Text>
          </View>
        ))}
      </Card>

      <Card style={styles.historyCard}>
        <Badge label={`Nossa História • Desde ${CHURCH_INFO.historia.fundacao}`} tone="blue" />
        <Text style={styles.avisoTitle}>Rumo aos 18 Anos em 2027</Text>
        {CHURCH_INFO.historia.marcos.map((m) => (
          <Text key={m} style={styles.avisoDesc}>
            • {m}
          </Text>
        ))}
      </Card>

      {/* LOCALIZAÇÃO & CONTATO */}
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
            label="Abrir no Maps"
            icon="location"
            variant="navy"
            onPress={() => Linking.openURL(CHURCH_INFO.googleMapsUrl)}
            style={{ flex: 1 }}
          />
          <Button
            label="WhatsApp"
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
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.heartRed,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  alertText: { flex: 1, color: colors.textInverse, fontSize: 13, fontWeight: '700' },
  hero: {
    backgroundColor: colors.navyDark,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.md,
  },
  heroTopRow: { flexDirection: 'row', alignItems: 'center' },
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
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.heartRed },
  livePillText: { color: '#F5EFE2', fontSize: 10, fontWeight: '700', letterSpacing: 0.9 },
  heroTitle: { ...typography.display, fontFamily: fonts.serif, color: colors.textInverse },
  heroSub: { ...typography.body, color: colors.textInverseSoft },
  heroActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs },
  quickGrid: { flexDirection: 'row', gap: spacing.sm },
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
  quickLabel: { fontSize: 11, fontWeight: '700', color: colors.textPrimary, textAlign: 'center' },
  gameBanner: {
    backgroundColor: colors.flameSoft,
    borderWidth: 1.5,
    borderColor: colors.flameGold,
    borderRadius: radius.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  gameOverline: { fontSize: 10, fontWeight: '800', letterSpacing: 0.8, color: colors.flameText },
  gameTitle: { fontFamily: fonts.serif, fontSize: 20, fontWeight: '700', color: colors.textPrimary },
  gameSub: { fontSize: 12, color: colors.textSecondary, lineHeight: 18 },
  gameCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.navyDark,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: radius.md,
  },
  cantinaBanner: {
    backgroundColor: '#FFFDF9',
    borderWidth: 1.5,
    borderColor: colors.heartRed,
    borderRadius: radius.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  cantinaOverline: { fontSize: 10, fontWeight: '800', letterSpacing: 0.8, color: colors.heartRed },
  cantinaTitle: { fontFamily: fonts.serif, fontSize: 20, fontWeight: '700', color: colors.textPrimary },
  cantinaSub: { fontSize: 12, color: colors.textSecondary, lineHeight: 18 },
  cantinaCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.heartRed,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: radius.md,
  },
  cantinaCtaText: { fontSize: 12, fontWeight: '700', color: colors.textInverse },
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
  faceOverline: { fontSize: 10, fontWeight: '700', letterSpacing: 1, color: FACE_A_FACE_EVENT.colors.gold },
  faceTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    fontWeight: '700',
    color: FACE_A_FACE_EVENT.colors.gold,
    letterSpacing: 1.2,
  },
  faceSub: { fontSize: 12, color: FACE_A_FACE_EVENT.colors.cream },
  faceCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: FACE_A_FACE_EVENT.colors.gold,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.md,
  },
  faceCtaText: { fontSize: 12, fontWeight: '700', color: FACE_A_FACE_EVENT.colors.bg },
  verseCard: { backgroundColor: '#FFFDF9' },
  verseQuote: {
    fontFamily: fonts.serif,
    fontSize: 17,
    lineHeight: 26,
    color: colors.textPrimary,
    fontStyle: 'italic',
  },
  verseRef: { ...typography.caption, color: colors.navy, fontWeight: '700' },
  shareLink: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  shareLinkText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  voteMeta: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  pollOption: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    padding: spacing.md,
    backgroundColor: colors.surfaceAlt,
    gap: 6,
  },
  pollOptionChosen: { borderColor: colors.heartRed, backgroundColor: '#FFF5F5' },
  pollOptText: { fontSize: 13, fontWeight: '600', color: colors.textPrimary, flex: 1 },
  pollPct: { fontSize: 12, fontWeight: '800', color: colors.heartRed },
  pollBarBg: { height: 6, borderRadius: 3, backgroundColor: colors.border, overflow: 'hidden' },
  pollBarFill: { height: 6, borderRadius: 3, backgroundColor: colors.heartRed },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  sectionTitle: { ...typography.h2, color: colors.textPrimary },
  sectionLink: { fontSize: 13, fontWeight: '700', color: colors.heartRed },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  destaqueCard: { borderColor: colors.heartRed, borderWidth: 1.5 },
  avisoTitle: { ...typography.h3, color: colors.textPrimary, flex: 1 },
  avisoDesc: { ...typography.body, color: colors.textSecondary },
  gradeRow: {
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 2,
  },
  gradeDay: { fontSize: 11, fontWeight: '800', color: colors.heartRed, letterSpacing: 0.4 },
  gradeTitle: { fontSize: 13, fontWeight: '600', color: colors.textPrimary },
  historyCard: { backgroundColor: '#FFFDF9' },
  locationCard: { backgroundColor: colors.surfaceAlt },
});
