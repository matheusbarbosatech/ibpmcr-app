import React, { useEffect, useState } from 'react';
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
import { supabase } from '../lib/supabase';
import { CHURCH_INFO } from '../lib/churchConfig';
import { AppIcon, ScreenContainer, Card, useToast } from '../components/ui';
import { colors, spacing, radius, typography, fonts } from '../theme/tokens';

const STORAGE_KEY = 'ibpmcr_anotacoes_pregacao_v1';

interface PregacaoItem {
  videoId: string;
  titulo: string;
  serie: string;
  data: string;
}

// Cultos e pregações reais do canal oficial @ibpmcr
const PREGACOES_OFICIAIS: PregacaoItem[] = [
  {
    videoId: 'tZiVakeLDlY',
    titulo: 'Domingo — Culto de Natal',
    serie: 'Culto Especial',
    data: '20/12/2026',
  },
  {
    videoId: 'IbqCzFyfMxA',
    titulo: 'Domingo de Celebração — O Convite',
    serie: 'Domingo de Celebração',
    data: '13/12/2026',
  },
  {
    videoId: 'rvpamcQXgeM',
    titulo: 'Quarta Profética — Culto de Poder e Milagres',
    serie: 'Quarta Profética',
    data: '09/12/2026',
  },
  {
    videoId: 'J4djDktYqfc',
    titulo: 'Domingo — Santa Ceia do Senhor',
    serie: 'Santa Ceia',
    data: '06/12/2026',
  },
  {
    videoId: 'sTsWf45Bz6Q',
    titulo: 'Domingo de Celebração',
    serie: 'Domingo de Celebração',
    data: '29/11/2026',
  },
];

