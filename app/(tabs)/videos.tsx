import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  Platform,
  Linking,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { WebView } from 'react-native-webview';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { CHURCH_INFO, IBPMCR_PLAY_CATALOG, VideoPlayItem } from '../../lib/churchConfig';
import { AppIcon, ScreenContainer, Card, Badge, Button, useToast } from '../../components/ui';
import { colors, spacing, radius, fonts } from '../../theme/tokens';

const SAVED_KEY = 'ibpmcr_play_saved_ids_v1';
const NOTES_PREFIX = 'ibpmcr_nota_video_';
const YOUTUBE_ORIGIN = 'https://app-ibpmcr.vercel.app';

type FilterKey = 'todos' | 'domingo' | 'quarta' | 'palavra' | 'salvos';

function extractYouTubeId(input?: string | null): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const match =
    trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/) ||
    trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/) ||
    trimmed.match(/youtube\.com\/(?:live|embed|shorts)\/([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

function classifySerie(title: string): string {
  const t = title.toLowerCase();
  if (t.includes('santa ceia')) return 'Domingo de Celebração';
  if (t.includes('domingo')) return 'Domingo de Celebração';
  if (t.includes('quarta')) return 'Quarta Profética';
  if (t.includes('ao vivo') && t.includes('|')) return 'Louvor Ao Vivo';
  return 'Palavra Pastoral';
}

function formatIsoBr(iso?: string): string {
  if (!iso || iso.length < 10) return 'Recente';
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function buildNativeYouTubeHtml(videoId: string): string {
  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  html, body { width:100%; height:100%; background:#000; overflow:hidden; }
  iframe { width:100%; height:100%; border:0; display:block; }
</style>
</head>
<body>
  <iframe
    src="https://www.youtube.com/embed/${videoId}?playsinline=1&rel=0&modestbranding=1&fs=1&origin=${encodeURIComponent(YOUTUBE_ORIGIN)}"
    referrerpolicy="strict-origin-when-cross-origin"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
    allowfullscreen
  ></iframe>
</body>
</html>`;
}

export default function VideosPlayScreen() {
  const router = useRouter();
  const { showToast } = useToast();

  const [videos, setVideos] = useState<VideoPlayItem[]>(IBPMCR_PLAY_CATALOG);
  const [ativo, setAtivo] = useState<VideoPlayItem>(IBPMCR_PLAY_CATALOG[0]);
  const [aoVivo, setAoVivo] = useState(false);
  const [liveVideoId, setLiveVideoId] = useState<string | null>(null);
  const [sincronizado, setSincronizado] = useState(false);

  const [filtro, setFiltro] = useState<FilterKey>('todos');
  const [busca, setBusca] = useState('');
  const [salvos, setSalvos] = useState<string[]>([]);

  const [showNotes, setShowNotes] = useState(false);
  const [anotacao, setAnotacao] = useState('');
  const [salvoEm, setSalvoEm] = useState<string | null>(null);

  const currentVideoId = aoVivo && liveVideoId ? liveVideoId : ativo.videoId;

  // Carrega lista de favoritos salvos localmente
  useEffect(() => {
    AsyncStorage.getItem(SAVED_KEY)
      .then((raw) => {
        if (raw) setSalvos(JSON.parse(raw));
      })
      .catch(() => {});
  }, []);

  // Carrega anotações específicas do culto atualmente selecionado
  useEffect(() => {
    setSalvoEm(null);
    AsyncStorage.getItem(`${NOTES_PREFIX}${currentVideoId}`)
      .then((val) => setAnotacao(val || ''))
      .catch(() => setAnotacao(''));
  }, [currentVideoId]);

  // Sincroniza status AO VIVO do Supabase + Feed oficial do Canal @ibpmcr
  const sincronizarCanal = useCallback(async () => {
    // 1. Status Ao Vivo configurado pelo Pastor/Mídia no /admin
    supabase
      .from('configuracoes_igreja')
      .select('culto_ao_vivo, link_youtube_ao_vivo, youtube_video_id')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setAoVivo(!!data.culto_ao_vivo);
          const id =
            extractYouTubeId(data.youtube_video_id) ||
            extractYouTubeId(data.link_youtube_ao_vivo);
          if (id) setLiveVideoId(id);
        }
      });

    // 2. Feed oficial real do canal @ibpmcr (UCHhLxWRcCB-xKo0ifOQ8MVQ)
    const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHURCH_INFO.youtubeChannelId}`;
    try {
      if (Platform.OS !== 'web') {
        const res = await fetch(rssUrl);
        if (res.ok) {
          const xml = await res.text();
          const entries = xml.split('<entry>').slice(1);
          const parsed: VideoPlayItem[] = [];
          for (const block of entries) {
            const vidMatch = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
            const titleMatch = block.match(/<title>([^<]+)<\/title>/);
            const pubMatch = block.match(/<published>([^<]+)<\/published>/);
            if (!vidMatch || !titleMatch) continue;
            const title = decodeXmlEntities(titleMatch[1]).trim();
            if (title.toLowerCase().includes('#shorts')) continue;
            const vid = vidMatch[1].trim();
            parsed.push({
              id: vid,
              videoId: vid,
              titulo: title,
              subtitulo: 'Transmissão oficial do canal @ibpmcr no YouTube.',
              categoria: 'culto',
              serie: classifySerie(title),
              duracao: 'YouTube @ibpmcr',
              data: formatIsoBr(pubMatch?.[1]),
            });
          }
          if (parsed.length > 0) {
            setVideos(parsed);
            setAtivo((prev) => parsed.find((x) => x.videoId === prev.videoId) || parsed[0]);
            setSincronizado(true);
            return;
          }
        }
      } else {
        const res = await fetch(
          `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`
        );
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json.items) && json.items.length > 0) {
            const parsed: VideoPlayItem[] = json.items
              .filter((it: any) => !String(it.title || '').toLowerCase().includes('#shorts'))
              .map((it: any) => {
                const vid = extractYouTubeId(it.link) || String(it.guid || '').split(':').pop() || '';
                const title = String(it.title || '').trim();
                return {
                  id: vid,
                  videoId: vid,
                  titulo: title,
                  subtitulo: 'Transmissão oficial do canal @ibpmcr no YouTube.',
                  categoria: 'culto' as const,
                  serie: classifySerie(title),
                  duracao: 'YouTube @ibpmcr',
                  data: formatIsoBr(it.pubDate),
                };
              })
              .filter((v: VideoPlayItem) => v.videoId.length === 11);
            if (parsed.length > 0) {
              setVideos(parsed);
              setAtivo((prev) => parsed.find((x) => x.videoId === prev.videoId) || parsed[0]);
              setSincronizado(true);
            }
          }
        }
      }
    } catch {
      // mantém o catálogo real pré-carregado silenciosamente
    }
  }, []);

  useEffect(() => {
    sincronizarCanal();
  }, [sincronizarCanal]);

  const filtrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return videos.filter((v) => {
      if (filtro === 'domingo' && !v.titulo.toLowerCase().includes('domingo') && !v.serie.toLowerCase().includes('domingo')) {
        return false;
      }
      if (filtro === 'quarta' && !v.titulo.toLowerCase().includes('quarta')) {
        return false;
      }
      if (filtro === 'palavra' && (v.titulo.toLowerCase().includes('domingo') || v.titulo.toLowerCase().includes('quarta'))) {
        return false;
      }
      if (filtro === 'salvos' && !salvos.includes(v.videoId)) {
        return false;
      }
      if (!q) return true;
      return (
        v.titulo.toLowerCase().includes(q) ||
        v.serie.toLowerCase().includes(q) ||
        v.data.toLowerCase().includes(q)
      );
    });
  }, [videos, filtro, busca, salvos]);

  async function alternarSalvo(videoId: string) {
    const next = salvos.includes(videoId)
      ? salvos.filter((id) => id !== videoId)
      : [videoId, ...salvos];
    setSalvos(next);
    try {
      await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(next));
    } catch {}
    showToast(
      next.includes(videoId) ? 'Culto salvo nos seus favoritos!' : 'Removido dos salvos.',
      'info'
    );
  }

  async function salvarAnotacao() {
    try {
      await AsyncStorage.setItem(`${NOTES_PREFIX}${currentVideoId}`, anotacao);
      const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      setSalvoEm(`Salvo às ${hora}`);
      showToast('Anotações deste culto salvas no seu celular!', 'success');
    } catch {
      showToast('Não foi possível salvar agora.', 'error');
    }
  }

  function compartilharVideo(v: VideoPlayItem) {
    const url = `https://www.youtube.com/watch?v=${v.videoId}`;
    const msg = `🎬 *IBPM Carvalho Ramos — ${v.titulo}*\nAssista ao culto completo no canal oficial @ibpmcr:\n${url}`;
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  }

  const embedWebUrl = `https://www.youtube.com/embed/${currentVideoId}?rel=0&modestbranding=1&playsinline=1`;
  const isAtivoSalvo = salvos.includes(currentVideoId);

  return (
    <ScreenContainer>
      {/* PLAYER PRINCIPAL CONECTADO AO CANAL @IBPMCR */}
      <View style={styles.streamHero}>
        <View style={styles.streamTop}>
          <View style={styles.streamBrand}>
            <AppIcon name="logo-youtube" size={20} color="#EF4444" />
            <Text style={styles.streamBrandText}>CULTOS • @IBPMCR</Text>
          </View>
          <View style={[styles.liveBadge, aoVivo && styles.liveBadgeActive]}>
            <View style={[styles.liveDot, aoVivo && { backgroundColor: '#FFFFFF' }]} />
            <Text style={styles.liveBadgeText}>
              {aoVivo ? 'AO VIVO AGORA' : sincronizado ? 'CANAL CONECTADO' : 'OFICIAL @IBPMCR'}
            </Text>
          </View>
        </View>

        <View style={styles.playerWrap}>
          {Platform.OS === 'web' ? (
            React.createElement('iframe', {
              key: currentVideoId,
              src: embedWebUrl,
              style: { width: '100%', height: '100%', border: 'none' },
              allow:
                'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen',
              allowFullScreen: true,
              title: ativo.titulo,
            })
          ) : (
            <WebView
              key={currentVideoId}
              source={{ html: buildNativeYouTubeHtml(currentVideoId), baseUrl: YOUTUBE_ORIGIN }}
              originWhitelist={['*']}
              style={{ flex: 1, backgroundColor: '#000' }}
              javaScriptEnabled
              domStorageEnabled
              allowsFullscreenVideo
              allowsInlineMediaPlayback
              mediaPlaybackRequiresUserAction={false}
              mixedContentMode="compatibility"
            />
          )}
        </View>

        <View style={{ gap: 4 }}>
          <Text style={styles.nowMeta}>
            {ativo.serie} • {ativo.data}
          </Text>
          <Text style={styles.nowTitle}>{ativo.titulo}</Text>
        </View>

        {/* BARRA DE AÇÕES DO CULTO (SEM POLUIÇÃO) */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            onPress={() => setShowNotes((s) => !s)}
            style={[styles.actionBtn, showNotes && styles.actionBtnActive]}
          >
            <AppIcon name="document-text-outline" size={16} color="#FFF" />
            <Text style={styles.actionBtnText}>{showNotes ? 'Fechar Notas' : 'Anotar'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => alternarSalvo(currentVideoId)}
            style={[styles.actionBtn, isAtivoSalvo && styles.actionBtnGold]}
          >
            <AppIcon name="star-outline" size={16} color={isAtivoSalvo ? '#171412' : '#FFF'} />
            <Text style={[styles.actionBtnText, isAtivoSalvo && { color: '#171412' }]}>
              {isAtivoSalvo ? 'Salvo' : 'Salvar'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/biblia')} style={styles.actionBtn}>
            <AppIcon name="book-outline" size={16} color="#FFF" />
            <Text style={styles.actionBtnText}>Bíblia</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => compartilharVideo(ativo)} style={styles.actionBtn}>
            <AppIcon name="share-social-outline" size={16} color="#FFF" />
            <Text style={styles.actionBtnText}>Enviar</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => Linking.openURL(`https://www.youtube.com/watch?v=${currentVideoId}`)}
          style={styles.ytFallbackLink}
        >
          <Text style={styles.ytFallbackText}>Prefere tela cheia no app do YouTube? Abrir vídeo →</Text>
        </TouchableOpacity>
      </View>

      {/* CADERNO DE ANOTAÇÕES DESTE CULTO */}
      {showNotes ? (
        <Card>
          <View style={styles.rowBetween}>
            <Badge label="Anotações deste Culto" tone="gold" />
            {salvoEm ? <Text style={styles.savedMeta}>{salvoEm}</Text> : null}
          </View>
          <TextInput
            value={anotacao}
            onChangeText={setAnotacao}
            placeholder="Anote versículos, frases marcantes e o que Deus falou com você nesta pregação..."
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={5}
            style={styles.notesInput}
          />
          <Button label="Salvar Anotações" icon="checkmark-done" variant="navy" onPress={salvarAnotacao} />
        </Card>
      ) : null}

      {/* BUSCA + FILTROS DOS CULTOS REAIS */}
      <View style={styles.searchWrap}>
        <AppIcon name="search" size={17} color={colors.textMuted} />
        <TextInput
          value={busca}
          onChangeText={setBusca}
          placeholder="Buscar culto ou pregação (Ex: Natal, Santa Ceia, Quarta)..."
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {(
          [
            { id: 'todos', label: `Todos (${videos.length})` },
            { id: 'domingo', label: 'Domingos' },
            { id: 'quarta', label: 'Quartas' },
            { id: 'palavra', label: 'Palavras & Louvor' },
            { id: 'salvos', label: `⭐ Salvos (${salvos.length})` },
          ] as const
        ).map((f) => {
          const active = filtro === f.id;
          return (
            <TouchableOpacity
              key={f.id}
              onPress={() => setFiltro(f.id)}
              style={[styles.filterPill, active && styles.filterPillActive]}
            >
              <Text style={[styles.filterPillText, active && { color: '#FFF' }]}>{f.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* LISTA DE CULTOS DO CANAL @IBPMCR */}
      <View style={styles.rowBetween}>
        <Text style={styles.sectionTitle}>Últimos Cultos (@ibpmcr)</Text>
        <TouchableOpacity onPress={() => Linking.openURL(`${CHURCH_INFO.youtubeUrl}/streams`)}>
          <Text style={styles.linkText}>Canal completo →</Text>
        </TouchableOpacity>
      </View>

      <View style={{ gap: spacing.sm }}>
        {filtrados.length === 0 ? (
          <Card>
            <Text style={styles.rowSub}>
              {filtro === 'salvos'
                ? 'Você ainda não salvou nenhum culto. Toque em "Salvar" no player para guardar suas pregações favoritas!'
                : 'Nenhum culto encontrado com esse filtro.'}
            </Text>
          </Card>
        ) : (
          filtrados.map((v) => {
            const isSelected = v.videoId === currentVideoId;
            const thumb = `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`;
            return (
              <TouchableOpacity
                key={v.id}
                activeOpacity={0.86}
                onPress={() => {
                  setAoVivo(false);
                  setAtivo(v);
                }}
                style={[styles.videoRow, isSelected && styles.videoRowActive]}
                accessibilityRole="button"
              >
                <View style={styles.thumbWrap}>
                  <Image source={{ uri: thumb }} style={styles.thumbImg} resizeMode="cover" />
                  {isSelected ? (
                    <View style={styles.playingBadge}>
                      <Text style={styles.playingBadgeText}>TOCANDO</Text>
                    </View>
                  ) : null}
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={styles.rowSeries}>
                    {v.serie} • {v.data}
                  </Text>
                  <Text style={styles.rowTitle} numberOfLines={2}>
                    {v.titulo}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </View>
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
  streamTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  streamBrand: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  streamBrandText: { color: colors.textInverse, fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  liveBadgeActive: { backgroundColor: colors.heartRed },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#22C55E' },
  liveBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  playerWrap: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  nowMeta: { fontSize: 11, fontWeight: '700', color: colors.flameGold },
  nowTitle: { fontFamily: fonts.serif, fontSize: 20, lineHeight: 26, fontWeight: '700', color: colors.textInverse },
  actionsRow: { flexDirection: 'row', gap: 6 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  actionBtnActive: { backgroundColor: colors.heartRed },
  actionBtnGold: { backgroundColor: colors.flameGold },
  actionBtnText: { fontSize: 11.5, fontWeight: '700', color: '#FFFFFF' },
  ytFallbackLink: { alignSelf: 'center', paddingTop: 2 },
  ytFallbackText: { fontSize: 11.5, color: colors.textInverseSoft, textDecorationLine: 'underline' },

  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  savedMeta: { fontSize: 11, fontWeight: '700', color: colors.success },
  notesInput: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    padding: spacing.md,
    minHeight: 110,
    textAlignVertical: 'top',
    fontSize: 14,
    color: colors.textPrimary,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 13.5, color: colors.textPrimary },
  filterRow: { gap: 6, paddingVertical: 2 },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  filterPillActive: { backgroundColor: colors.heartRed, borderColor: colors.heartRed },
  filterPillText: { fontSize: 12.5, fontWeight: '700', color: colors.textSecondary },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: colors.textPrimary },
  linkText: { fontSize: 12.5, fontWeight: '700', color: colors.heartRed },
  videoRow: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.sm,
    alignItems: 'center',
  },
  videoRowActive: {
    borderColor: colors.heartRed,
    backgroundColor: colors.heartRedSoft,
  },
  thumbWrap: {
    width: 124,
    height: 74,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: '#111',
  },
  thumbImg: { width: '100%', height: '100%' },
  playingBadge: {
    position: 'absolute',
    left: 6,
    bottom: 6,
    backgroundColor: colors.heartRed,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  playingBadgeText: { color: '#FFF', fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  rowSeries: { fontSize: 10.5, fontWeight: '800', color: colors.flameText },
  rowTitle: { fontSize: 13.5, fontWeight: '800', color: colors.textPrimary, lineHeight: 18 },
  rowSub: { fontSize: 12.5, color: colors.textSecondary, lineHeight: 18 },
});
