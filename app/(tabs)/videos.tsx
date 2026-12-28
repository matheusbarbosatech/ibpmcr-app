import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  Platform,
  Linking,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { WebView } from 'react-native-webview';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/AuthContext';
import {
  CHURCH_INFO,
  IBPMCR_FEATURES,
  IBPMCR_PLAY_CATALOG,
  CURSOS_ONLINE_BLUEPRINT,
  VideoPlayItem,
} from '../../lib/churchConfig';
import { AppIcon, ScreenContainer, Card, Badge, Button, useToast } from '../../components/ui';
import { colors, spacing, radius, typography, fonts } from '../../theme/tokens';

const NOTES_KEY = 'ibpmcr_anotacoes_pregacao_v1';

type PlayTab = 'culto' | 'corte' | 'kids' | 'cursos';

export default function VideosPlayScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const { isLeaderOrAdmin } = useAuth();

  const [tab, setTab] = useState<PlayTab>('culto');
  const [ativo, setAtivo] = useState<VideoPlayItem>(IBPMCR_PLAY_CATALOG[0]);
  const [aoVivo, setAoVivo] = useState(false);
  const [liveVideoId, setLiveVideoId] = useState<string | null>(null);
  const [anotacao, setAnotacao] = useState('');
  const [salvoEm, setSalvoEm] = useState<string | null>(null);
  const [showNotes, setShowNotes] = useState(false);

  const showCoursesTab = IBPMCR_FEATURES.SHOW_COURSES_TAB || isLeaderOrAdmin;

  useEffect(() => {
    AsyncStorage.getItem(NOTES_KEY)
      .then((val) => {
        if (val) setAnotacao(val);
      })
      .catch(() => {});

    supabase
      .from('configuracoes_igreja')
      .select('culto_ao_vivo, youtube_live_id')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.culto_ao_vivo) setAoVivo(true);
        if (data?.youtube_live_id) setLiveVideoId(data.youtube_live_id);
      });
  }, []);

  const filteredVideos = useMemo(
    () => IBPMCR_PLAY_CATALOG.filter((v) => v.categoria === (tab === 'cursos' ? 'culto' : tab)),
    [tab]
  );

  async function salvarAnotacao() {
    try {
      await AsyncStorage.setItem(NOTES_KEY, anotacao);
      const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      setSalvoEm(`Salvo às ${hora}`);
      showToast('Anotações da pregação salvas no seu aparelho!', 'success');
    } catch {
      showToast('Não foi possível salvar agora.', 'error');
    }
  }

  function compartilharVideo(v: VideoPlayItem) {
    const url = `https://www.youtube.com/watch?v=${v.videoId}`;
    const msg = `🎬 *IBPMCR Play — ${v.titulo}*\n${v.subtitulo}\n${v.versiculo ? `📖 ${v.versiculo}\n` : ''}\nAssista agora:\n${url}`;
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  }

  const currentVideoId = aoVivo && liveVideoId && tab === 'culto' ? liveVideoId : ativo.videoId;
  const embedUrl = `https://www.youtube.com/embed/${currentVideoId}?rel=0&modestbranding=1`;

  return (
    <ScreenContainer>
      {/* STREAMING HEADER + PLAYER HERO */}
      <View style={styles.streamHero}>
        <View style={styles.streamTop}>
          <View style={styles.streamBrand}>
            <AppIcon name="play-circle" size={20} color={colors.heartRed} />
            <Text style={styles.streamBrandText}>IBPMCR PLAY</Text>
          </View>
          <View style={[styles.liveBadge, aoVivo && styles.liveBadgeActive]}>
            <View style={[styles.liveDot, aoVivo && { backgroundColor: '#FFFFFF' }]} />
            <Text style={styles.liveBadgeText}>
              {aoVivo ? 'AO VIVO AGORA' : 'CANAL @IBPMCR'}
            </Text>
          </View>
        </View>

        {/* SUB-ABAS STREAMING */}
        <View style={styles.subTabs}>
          <TouchableOpacity
            onPress={() => {
              setTab('culto');
              const first = IBPMCR_PLAY_CATALOG.find((v) => v.categoria === 'culto');
              if (first) setAtivo(first);
            }}
            style={[styles.subTab, tab === 'culto' && styles.subTabActive]}
          >
            <Text style={[styles.subTabText, tab === 'culto' && styles.subTabTextActive]}>
              Cultos
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setTab('corte');
              const first = IBPMCR_PLAY_CATALOG.find((v) => v.categoria === 'corte');
              if (first) setAtivo(first);
            }}
            style={[styles.subTab, tab === 'corte' && styles.subTabActive]}
          >
            <Text style={[styles.subTabText, tab === 'corte' && styles.subTabTextActive]}>
              Cortes
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setTab('kids');
              const first = IBPMCR_PLAY_CATALOG.find((v) => v.categoria === 'kids');
              if (first) setAtivo(first);
            }}
            style={[styles.subTab, tab === 'kids' && styles.subTabActive]}
          >
            <Text style={[styles.subTabText, tab === 'kids' && styles.subTabTextActive]}>
              Kids 🧸
            </Text>
          </TouchableOpacity>
          {showCoursesTab ? (
            <TouchableOpacity
              onPress={() => setTab('cursos')}
              style={[styles.subTab, tab === 'cursos' && styles.subTabActive]}
            >
              <Text style={[styles.subTabText, tab === 'cursos' && styles.subTabTextActive]}>
                Cursos 🔒
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* PLAYER PRINCIPAL (QUANDO NÃO ESTÁ NA PRÉVIA DE CURSOS) */}
        {tab !== 'cursos' ? (
          <>
            <View style={styles.playerWrap}>
              {Platform.OS === 'web' ? (
                React.createElement('iframe', {
                  src: embedUrl,
                  style: { width: '100%', height: '100%', border: 'none' },
                  allow:
                    'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
                  allowFullScreen: true,
                  title: ativo.titulo,
                })
              ) : (
                <WebView
                  source={{ uri: embedUrl }}
                  style={{ flex: 1, backgroundColor: '#000' }}
                  allowsFullscreenVideo
                  javaScriptEnabled
                />
              )}
            </View>

            <View style={{ gap: 4 }}>
              <View style={styles.rowBetween}>
                <Text style={styles.nowMeta}>
                  {ativo.serie} • {ativo.duracao} • {ativo.data}
                </Text>
                {ativo.versiculo ? <Badge label={ativo.versiculo} tone="gold" /> : null}
              </View>
              <Text style={styles.nowTitle}>{ativo.titulo}</Text>
              <Text style={styles.nowSub}>{ativo.subtitulo}</Text>
            </View>

            <View style={styles.heroActions}>
              <Button
                label="Compartilhar"
                icon="logo-whatsapp"
                variant="whatsapp"
                onPress={() => compartilharVideo(ativo)}
                style={{ flex: 1 }}
              />
              <Button
                label={showNotes ? 'Fechar Notas' : 'Anotar Culto'}
                icon="document-text-outline"
                variant="white"
                onPress={() => setShowNotes((s) => !s)}
              />
            </View>
          </>
        ) : null}
      </View>

      {/* BLOCO DE ANOTAÇÕES DA PREGAÇÃO */}
      {showNotes && tab !== 'cursos' ? (
        <Card>
          <View style={styles.rowBetween}>
            <Badge label="Caderno da Pregação" tone="gold" />
            {salvoEm ? <Text style={styles.savedMeta}>{salvoEm}</Text> : null}
          </View>
          <TextInput
            value={anotacao}
            onChangeText={setAnotacao}
            placeholder="Anote versículos, revelações e pontos da pregação de hoje..."
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={5}
            style={styles.notesInput}
          />
          <View style={styles.heroActions}>
            <Button label="Salvar Anotações" variant="navy" onPress={salvarAnotacao} style={{ flex: 1 }} />
            <Button
              label="Modo Culto"
              icon="flame"
              variant="outline"
              onPress={() => router.push('/modo-culto')}
            />
          </View>
        </Card>
      ) : null}

      {/* ===================== CONTEÚDO: CULTOS, CORTES OU KIDS ===================== */}
      {tab !== 'cursos' ? (
        <View style={{ gap: spacing.md }}>
          {tab === 'kids' ? (
            <Card style={styles.kidsSafeBanner}>
              <Badge label="Ambiente Seguro IBPMCR Kids" tone="green" />
              <Text style={styles.cardTitle}>Vídeos & Animações Bíblicas sem Algoritmo</Text>
              <Text style={styles.cardSub}>
                Espaço curado para as crianças assistirem na salinha ou em casa. Quer brincar enquanto aprende?
              </Text>
              <Button
                label="Ir para Jogos da Salinha Kids 🧸"
                icon="game-controller-outline"
                variant="primary"
                onPress={() => router.push('/jogos')}
              />
            </Card>
          ) : null}

          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>
              {tab === 'culto'
                ? 'Últimos Cultos & Séries'
                : tab === 'corte'
                  ? 'Cortes Rápidos da Palavra (60s)'
                  : 'Vídeos & Histórias Kids'}
            </Text>
            <TouchableOpacity onPress={() => Linking.openURL(CHURCH_INFO.youtubeUrl)}>
              <Text style={styles.linkText}>Abrir YouTube →</Text>
            </TouchableOpacity>
          </View>

          {filteredVideos.map((v) => {
            const isSelected = v.id === ativo.id;
            const thumb = `https://img.youtube.com/vi/${v.videoId}/hqdefault.jpg`;
            return (
              <TouchableOpacity
                key={v.id}
                activeOpacity={0.86}
                onPress={() => setAtivo(v)}
                style={[styles.videoRow, isSelected && styles.videoRowActive]}
                accessibilityRole="button"
              >
                <View style={styles.thumbWrap}>
                  <Image source={{ uri: thumb }} style={styles.thumbImg} resizeMode="cover" />
                  <View style={styles.durationPill}>
                    <Text style={styles.durationText}>{v.duracao}</Text>
                  </View>
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={styles.rowSeries}>
                    {v.serie} {v.faixaEtaria ? `• ${v.faixaEtaria}` : `• ${v.data}`}
                  </Text>
                  <Text style={styles.rowTitle} numberOfLines={2}>
                    {v.titulo}
                  </Text>
                  <Text style={styles.rowSub} numberOfLines={2}>
                    {v.subtitulo}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : (
        /* ===================== ARQUITETURA PRONTA: CURSOS ONLINE (PREVIEW ADMIN) ===================== */
        <View style={{ gap: spacing.md }}>
          <Card style={styles.coursesNotice}>
            <Badge label="Estrutura Pronta • Oculta ao Público" tone="gold" />
            <Text style={styles.cardTitle}>IBPMCR Academy — Cursos & Videoaulas</Text>
            <Text style={styles.cardSub}>
              Esta seção já está 100% estruturada (cursos, módulos, aulas e material PDF), mas permanece oculta para os membros até as gravações oficiais serem concluídas. Para ativar para todos, basta alterar `IBPMCR_FEATURES.SHOW_COURSES_TAB = true`.
            </Text>
          </Card>

          {CURSOS_ONLINE_BLUEPRINT.map((curso) => (
            <Card key={curso.id}>
              <View style={styles.rowBetween}>
                <Badge label={curso.categoria} tone="blue" />
                <Badge label="Aguardando Gravação" tone="red" />
              </View>
              <Text style={styles.cardTitle}>{curso.titulo}</Text>
              <Text style={styles.cardSub}>{curso.descricao}</Text>
              <Text style={styles.savedMeta}>Instrutor: {curso.instrutor}</Text>
              {curso.modulos.map((mod) => (
                <View key={mod.id} style={styles.modBox}>
                  <Text style={styles.modTitle}>{mod.titulo}</Text>
                  {mod.aulas.map((aula) => (
                    <Text key={aula.id} style={styles.cardSub}>
                      ▶ {aula.titulo} ({aula.duracao})
                    </Text>
                  ))}
                </View>
              ))}
            </Card>
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  streamHero: {
    backgroundColor: colors.navyDark,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  streamTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  streamBrand: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  streamBrandText: { color: colors.textInverse, fontSize: 14, fontWeight: '800', letterSpacing: 1.2 },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.navy,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.navyLight,
  },
  liveBadgeActive: { backgroundColor: colors.heartRed, borderColor: colors.heartRed },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.flameGold },
  liveBadgeText: { color: colors.textInverse, fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  subTabs: {
    flexDirection: 'row',
    backgroundColor: colors.navy,
    borderRadius: radius.full,
    padding: 4,
    gap: 4,
  },
  subTab: { flex: 1, paddingVertical: 8, borderRadius: radius.full, alignItems: 'center' },
  subTabActive: { backgroundColor: colors.heartRed },
  subTabText: { color: colors.textInverseSoft, fontSize: 12, fontWeight: '700' },
  subTabTextActive: { color: '#FFFFFF' },
  playerWrap: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  nowMeta: { color: colors.flameGold, fontSize: 11, fontWeight: '700' },
  nowTitle: { fontFamily: fonts.serif, fontSize: 22, fontWeight: '600', color: colors.textInverse },
  nowSub: { fontSize: 13, color: colors.textInverseSoft, lineHeight: 19 },
  heroActions: { flexDirection: 'row', gap: spacing.sm },
  notesInput: {
    minHeight: 110,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 14,
    color: colors.textPrimary,
    backgroundColor: colors.bg,
    textAlignVertical: 'top',
  },
  savedMeta: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  sectionTitle: { ...typography.h2, color: colors.textPrimary },
  linkText: { fontSize: 13, fontWeight: '700', color: colors.heartRed },
  kidsSafeBanner: { backgroundColor: colors.successSoft, borderColor: '#BBF7D0', gap: spacing.sm },
  coursesNotice: { backgroundColor: colors.flameSoft, borderColor: '#E6D6B8', gap: spacing.sm },
  cardTitle: { ...typography.h3, color: colors.textPrimary },
  cardSub: { ...typography.caption, color: colors.textSecondary },
  videoRow: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  videoRowActive: { borderColor: colors.heartRed, backgroundColor: colors.heartRedSoft },
  thumbWrap: { width: 124, height: 74, borderRadius: radius.md, overflow: 'hidden', backgroundColor: '#111' },
  thumbImg: { width: '100%', height: '100%' },
  durationPill: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    backgroundColor: 'rgba(0,0,0,0.78)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  rowSeries: { fontSize: 11, fontWeight: '700', color: colors.heartRed },
  rowTitle: { fontSize: 14, fontWeight: '700', color: colors.textPrimary, lineHeight: 18 },
  rowSub: { fontSize: 12, color: colors.textSecondary },
  modBox: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.sm,
    gap: 4,
    marginTop: 4,
  },
  modTitle: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
});