function extractYouTubeId(urlOrId: string): string {
  if (!urlOrId) return '';
  const trimmed = urlOrId.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/(?:v=|youtu\.be\/|live\/|embed\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : '';
}

export default function CultosScreen() {
  const { showToast } = useToast();
  const [aoVivo, setAoVivo] = useState(false);
  const [videoAtivo, setVideoAtivo] = useState<PregacaoItem>(PREGACOES_OFICIAIS[0]);
  const [anotacoes, setAnotacoes] = useState('');

  useEffect(() => {
    supabase
      .from('configuracoes_igreja')
      .select('*')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setAoVivo(!!data.culto_ao_vivo);
          const idAdmin = extractYouTubeId(
            data.youtube_video_id || data.link_youtube_ao_vivo || ''
          );
          if (idAdmin) {
            setVideoAtivo({
              videoId: idAdmin,
              titulo: data.titulo_culto_destaque || 'Transmissão Oficial IBPMCR',
              serie: data.culto_ao_vivo ? 'Ao Vivo Agora' : 'Destaque Pastoral',
              data: 'Oficial @ibpmcr',
            });
          }
        }
      });

    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved) setAnotacoes(saved);
      })
      .catch(() => {});
  }, []);

  function salvarAnotacoes(texto: string) {
    setAnotacoes(texto);
    AsyncStorage.setItem(STORAGE_KEY, texto).catch(() => {});
  }

  function compartilharAnotacoes() {
    if (!anotacoes.trim()) {
      showToast('Escreva suas anotações da pregação primeiro.', 'error');
      return;
    }
    const msg = `📖 *Minhas Anotações — ${videoAtivo.titulo} (IBPMCR)*\n\n${anotacoes.trim()}`;
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  }

  const embedUrl = `https://www.youtube.com/embed/${videoAtivo.videoId}?rel=0&modestbranding=1&playsinline=1`;

  return (
    <ScreenContainer>
      {/* PLAYER YOUTUBE NATIVO EMBUTIDO (Roda 100% dentro do App na Web, Android e iOS!) */}
      <View style={styles.playerCard}>
        <View style={styles.liveRow}>
          <View
            style={[
              styles.dot,
              { backgroundColor: aoVivo ? colors.heartRed : colors.flameGold },
            ]}
          />
          <Text style={styles.liveLabel}>
            {aoVivo ? 'TRANSMISSÃO AO VIVO AGORA' : `${videoAtivo.serie.toUpperCase()} • ${videoAtivo.data}`}
          </Text>
        </View>

        <Text style={styles.playerTitle}>{videoAtivo.titulo}</Text>

        <View style={styles.playerFrame}>
          {Platform.OS === 'web' ? (
            React.createElement('iframe', {
              src: embedUrl,
              title: videoAtivo.titulo,
              style: { width: '100%', height: '100%', border: 0 },
              allow:
                'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
              allowFullScreen: true,
            })
          ) : (
            <WebView
              source={{ uri: embedUrl }}
              style={{ flex: 1, backgroundColor: '#000' }}
              allowsFullscreenVideo
              allowsInlineMediaPlayback
              mediaPlaybackRequiresUserAction={false}
              javaScriptEnabled
            />
          )}
        </View>

        <View style={styles.playerFooter}>
          <Text style={styles.playerHint}>Reproduzindo direto no app • Canal @ibpmcr</Text>
          <TouchableOpacity
            onPress={() => Linking.openURL(`https://www.youtube.com/watch?v=${videoAtivo.videoId}`)}
          >
            <Text style={styles.openYtLink}>Abrir no YouTube →</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* BIBLIOTECA DE CULTOS RECENTES (Troca no player acima sem sair do app!) */}
      <Card>
        <Text style={styles.sectionTitle}>Assistir Outros Cultos</Text>
        <Text style={styles.sub}>
          Toque em qualquer culto abaixo para assistir imediatamente no player acima.
        </Text>
        <View style={styles.listWrap}>
          {PREGACOES_OFICIAIS.map((item, idx) => {
            const ativo = videoAtivo.videoId === item.videoId;
            return (
              <TouchableOpacity
                key={item.videoId}
                activeOpacity={0.8}
                onPress={() => {
                  setVideoAtivo(item);
                  showToast(`Carregando: ${item.titulo}`, 'info');
                }}
                style={[
                  styles.sermonRow,
                  ativo && styles.sermonRowActive,
                  idx === PREGACOES_OFICIAIS.length - 1 && { borderBottomWidth: 0 },
                ]}
              >
                <Image
                  source={{ uri: `https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg` }}
                  style={styles.thumb}
                  accessibilityLabel={item.titulo}
                />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.sermonSerie}>
                    {ativo ? '● REPRODUZINDO' : `${item.serie} • ${item.data}`}
                  </Text>
                  <Text style={styles.sermonTitle} numberOfLines={2}>
                    {item.titulo}
                  </Text>
                </View>
                <AppIcon
                  name="logo-youtube"
                  size={20}
                  color={ativo ? colors.heartRed : colors.textMuted}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      </Card>

      {/* BLOCO DE ANOTAÇÕES DA PREGAÇÃO */}
      <Card>
        <View style={styles.rowBetween}>
          <Text style={styles.sectionTitle}>Minhas Anotações da Pregação</Text>
          <TouchableOpacity onPress={compartilharAnotacoes} style={styles.shareBtn}>
            <AppIcon name="share-social-outline" size={15} color={colors.heartRed} />
            <Text style={styles.shareText}>WhatsApp</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.sub}>
          Anote os pontos da Palavra enquanto assiste ao culto — salvo automaticamente.
        </Text>
        <TextInput
          style={styles.notesInput}
          placeholder="Escreva aqui os versículos e o que Deus falou ao seu coração..."
          placeholderTextColor={colors.textMuted}
          multiline
          textAlignVertical="top"
          value={anotacoes}
          onChangeText={salvarAnotacoes}
        />
        <View style={styles.notesFooter}>
          <Text style={styles.savedHint}>Salvo neste aparelho</Text>
          {anotacoes.length > 0 ? (
            <TouchableOpacity
              onPress={() => {
                salvarAnotacoes('');
                showToast('Anotações limpas.', 'info');
              }}
            >
              <Text style={styles.clearLink}>Limpar</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  playerCard: {
    backgroundColor: colors.navyDark,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  liveLabel: {
    fontFamily: fonts.sans,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
    color: colors.flameGold,
  },
  playerTitle: {
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '600',
    color: colors.textInverse,
  },
  playerFrame: {
    width: '100%',
    aspectRatio: 16 / 9,
    minHeight: 210,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  playerFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  playerHint: {
    fontSize: 12,
    color: colors.textInverseSoft,
  },
  openYtLink: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.flameGold,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  sectionTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  sub: { ...typography.caption, color: colors.textSecondary },
  shareBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  shareText: { fontSize: 12, fontWeight: '700', color: colors.heartRed },
  notesInput: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    padding: spacing.md,
    minHeight: 130,
    fontSize: 14,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  notesFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  savedHint: { fontSize: 11, color: colors.textMuted },
  clearLink: { fontSize: 12, fontWeight: '600', color: colors.danger },
  listWrap: { marginTop: spacing.xs },
  sermonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sermonRowActive: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
  },
  thumb: {
    width: 96,
    height: 54,
    borderRadius: radius.sm,
    backgroundColor: colors.navyDark,
  },
  sermonSerie: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.heartRed,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  sermonTitle: { ...typography.bodyBold, color: colors.textPrimary, fontSize: 14, lineHeight: 19 },
});
