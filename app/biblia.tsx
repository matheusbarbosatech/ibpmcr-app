import { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import { AppIcon, ScreenContainer, Card, SkeletonCard, ErrorState } from '../components/ui';
import { colors, spacing, radius, typography, fonts } from '../theme/tokens';

interface PassagemRapida {
  label: string;
  query: string;
  titulo: string;
}

const PASSAGENS_RAPIDAS: PassagemRapida[] = [
  { label: 'Salmos 23', query: 'Salmos+23', titulo: 'Salmos 23' },
  { label: 'Salmos 91', query: 'Salmos+91', titulo: 'Salmos 91' },
  { label: 'João 3', query: 'Joao+3', titulo: 'João 3' },
  { label: 'Romanos 8', query: 'Romanos+8', titulo: 'Romanos 8' },
  { label: '1 Coríntios 13', query: '1+Corintios+13', titulo: '1 Coríntios 13' },
  { label: 'Filipenses 4', query: 'Filipenses+4', titulo: 'Filipenses 4' },
  { label: 'Lucas 24:28-35', query: 'Lucas+24:28-35', titulo: 'Lucas 24:28-35' },
];

interface VersiculoApi {
  verse: number;
  text: string;
}

export default function BibliaScreen() {
  const [selecionada, setSelecionada] = useState<PassagemRapida>(PASSAGENS_RAPIDAS[0]);
  const [versiculos, setVersiculos] = useState<VersiculoApi[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState(17);

  const carregarPassagem = useCallback(async (passagem: PassagemRapida) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `https://bible-api.com/${passagem.query}?translation=almeida`
      );
      if (!res.ok) throw new Error('Não foi possível carregar o capítulo agora.');
      const json = await res.json();
      if (Array.isArray(json.verses) && json.verses.length > 0) {
        setVersiculos(
          json.verses.map((v: any) => ({
            verse: v.verse,
            text: String(v.text || '').replace(/\s+/g, ' ').trim(),
          }))
        );
      } else {
        throw new Error('Passagem não encontrada.');
      }
    } catch (e: any) {
      setError(e?.message || 'Verifique sua conexão com a internet.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregarPassagem(selecionada);
  }, [selecionada, carregarPassagem]);

  function compartilharCapitulo() {
    const resumo = versiculos
      .slice(0, 4)
      .map((v) => `${v.verse}. ${v.text}`)
      .join('\n');
    const msg = `📖 *${selecionada.titulo} (Almeida) — IBPM Carvalho Ramos*\n\n${resumo}\n\nLeia completo no app da igreja!`;
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  }

  return (
    <ScreenContainer>
      {/* BARRA DE LEITURA + CONTROLE DE FONTE A- / A+ */}
      <View style={styles.headerCard}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Text style={styles.overline}>BÍBLIA SAGRADA • ALMEIDA</Text>
            <Text style={styles.chapterTitle}>{selecionada.titulo}</Text>
          </View>

          <View style={styles.fontControls}>
            <TouchableOpacity
              onPress={() => setFontSize((s) => Math.max(14, s - 2))}
              style={styles.fontBtn}
              accessibilityLabel="Diminuir tamanho da letra"
            >
              <Text style={styles.fontBtnText}>A-</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setFontSize((s) => Math.min(26, s + 2))}
              style={styles.fontBtn}
              accessibilityLabel="Aumentar tamanho da letra"
            >
              <Text style={styles.fontBtnText}>A+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.chipsRow}>
          {PASSAGENS_RAPIDAS.map((p) => {
            const active = p.query === selecionada.query;
            return (
              <TouchableOpacity
                key={p.query}
                onPress={() => setSelecionada(p)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {p.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {loading ? (
        <SkeletonCard lines={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => carregarPassagem(selecionada)} />
      ) : (
        <Card style={styles.readingCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.readingHeading}>{selecionada.titulo}</Text>
            <TouchableOpacity onPress={compartilharCapitulo} style={styles.shareBtn}>
              <AppIcon name="share-social-outline" size={16} color={colors.heartRed} />
              <Text style={styles.shareText}>Compartilhar</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.versesWrap}>
            {versiculos.map((v) => (
              <Text
                key={v.verse}
                style={[
                  styles.verseText,
                  { fontSize, lineHeight: Math.round(fontSize * 1.6) },
                ]}
              >
                <Text style={styles.verseNum}>{v.verse} </Text>
                {v.text}
              </Text>
            ))}
          </View>
        </Card>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerCard: {
    backgroundColor: colors.navyDark,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  overline: {
    fontFamily: fonts.sans,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.1,
    color: colors.flameGold,
  },
  chapterTitle: {
    fontFamily: fonts.serif,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '600',
    color: colors.textInverse,
  },
  fontControls: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  fontBtn: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.md,
  },
  fontBtnText: {
    color: colors.textInverse,
    fontSize: 13,
    fontWeight: '700',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  chipActive: {
    backgroundColor: colors.heartRed,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textInverseSoft,
  },
  chipTextActive: {
    color: colors.textInverse,
  },
  readingCard: {
    padding: spacing.xl,
    gap: spacing.lg,
  },
  readingHeading: {
    fontFamily: fonts.serif,
    fontSize: 24,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  shareText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.heartRed,
  },
  versesWrap: {
    gap: spacing.md,
  },
  verseText: {
    fontFamily: fonts.serif,
    color: colors.textPrimary,
  },
  verseNum: {
    fontFamily: fonts.sans,
    fontSize: 12,
    fontWeight: '700',
    color: colors.heartRed,
  },
});
