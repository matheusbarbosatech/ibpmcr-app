import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  Platform,
  Linking,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../../lib/supabase';
import { CHURCH_INFO } from '../../lib/churchConfig';
import {
  CULTOS_CATALOG,
  CultoCatalogItem,
  PLAYLIST_DEFS,
  PlaylistKey,
  THEME_DEFS,
  ThemeKey,
} from '../../lib/cultosCatalog';
import { AppIcon, ScreenContainer, Card, Badge, Button, AppModal, useToast } from '../../components/ui';
import { UnderlineTabs } from '../../components/ui/UnderlineTabs';
import { YouTubeEmbedPlayer } from '../../components/ui/YouTubeEmbedPlayer';
import { InlineBibleReader } from '../../components/InlineBibleReader';
import { colors, spacing, radius, fonts } from '../../theme/tokens';

const SAVED_KEY = 'ibpmcr_play_saved_ids_v1';
const NOTES_PREFIX = 'ibpmcr_nota_video_';
const PAGE_SIZE = 24;

type PlaySectionTab = 'playlists' | 'biblia' | 'anotacoes';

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

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function formatIsoBr(iso?: string): string {
  if (!iso || iso.length < 10) return 'Recente';
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

function classifyPlaylistQuick(title: string): CultoCatalogItem['playlist'] {
  const tl = title.toLowerCase();
  if (tl.includes('conferência') || tl.includes('conferencia')) return 'conferencias';
  if (tl.includes('festividade') || tl.includes('aniversário') || tl.includes('anos')) return 'festividades';
  if (tl.includes('campanha') || tl.includes('clamor') || tl.includes('vigília')) return 'campanhas';
  if (tl.includes('ceia')) return 'santa-ceia';
  if (tl.includes('quarta')) return 'quartas';
  if (tl.includes('domingo') || tl.includes('celebração')) return 'domingos';
  if (tl.includes('ao vivo') && tl.includes('|')) return 'louvor';
  return 'especiais';
}

export default function VideosPlayScreen() {
  const { showToast } = useToast();

  const [catalog, setCatalog] = useState<CultoCatalogItem[]>(() => {
    const seenIds = new Set<string>();
    const seenKeys = new Set<string>();
    const clean: CultoCatalogItem[] = [];
    for (const item of CULTOS_CATALOG) {
      if (seenIds.has(item.videoId)) continue;
      seenIds.add(item.videoId);
      const k = `${item.titulo.trim().toLowerCase()}|${item.data.trim()}`;
      if (seenKeys.has(k)) continue;
      seenKeys.add(k);
      clean.push(item);
    }
    return clean;
  });
  const [ativo, setAtivo] = useState<CultoCatalogItem>(CULTOS_CATALOG[0]);
  const [aoVivo, setAoVivo] = useState(false);
  const [liveVideoId, setLiveVideoId] = useState<string | null>(null);
  const [sincronizado, setSincronizado] = useState(false);

  // 3 Underline Tabs abaixo do vídeo (Playlists | Bíblia | Anotações) — ZERO sair do culto!
  const [sectionTab, setSectionTab] = useState<PlaySectionTab>('playlists');

  // Filtros limpos em Dropdown (Playlist + Tema + Ano + Busca)
  const [playlist, setPlaylist] = useState<PlaylistKey>('todos');
  const [tema, setTema] = useState<ThemeKey>('todos');
  const [ano, setAno] = useState<string>('Todos');
  const [busca, setBusca] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [playlistModal, setPlaylistModal] = useState(false);
  const [temaModal, setTemaModal] = useState(false);

  // Salvos e Anotações por vídeo
  const [salvos, setSalvos] = useState<string[]>([]);
  const [anotacao, setAnotacao] = useState('');
  const [salvoEm, setSalvoEm] = useState<string | null>(null);

  const currentVideoId = aoVivo && liveVideoId ? liveVideoId : ativo.videoId;

  useEffect(() => {
    AsyncStorage.getItem(SAVED_KEY)
      .then((raw) => {
        if (raw) setSalvos(JSON.parse(raw));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setSalvoEm(null);
    AsyncStorage.getItem(`${NOTES_PREFIX}${currentVideoId}`)
      .then((val) => setAnotacao(val || ''))
      .catch(() => setAnotacao(''));
  }, [currentVideoId]);

  // Sincroniza Live do Supabase + RSS oficial do @ibpmcr para sempre puxar cultos novos no topo!
  const sincronizarCanal = useCallback(async () => {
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

    const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHURCH_INFO.youtubeChannelId}`;
    try {
      const novos: CultoCatalogItem[] = [];
      if (Platform.OS !== 'web') {
        const res = await fetch(rssUrl);
        if (res.ok) {
          const xml = await res.text();
          for (const block of xml.split('<entry>').slice(1)) {
            const vidMatch = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
            const titleMatch = block.match(/<title>([^<]+)<\/title>/);
            const pubMatch = block.match(/<published>([^<]+)<\/published>/);
            if (!vidMatch || !titleMatch) continue;
            const title = decodeXmlEntities(titleMatch[1]).trim();
            if (title.toLowerCase().includes('#shorts')) continue;
            const vid = vidMatch[1].trim();
            const pub = pubMatch?.[1] || '';
            novos.push({
              videoId: vid,
              titulo: title,
              data: formatIsoBr(pub),
              ano: pub.slice(0, 4),
              duracao: '',
              playlist: classifyPlaylistQuick(title),
              tema: 'geral',
            });
          }
        }
      } else {
        const res = await fetch(
          `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`
        );
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json.items)) {
            for (const it of json.items) {
              const title = String(it.title || '').trim();
              if (title.toLowerCase().includes('#shorts')) continue;
              const vid = extractYouTubeId(it.link) || String(it.guid || '').split(':').pop() || '';
              if (vid.length !== 11) continue;
              const pub = String(it.pubDate || '');
              novos.push({
                videoId: vid,
                titulo: title,
                data: formatIsoBr(pub),
                ano: pub.slice(0, 4),
                duracao: '',
                playlist: classifyPlaylistQuick(title),
                tema: 'geral',
              });
            }
          }
        }
      }

      if (novos.length > 0) {
        setCatalog((prev) => {
          const seenIds = new Set<string>();
          const seenKeys = new Set<string>();
          const out: CultoCatalogItem[] = [];
          for (const item of [...novos, ...prev]) {
            if (seenIds.has(item.videoId)) continue;
            seenIds.add(item.videoId);
            const dedupKey = `${item.titulo.trim().toLowerCase()}|${item.data.trim()}`;
            if (seenKeys.has(dedupKey)) continue;
            seenKeys.add(dedupKey);
            out.push(item);
          }
          return out;
        });
        setSincronizado(true);
      }
    } catch {
      // mantém acervo de 508 cultos embutido!
    }
  }, []);

  useEffect(() => {
    sincronizarCanal();
  }, [sincronizarCanal]);

  const anosDisponiveis = useMemo(() => {
    const set = new Set<string>();
    catalog.forEach((c) => {
      if (c.ano && /^202\d$/.test(c.ano)) set.add(c.ano);
    });
    return ['Todos', ...Array.from(set).sort((a, b) => b.localeCompare(a))];
  }, [catalog]);

  const playlistCounts = useMemo(() => {
    const counts: Record<PlaylistKey, number> = {
      todos: catalog.length,
      domingos: 0,
      quartas: 0,
      'santa-ceia': 0,
      festividades: 0,
      conferencias: 0,
      campanhas: 0,
      louvor: 0,
      especiais: 0,
      salvos: salvos.length,
    };
    catalog.forEach((c) => {
      counts[c.playlist] = (counts[c.playlist] || 0) + 1;
    });
    return counts;
  }, [catalog, salvos.length]);

  const filtrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return catalog.filter((v) => {
      if (playlist === 'salvos') {
        if (!salvos.includes(v.videoId)) return false;
      } else if (playlist !== 'todos' && v.playlist !== playlist) {
        return false;
      }
      if (tema !== 'todos' && v.tema !== tema) return false;
      if (ano !== 'Todos' && v.ano !== ano) return false;
      if (!q) return true;
      return (
        v.titulo.toLowerCase().includes(q) ||
        v.data.toLowerCase().includes(q) ||
        v.ano.includes(q)
      );
    });
  }, [catalog, playlist, tema, ano, busca, salvos]);

  // Reseta paginação quando muda filtro/busca
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [playlist, tema, ano, busca]);

  async function alternarSalvo(videoId: string) {
    const next = salvos.includes(videoId)
      ? salvos.filter((id) => id !== videoId)
      : [videoId, ...salvos];
    setSalvos(next);
    try {
      await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(next));
    } catch {}
    showToast(
      next.includes(videoId) ? 'Culto salvo na playlist "Meus Salvos"!' : 'Removido dos salvos.',
      'info'
    );
  }

  async function salvarAnotacao() {
    try {
      await AsyncStorage.setItem(`${NOTES_PREFIX}${currentVideoId}`, anotacao);
      const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      setSalvoEm(`Salvo às ${hora}`);
      showToast('Anotações deste culto salvas no seu aparelho!', 'success');
    } catch {
      showToast('Não foi possível salvar agora.', 'error');
    }
  }

  function compartilharVideo(v: CultoCatalogItem) {
    const url = `https://www.youtube.com/watch?v=${v.videoId}`;
    const msg = `🎬 *IBPM Carvalho Ramos — ${v.titulo}*\nAssista ao culto completo:\n${url}`;
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  }

  const playlistAtual = PLAYLIST_DEFS.find((p) => p.key === playlist) || PLAYLIST_DEFS[0];
  const temaAtual = THEME_DEFS.find((t) => t.key === tema) || THEME_DEFS[0];
  const isAtivoSalvo = salvos.includes(currentVideoId);

  return (
    <View style={styles.root}>
      {/* PLAYER FIXO NO TOPO (NUNCA FECHA QUANDO VOCÊ ABRE A BÍBLIA OU ANOTAÇÕES EMBAIXO!) */}
      <View style={styles.stickyPlayer}>
        <YouTubeEmbedPlayer videoId={currentVideoId} title={ativo.titulo} style={styles.playerBox} />

        <View style={styles.nowBar}>
          <View style={{ flex: 1, gap: 2 }}>
            <View style={styles.metaLine}>
              <View style={[styles.liveDot, aoVivo && { backgroundColor: '#EF4444' }]} />
              <Text style={styles.nowMeta} numberOfLines={1}>
                {aoVivo
                  ? 'AO VIVO AGORA'
                  : `${ativo.data}${ativo.duracao ? ` • ${ativo.duracao}` : ''} • ${
                      sincronizado ? `${catalog.length} cultos` : 'Acervo @ibpmcr'
                    }`}
              </Text>
            </View>
            <Text style={styles.nowTitle} numberOfLines={1}>
              {ativo.titulo}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => alternarSalvo(currentVideoId)}
            style={[styles.iconCircle, isAtivoSalvo && { backgroundColor: colors.flameGold }]}
            accessibilityLabel="Salvar culto"
          >
            <AppIcon name="star-outline" size={16} color={isAtivoSalvo ? '#171412' : '#FFF'} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => compartilharVideo(ativo)}
            style={styles.iconCircle}
            accessibilityLabel="Compartilhar culto"
          >
            <AppIcon name="share-social-outline" size={16} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* 3 UNDERLINE TABS LIMPAS ABAIXO DO VÍDEO: PLAYLISTS | BÍBLIA | ANOTAÇÕES */}
      <UnderlineTabs<PlaySectionTab>
        items={[
          { key: 'playlists', label: `Playlists (${catalog.length})` },
          { key: 'biblia', label: 'Bíblia', icon: 'book-outline' },
          { key: 'anotacoes', label: 'Anotações', icon: 'document-text-outline' },
        ]}
        activeKey={sectionTab}
        onChange={setSectionTab}
      />

      {/* CONTEÚDO ABAIXO DO PLAYER (O VÍDEO CONTINUA TOCANDO NO TOPO!) */}
      <ScreenContainer>
        {sectionTab === 'biblia' ? (
          <InlineBibleReader compact />
        ) : sectionTab === 'anotacoes' ? (
          <Card>
            <View style={styles.rowBetween}>
              <Badge label="Caderno deste Culto" tone="gold" />
              {salvoEm ? <Text style={styles.savedMeta}>{salvoEm}</Text> : null}
            </View>
            <Text style={styles.noteContext} numberOfLines={2}>
              {ativo.titulo}
            </Text>
            <TextInput
              value={anotacao}
              onChangeText={setAnotacao}
              placeholder="Anote versículos, revelações e pontos marcantes enquanto assiste..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={6}
              style={styles.notesInput}
            />
            <Button label="Salvar Anotações" icon="checkmark-done" variant="navy" onPress={salvarAnotacao} />
          </Card>
        ) : (
          <>
            {/* BUSCA EM TODOS OS 500+ CULTOS */}
            <View style={styles.searchWrap}>
              <AppIcon name="search" size={17} color={colors.textMuted} />
              <TextInput
                value={busca}
                onChangeText={setBusca}
                placeholder={`Buscar nos ${catalog.length} cultos (Ex: Santa Ceia, Família, 2025)...`}
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
              />
            </View>

            {/* 2 SELETORES DROPDOWN COMPACTOS (ZERO PAREDE DE BOTÕES SOLTOS!) */}
            <View style={styles.dropdownPair}>
              <TouchableOpacity
                onPress={() => setPlaylistModal(true)}
                style={[styles.dropdownBtn, playlist !== 'todos' && styles.dropdownBtnActive]}
              >
                <Text
                  style={[styles.dropdownBtnText, playlist !== 'todos' && { color: '#FFF' }]}
                  numberOfLines={1}
                >
                  {playlistAtual.emoji} {playlistAtual.label} ▾
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setTemaModal(true)}
                style={[
                  styles.dropdownBtn,
                  (tema !== 'todos' || ano !== 'Todos') && styles.dropdownBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.dropdownBtnText,
                    (tema !== 'todos' || ano !== 'Todos') && { color: '#FFF' },
                  ]}
                  numberOfLines={1}
                >
                  {tema !== 'todos' ? temaAtual.label : ano !== 'Todos' ? `Ano ${ano}` : 'Tema / Ano'} ▾
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.rowBetween}>
              <Text style={styles.countLabel}>
                Exibindo {Math.min(visibleCount, filtrados.length)} de {filtrados.length} cultos
              </Text>
              {playlist !== 'todos' || tema !== 'todos' || ano !== 'Todos' || busca ? (
                <TouchableOpacity
                  onPress={() => {
                    setPlaylist('todos');
                    setTema('todos');
                    setAno('Todos');
                    setBusca('');
                  }}
                >
                  <Text style={styles.clearLink}>Limpar filtros</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {/* LISTA PAGINADA DOS 500+ CULTOS REAIS */}
            <View style={{ gap: spacing.xs }}>
              {filtrados.length === 0 ? (
                <Card>
                  <Text style={styles.rowSub}>
                    {playlist === 'salvos'
                      ? 'Nenhum culto salvo ainda. Toque na estrela ⭐ ao lado do vídeo para salvar seus cultos favoritos.'
                      : 'Nenhum culto encontrado com esse filtro.'}
                  </Text>
                </Card>
              ) : (
                filtrados.slice(0, visibleCount).map((v) => {
                  const isSelected = v.videoId === currentVideoId;
                  const thumb = `https://i.ytimg.com/vi/${v.videoId}/mqdefault.jpg`;
                  return (
                    <TouchableOpacity
                      key={v.videoId}
                      activeOpacity={0.85}
                      onPress={() => {
                        setAoVivo(false);
                        setAtivo(v);
                      }}
                      style={[styles.videoRow, isSelected && styles.videoRowActive]}
                    >
                      <View style={styles.thumbWrap}>
                        <Image source={{ uri: thumb }} style={styles.thumbImg} resizeMode="cover" />
                        {v.duracao ? (
                          <View style={styles.durPill}>
                            <Text style={styles.durText}>{v.duracao}</Text>
                          </View>
                        ) : null}
                        {isSelected ? (
                          <View style={styles.playingBadge}>
                            <Text style={styles.playingBadgeText}>TOCANDO</Text>
                          </View>
                        ) : null}
                      </View>
                      <View style={{ flex: 1, gap: 3 }}>
                        <Text style={styles.rowSeries}>
                          {PLAYLIST_DEFS.find((p) => p.key === v.playlist)?.label || 'Culto'} • {v.data}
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

            {visibleCount < filtrados.length ? (
              <Button
                label={`Carregar mais cultos (${filtrados.length - visibleCount} restantes)`}
                variant="outline"
                onPress={() => setVisibleCount((c) => c + PAGE_SIZE)}
              />
            ) : null}
          </>
        )}
      </ScreenContainer>

      {/* MODAL PLAYLISTS OFICIAIS */}
      <AppModal visible={playlistModal} title="Playlists da IBPMCR" onClose={() => setPlaylistModal(false)}>
        <ScrollView style={{ maxHeight: 380 }} contentContainerStyle={{ gap: 6 }}>
          {PLAYLIST_DEFS.map((p) => {
            const active = playlist === p.key;
            return (
              <TouchableOpacity
                key={p.key}
                onPress={() => {
                  setPlaylist(p.key);
                  setPlaylistModal(false);
                }}
                style={[styles.modalRow, active && styles.modalRowActive]}
              >
                <Text style={[styles.modalRowText, active && { color: '#FFF' }]}>
                  {p.emoji} {p.label}
                </Text>
                <Badge label={String(playlistCounts[p.key] || 0)} tone={active ? 'gold' : 'blue'} />
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </AppModal>

      {/* MODAL TEMAS BÍBLICOS & ANO */}
      <AppModal visible={temaModal} title="Filtrar por Tema ou Ano" onClose={() => setTemaModal(false)}>
        <ScrollView style={{ maxHeight: 380 }} contentContainerStyle={{ gap: spacing.md }}>
          <View style={{ gap: 6 }}>
            <Text style={styles.modalSubHead}>TEMAS DAS MENSAGENS</Text>
            {THEME_DEFS.map((t) => {
              const active = tema === t.key;
              return (
                <TouchableOpacity
                  key={t.key}
                  onPress={() => {
                    setTema(t.key);
                    setTemaModal(false);
                  }}
                  style={[styles.modalRow, active && styles.modalRowActive]}
                >
                  <Text style={[styles.modalRowText, active && { color: '#FFF' }]}>{t.label}</Text>
                  {active ? <AppIcon name="checkmark-circle" size={18} color="#FFF" /> : null}
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={{ gap: 6 }}>
            <Text style={styles.modalSubHead}>ANO DO CULTO</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {anosDisponiveis.map((y) => {
                const active = ano === y;
                return (
                  <TouchableOpacity
                    key={y}
                    onPress={() => {
                      setAno(y);
                      setTemaModal(false);
                    }}
                    style={[styles.yearChip, active && styles.yearChipActive]}
                  >
                    <Text style={[styles.yearChipText, active && { color: '#FFF' }]}>{y}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </ScrollView>
      </AppModal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  stickyPlayer: {
    backgroundColor: colors.navyDark,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    gap: spacing.xs,
  },
  playerBox: {
    maxHeight: 225,
    alignSelf: 'center',
    maxWidth: 640,
  },
  nowBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
  },
  metaLine: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#22C55E' },
  nowMeta: { fontSize: 10.5, fontWeight: '700', color: colors.flameGold },
  nowTitle: { fontFamily: fonts.serif, fontSize: 15.5, fontWeight: '700', color: colors.textInverse },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  savedMeta: { fontSize: 11, fontWeight: '700', color: colors.success },
  noteContext: { fontSize: 12.5, fontWeight: '700', color: colors.textPrimary },
  notesInput: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    padding: spacing.md,
    minHeight: 120,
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
  dropdownPair: { flexDirection: 'row', gap: spacing.xs },
  dropdownBtn: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 10,
    alignItems: 'center',
  },
  dropdownBtnActive: { backgroundColor: colors.heartRed, borderColor: colors.heartRed },
  dropdownBtnText: { fontSize: 12.5, fontWeight: '700', color: colors.textPrimary },
  countLabel: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  clearLink: { fontSize: 12, fontWeight: '800', color: colors.heartRed },

  videoRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 8,
    alignItems: 'center',
  },
  videoRowActive: { borderColor: colors.heartRed, backgroundColor: colors.heartRedSoft },
  thumbWrap: {
    width: 118,
    height: 68,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: '#111',
  },
  thumbImg: { width: '100%', height: '100%' },
  durPill: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    backgroundColor: 'rgba(0,0,0,0.78)',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  durText: { color: '#FFF', fontSize: 9.5, fontWeight: '700' },
  playingBadge: {
    position: 'absolute',
    left: 4,
    top: 4,
    backgroundColor: colors.heartRed,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  playingBadgeText: { color: '#FFF', fontSize: 8.5, fontWeight: '800' },
  rowSeries: { fontSize: 10.5, fontWeight: '800', color: colors.flameText },
  rowTitle: { fontSize: 13, fontWeight: '800', color: colors.textPrimary, lineHeight: 17 },
  rowSub: { fontSize: 12.5, color: colors.textSecondary, lineHeight: 18 },

  modalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  modalRowActive: { backgroundColor: colors.heartRed },
  modalRowText: { fontSize: 13.5, fontWeight: '700', color: colors.textPrimary },
  modalSubHead: { fontSize: 11, fontWeight: '800', letterSpacing: 0.8, color: colors.textMuted },
  yearChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  yearChipActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  yearChipText: { fontSize: 12.5, fontWeight: '700', color: colors.textPrimary },
});
