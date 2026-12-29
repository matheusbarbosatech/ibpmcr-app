import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Linking,
  StyleSheet,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import {
  BIBLE_BOOKS,
  BibleBook,
  BibleTranslation,
  BibleVerse,
  QUICK_PASSAGES,
  fetchBibleChapter,
} from '../lib/bibleData';
import {
  AppIcon,
  Card,
  Button,
  AppModal,
  SkeletonCard,
  ErrorState,
  useToast,
} from './ui';
import { colors, spacing, radius, fonts } from '../theme/tokens';

interface InlineBibleReaderProps {
  compact?: boolean; // true quando embutida embaixo do vídeo do Culto!
  initialBookId?: number;
  initialChapter?: number;
}

/**
 * Leitor Bíblico completo (66 livros ARA/NTLH + cache offline)
 * Reutilizado tanto na aba "Bíblia" quanto EMBAIXO do player de vídeo em "Cultos"!
 */
export function InlineBibleReader({
  compact = false,
  initialBookId = 19,
  initialChapter = 23,
}: InlineBibleReaderProps) {
  const { showToast } = useToast();

  const [bookId, setBookId] = useState<number>(initialBookId);
  const [chapter, setChapter] = useState<number>(initialChapter);
  const [translation, setTranslation] = useState<BibleTranslation>('ARA');

  const [versiculos, setVersiculos] = useState<BibleVerse[]>([]);
  const [isOffline, setIsOffline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState(compact ? 16 : 17);

  // Modal seletor completo de Livros (66) e Capítulos
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerStep, setPickerStep] = useState<'livro' | 'capitulo'>('livro');
  const [pickerTestament, setPickerTestament] = useState<'AT' | 'NT'>('NT');
  const [buscaLivro, setBuscaLivro] = useState('');
  const [tempBook, setTempBook] = useState<BibleBook>(BIBLE_BOOKS[18]);

  const currentBook = useMemo(
    () => BIBLE_BOOKS.find((b) => b.id === bookId) || BIBLE_BOOKS[18],
    [bookId]
  );

  const carregar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchBibleChapter(bookId, chapter, translation);
      setVersiculos(res.verses);
      setIsOffline(res.offline);
    } catch (e: any) {
      setError(e?.message || 'Erro ao carregar capítulo.');
    } finally {
      setLoading(false);
    }
  }, [bookId, chapter, translation]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const livrosFiltrados = useMemo(() => {
    const q = buscaLivro.trim().toLowerCase();
    if (q) {
      return BIBLE_BOOKS.filter(
        (b) => b.nome.toLowerCase().includes(q) || b.abrev.toLowerCase().includes(q)
      );
    }
    return BIBLE_BOOKS.filter((b) => b.testamento === pickerTestament);
  }, [buscaLivro, pickerTestament]);

  function abrirSeletor() {
    setTempBook(currentBook);
    setPickerTestament(currentBook.testamento);
    setPickerStep('livro');
    setBuscaLivro('');
    setPickerOpen(true);
  }

  function irCapituloAnterior() {
    if (chapter > 1) {
      setChapter(chapter - 1);
    } else if (bookId > 1) {
      const prev = BIBLE_BOOKS.find((b) => b.id === bookId - 1);
      if (prev) {
        setBookId(prev.id);
        setChapter(prev.capitulos);
      }
    }
  }

  function irProximoCapitulo() {
    if (chapter < currentBook.capitulos) {
      setChapter(chapter + 1);
    } else if (bookId < 66) {
      setBookId(bookId + 1);
      setChapter(1);
    }
  }

  async function copiarVersiculo(v: BibleVerse) {
    const txt = `"${v.text}" — ${currentBook.nome} ${chapter}:${v.verse} (${translation})`;
    try {
      await Clipboard.setStringAsync(txt);
    } catch {}
    showToast(`${currentBook.abrev} ${chapter}:${v.verse} copiado!`, 'success');
  }

  function compartilharCapitulo() {
    const resumo = versiculos
      .slice(0, 5)
      .map((v) => `${v.verse}. ${v.text}`)
      .join('\n');
    const msg = `📖 *${currentBook.nome} ${chapter} (${translation}) — IBPM Carvalho Ramos*\n\n${resumo}\n\nLeia a Bíblia completa no app da IBPMCR!`;
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  }

  return (
    <View style={{ gap: spacing.md }}>
      {/* MODO COMPACTO (EMBAIXO DO VÍDEO DO CULTO) vs MODO DEDICADO (ABA BÍBLIA) */}
      {compact ? (
        <Card style={styles.compactCard}>
          <View style={styles.compactHeader}>
            <TouchableOpacity onPress={abrirSeletor} style={styles.compactBookBtn}>
              <Text style={styles.compactTitle}>
                {currentBook.nome} {chapter}
              </Text>
              <Text style={styles.compactCaret}>▾</Text>
            </TouchableOpacity>

            <View style={styles.compactControls}>
              <TouchableOpacity
                onPress={abrirSeletor}
                style={styles.lightSelectBtn}
              >
                <Text style={styles.lightSelectText}>Trocar Livro ▾</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setTranslation((t) => (t === 'ARA' ? 'NTLH' : 'ARA'))}
                style={styles.lightSelectBtn}
              >
                <Text style={styles.lightSelectText}>{translation} ▾</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setFontSize((s) => (s >= 22 ? 15 : s + 2))}
                style={styles.lightSelectBtn}
              >
                <Text style={styles.lightSelectText}>A-/A+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {loading ? (
            <SkeletonCard lines={4} />
          ) : error ? (
            <ErrorState message={error} onRetry={carregar} />
          ) : (
            <>
              <View style={styles.versesWrap}>
                {versiculos.map((v) => (
                  <TouchableOpacity key={v.verse} activeOpacity={0.7} onPress={() => copiarVersiculo(v)}>
                    <Text
                      style={[
                        styles.verseText,
                        { fontSize, lineHeight: Math.round(fontSize * 1.58) },
                      ]}
                    >
                      <Text style={styles.verseNum}>{v.verse} </Text>
                      {v.text}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.navChaptersRow}>
                <Button
                  label="← Anterior"
                  variant="outline"
                  onPress={irCapituloAnterior}
                  disabled={bookId === 1 && chapter === 1}
                  style={{ flex: 1, minHeight: 38 }}
                />
                <Button
                  label="Próximo →"
                  variant="navy"
                  onPress={irProximoCapitulo}
                  disabled={bookId === 66 && chapter === currentBook.capitulos}
                  style={{ flex: 1, minHeight: 38 }}
                />
              </View>
            </>
          )}
        </Card>
      ) : (
        <>
          <View style={styles.headerCard}>
            <View style={styles.rowBetween}>
              <TouchableOpacity onPress={abrirSeletor} style={{ flex: 1 }} accessibilityRole="button">
                <Text style={styles.overline}>
                  BÍBLIA SAGRADA • {translation} {isOffline ? '• OFFLINE' : ''}
                </Text>
                <View style={styles.titleRow}>
                  <Text style={styles.chapterTitle}>
                    {currentBook.nome} {chapter}
                  </Text>
                  <AppIcon name="arrow-forward" size={16} color={colors.flameGold} />
                </View>
              </TouchableOpacity>

              <View style={styles.fontControls}>
                <TouchableOpacity
                  onPress={() => setTranslation((t) => (t === 'ARA' ? 'NTLH' : 'ARA'))}
                  style={styles.trBtn}
                >
                  <Text style={styles.trBtnText}>{translation}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setFontSize((s) => Math.max(14, s - 2))} style={styles.fontBtn}>
                  <Text style={styles.fontBtnText}>A-</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setFontSize((s) => Math.min(26, s + 2))} style={styles.fontBtn}>
                  <Text style={styles.fontBtnText}>A+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Button
              label="Escolher Livro ou Capítulo (66 Livros)"
              icon="book-outline"
              variant="white"
              onPress={abrirSeletor}
            />

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
              {QUICK_PASSAGES.map((p) => {
                const active = p.bookId === bookId && p.chapter === chapter;
                return (
                  <TouchableOpacity
                    key={p.label}
                    onPress={() => {
                      setBookId(p.bookId);
                      setChapter(p.chapter);
                    }}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{p.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {loading ? (
            <SkeletonCard lines={8} />
          ) : error ? (
            <ErrorState message={error} onRetry={carregar} />
          ) : (
            <Card style={styles.readingCard}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={styles.readingHeading}>
                    {currentBook.nome} {chapter}
                  </Text>
                  <Text style={styles.tapHint}>Toque em qualquer versículo para copiar</Text>
                </View>
                <TouchableOpacity onPress={compartilharCapitulo} style={styles.shareBtn}>
                  <AppIcon name="share-social-outline" size={16} color={colors.heartRed} />
                  <Text style={styles.shareText}>Enviar</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.versesWrap}>
                {versiculos.map((v) => (
                  <TouchableOpacity key={v.verse} activeOpacity={0.7} onPress={() => copiarVersiculo(v)}>
                    <Text
                      style={[
                        styles.verseText,
                        { fontSize, lineHeight: Math.round(fontSize * 1.62) },
                      ]}
                    >
                      <Text style={styles.verseNum}>{v.verse} </Text>
                      {v.text}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.navChaptersRow}>
                <Button
                  label="← Anterior"
                  variant="outline"
                  onPress={irCapituloAnterior}
                  disabled={bookId === 1 && chapter === 1}
                  style={{ flex: 1 }}
                />
                <Button
                  label="Próximo →"
                  variant="navy"
                  onPress={irProximoCapitulo}
                  disabled={bookId === 66 && chapter === currentBook.capitulos}
                  style={{ flex: 1 }}
                />
              </View>
            </Card>
          )}
        </>
      )}

      {/* MODAL SELETOR COMPLETO DE LIVROS (66) E CAPÍTULOS */}
      <AppModal
        visible={pickerOpen}
        title={pickerStep === 'livro' ? 'Escolher Livro da Bíblia' : `${tempBook.nome} — Escolha o Capítulo`}
        onClose={() => setPickerOpen(false)}
      >
        {pickerStep === 'livro' ? (
          <View style={{ gap: spacing.sm }}>
            <TextInput
              style={styles.modalInput}
              placeholder="Buscar livro (Ex: Salmos, João, Atos...)"
              placeholderTextColor={colors.textMuted}
              value={buscaLivro}
              onChangeText={setBuscaLivro}
            />
            {!buscaLivro.trim() ? (
              <View style={styles.testamentRow}>
                {(['AT', 'NT'] as const).map((t) => {
                  const active = pickerTestament === t;
                  return (
                    <TouchableOpacity
                      key={t}
                      onPress={() => setPickerTestament(t)}
                      style={[styles.testamentBtn, active && styles.testamentBtnActive]}
                    >
                      <Text style={[styles.testamentText, active && { color: '#FFF' }]}>
                        {t === 'AT' ? 'Antigo Testamento (39)' : 'Novo Testamento (27)'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : null}

            <ScrollView style={{ maxHeight: 330 }} contentContainerStyle={styles.booksGrid}>
              {livrosFiltrados.map((b) => (
                <TouchableOpacity
                  key={b.id}
                  onPress={() => {
                    setTempBook(b);
                    if (b.capitulos === 1) {
                      setBookId(b.id);
                      setChapter(1);
                      setPickerOpen(false);
                    } else {
                      setPickerStep('capitulo');
                    }
                  }}
                  style={[styles.bookCell, b.id === bookId && styles.bookCellActive]}
                >
                  <Text style={[styles.bookCellText, b.id === bookId && { color: '#FFF' }]} numberOfLines={1}>
                    {b.nome}
                  </Text>
                  <Text style={[styles.bookCellSub, b.id === bookId && { color: '#FDE68A' }]}>
                    {b.capitulos} cap.
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        ) : (
          <View style={{ gap: spacing.md }}>
            <TouchableOpacity onPress={() => setPickerStep('livro')}>
              <Text style={styles.backToBooks}>← Trocar de livro</Text>
            </TouchableOpacity>
            <ScrollView style={{ maxHeight: 330 }} contentContainerStyle={styles.chaptersGrid}>
              {Array.from({ length: tempBook.capitulos }, (_, i) => i + 1).map((num) => {
                const isCurr = tempBook.id === bookId && num === chapter;
                return (
                  <TouchableOpacity
                    key={num}
                    onPress={() => {
                      setBookId(tempBook.id);
                      setChapter(num);
                      setPickerOpen(false);
                    }}
                    style={[styles.capCell, isCurr && styles.capCellActive]}
                  >
                    <Text style={[styles.capCellText, isCurr && { color: '#FFF' }]}>{num}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}
      </AppModal>
    </View>
  );
}

const styles = StyleSheet.create({
  compactCard: { padding: spacing.md, gap: spacing.md },
  compactHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: spacing.sm,
  },
  compactBookBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  compactTitle: { fontFamily: fonts.serif, fontSize: 20, fontWeight: '700', color: colors.textPrimary },
  compactCaret: { fontSize: 13, color: colors.heartRed, fontWeight: '800' },
  compactControls: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  lightSelectBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  lightSelectText: { fontSize: 11.5, fontWeight: '700', color: colors.textPrimary },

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
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  overline: { fontFamily: fonts.sans, fontSize: 10, fontWeight: '800', letterSpacing: 1, color: colors.flameGold },
  chapterTitle: { fontFamily: fonts.serif, fontSize: 25, lineHeight: 30, fontWeight: '700', color: colors.textInverse },
  fontControls: { flexDirection: 'row', gap: 5 },
  trBtn: { backgroundColor: colors.heartRed, paddingHorizontal: 10, paddingVertical: 7, borderRadius: radius.md },
  trBtnText: { color: '#FFF', fontSize: 11.5, fontWeight: '800' },
  fontBtn: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radius.md,
  },
  fontBtnText: { color: colors.textInverse, fontSize: 12, fontWeight: '700' },
  chipsRow: { gap: 6, paddingVertical: 2 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.full, backgroundColor: 'rgba(255,255,255,0.09)' },
  chipActive: { backgroundColor: colors.heartRed },
  chipText: { fontSize: 12, fontWeight: '700', color: colors.textInverseSoft },
  chipTextActive: { color: colors.textInverse },
  readingCard: { padding: spacing.lg, gap: spacing.md },
  readingHeading: { fontFamily: fonts.serif, fontSize: 23, fontWeight: '700', color: colors.textPrimary },
  tapHint: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.heartRedSoft,
  },
  shareText: { fontSize: 12, fontWeight: '700', color: colors.heartRed },
  versesWrap: { gap: spacing.md },
  verseText: { fontFamily: fonts.serif, color: colors.textPrimary },
  verseNum: { fontFamily: fonts.sans, fontSize: 12, fontWeight: '800', color: colors.heartRed },
  navChaptersRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  modalInput: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.textPrimary,
  },
  testamentRow: { flexDirection: 'row', gap: 6 },
  testamentBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  testamentBtnActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  testamentText: { fontSize: 12, fontWeight: '700', color: colors.textSecondary },
  booksGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingBottom: 8 },
  bookCell: {
    width: '48.5%',
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  bookCellActive: { backgroundColor: colors.heartRed, borderColor: colors.heartRed },
  bookCellText: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  bookCellSub: { fontSize: 10.5, color: colors.textMuted, marginTop: 2 },
  backToBooks: { fontSize: 13, fontWeight: '700', color: colors.heartRed },
  chaptersGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 8 },
  capCell: {
    width: 48,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  capCellActive: { backgroundColor: colors.heartRed, borderColor: colors.heartRed },
  capCellText: { fontSize: 14, fontWeight: '800', color: colors.textPrimary },
});
