import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import {
  TermoBiblicoGame,
  ConexoesBiblicasGame,
  QuizBiblicoGame,
  PassatemposBiblicosGame,
} from '../../components/games/AdultGames';
import {
  BolhasFrutosGame,
  ArcaMemoriaGame,
  ColorirBiblicoGame,
  PaesEPeixesGame,
  QuebraCabecaKidsGame,
  ModoProfessoraSalinha,
  KidsAgeMode,
  KidsGameId,
} from '../../components/games/KidsGames';
import {
  loadGameProgress,
  saveGameProgress,
  DEFAULT_PROGRESS,
  GameProgress,
  RCA_RANKING_SEED,
} from '../../lib/gameProgress';
import { AppIcon, ScreenContainer, Card, Badge, useToast } from '../../components/ui';
import { colors, spacing, radius, typography, fonts } from '../../theme/tokens';

type HubMode = 'adultos' | 'kids' | 'ranking';
type AdultGameId = 'termo' | 'conexoes' | 'quiz' | 'passatempos';

const ADULT_CARDS: Array<{ id: AdultGameId; titulo: string; sub: string; badge: string }> = [
  { id: 'termo', titulo: 'Palavra do Dia', sub: 'Termo Bíblico 5 letras', badge: 'Diário 🔥' },
  { id: 'conexoes', titulo: 'Conexões', sub: '4 grupos secretos', badge: 'Raciocínio' },
  { id: 'quiz', titulo: 'Quem Sou Eu?', sub: 'Quiz & Desafio EBD', badge: '+25 XP' },
  { id: 'passatempos', titulo: 'Passatempos', sub: 'Versículos & Caça-Palavras', badge: 'Clássico' },
];

const KIDS_CARDS: Array<{ id: KidsGameId; emoji: string; titulo: string; sub: string }> = [
  { id: 'bolhas', emoji: '🎈', titulo: 'Bolhas Frutos', sub: 'Estourar & Ouvir' },
  { id: 'arca', emoji: '⛵', titulo: 'Arca de Noé', sub: 'Memória dos Pares' },
  { id: 'colorir', emoji: '🎨', titulo: 'Colorir', sub: 'Pintar Histórias' },
  { id: 'paes', emoji: '🍞', titulo: 'Pães e Peixes', sub: 'Cestinha Milagre' },
  { id: 'puzzle', emoji: '🧩', titulo: 'Quebra-Cabeça', sub: 'Montar Cenas' },
  { id: 'professora', emoji: '👩‍🏫', titulo: 'Salinha', sub: 'Modo Professora' },
];

export default function JogosScreen() {
  const { showToast } = useToast();
  const [hubMode, setHubMode] = useState<HubMode>('adultos');
  const [adultGame, setAdultGame] = useState<AdultGameId>('termo');
  const [kidsGame, setKidsGame] = useState<KidsGameId>('bolhas');
  const [kidsAge, setKidsAge] = useState<KidsAgeMode>('pequenos');
  const [progress, setProgress] = useState<GameProgress>(DEFAULT_PROGRESS);

  useEffect(() => {
    loadGameProgress().then(setProgress);
  }, []);

  async function escolherMinhaRca(nome: string) {
    const next = await saveGameProgress({ ...progress, rcaNome: nome });
    setProgress(next);
    showToast(`Seus pontos agora somam para "${nome}"!`, 'success');
  }

  const rankingOrdenado = RCA_RANKING_SEED.map((r) => ({
    ...r,
    xpTotal: r.xpBase + (r.nome === progress.rcaNome ? progress.xp : 0),
  })).sort((a, b) => b.xpTotal - a.xpTotal);

  return (
    <ScreenContainer>
      {/* HERO GAMIFICAÇÃO + OFENSIVA 🔥 */}
      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroOverline}>IBPMCR JOGOS • PALAVRA EM AÇÃO</Text>
            <Text style={styles.heroTitle}>Jogos Bíblicos para Toda Família</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>🔥 {progress.streak}</Text>
            <Text style={styles.statLbl}>Dias seguidos</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>⚡ {progress.xp}</Text>
            <Text style={styles.statLbl}>XP Bíblico</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>⭐ {progress.kidsEstrelas}</Text>
            <Text style={styles.statLbl}>Estrelas Kids</Text>
          </View>
        </View>

        {/* SELETOR DE MODO */}
        <View style={styles.modeTabs}>
          <TouchableOpacity
            onPress={() => setHubMode('adultos')}
            style={[styles.modeTab, hubMode === 'adultos' && styles.modeTabActive]}
          >
            <Text style={[styles.modeTabText, hubMode === 'adultos' && styles.modeTabTextActive]}>
              🧠 Adultos
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setHubMode('kids')}
            style={[styles.modeTab, hubMode === 'kids' && styles.modeTabActive]}
          >
            <Text style={[styles.modeTabText, hubMode === 'kids' && styles.modeTabTextActive]}>
              🧸 Salinha Kids
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setHubMode('ranking')}
            style={[styles.modeTab, hubMode === 'ranking' && styles.modeTabActive]}
          >
            <Text style={[styles.modeTabText, hubMode === 'ranking' && styles.modeTabTextActive]}>
              🏆 RCAs
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ===================== MODO ADULTOS & JOVENS ===================== */}
      {hubMode === 'adultos' ? (
        <View style={{ gap: spacing.md }}>
          <View style={styles.selectorGrid}>
            {ADULT_CARDS.map((c) => {
              const active = adultGame === c.id;
              return (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setAdultGame(c.id)}
                  style={[styles.selectorCard, active && styles.selectorCardActive]}
                  accessibilityRole="button"
                >
                  <Text style={[styles.selectorBadge, active && { color: colors.flameGold }]}>
                    {c.badge}
                  </Text>
                  <Text style={[styles.selectorTitle, active && { color: colors.textInverse }]}>
                    {c.titulo}
                  </Text>
                  <Text style={[styles.selectorSub, active && { color: colors.textInverseSoft }]}>
                    {c.sub}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {adultGame === 'termo' ? <TermoBiblicoGame onProgressUpdate={setProgress} /> : null}
          {adultGame === 'conexoes' ? <ConexoesBiblicasGame onProgressUpdate={setProgress} /> : null}
          {adultGame === 'quiz' ? <QuizBiblicoGame onProgressUpdate={setProgress} /> : null}
          {adultGame === 'passatempos' ? <PassatemposBiblicosGame onProgressUpdate={setProgress} /> : null}
        </View>
      ) : null}

      {/* ===================== MODO SALINHA KIDS (3–10 ANOS) ===================== */}
      {hubMode === 'kids' ? (
        <View style={{ gap: spacing.md }}>
          {/* SELETOR DE FAIXA ETÁRIA */}
          <Card style={styles.ageCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.ageLabel}>Faixa etária da criança:</Text>
              <Badge label="100% Sem Anúncios" tone="green" />
            </View>
            <View style={styles.ageRow}>
              <TouchableOpacity
                onPress={() => setKidsAge('pequenos')}
                style={[styles.agePill, kidsAge === 'pequenos' && styles.agePillActive]}
              >
                <Text style={[styles.agePillTitle, kidsAge === 'pequenos' && { color: '#FFFFFF' }]}>
                  🐣 Pequenos (3–5 anos)
                </Text>
                <Text style={[styles.agePillSub, kidsAge === 'pequenos' && { color: '#F5EFE2' }]}>
                  Botões gigantes • Ícones e Voz
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setKidsAge('exploradores')}
                style={[styles.agePill, kidsAge === 'exploradores' && styles.agePillActive]}
              >
                <Text style={[styles.agePillTitle, kidsAge === 'exploradores' && { color: '#FFFFFF' }]}>
                  🦁 Exploradores (6–10)
                </Text>
                <Text style={[styles.agePillSub, kidsAge === 'exploradores' && { color: '#F5EFE2' }]}>
                  Mais pares e 9 peças
                </Text>
              </TouchableOpacity>
            </View>
          </Card>

          <View style={styles.kidsGrid}>
            {KIDS_CARDS.map((k) => {
              const active = kidsGame === k.id;
              return (
                <TouchableOpacity
                  key={k.id}
                  onPress={() => setKidsGame(k.id)}
                  style={[styles.kidsSelector, active && styles.kidsSelectorActive]}
                  accessibilityRole="button"
                >
                  <Text style={{ fontSize: 24 }}>{k.emoji}</Text>
                  <Text style={[styles.kidsSelTitle, active && { color: '#FFFFFF' }]}>{k.titulo}</Text>
                  <Text style={[styles.kidsSelSub, active && { color: '#F5EFE2' }]}>{k.sub}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {kidsGame === 'bolhas' ? <BolhasFrutosGame ageMode={kidsAge} onProgressUpdate={setProgress} /> : null}
          {kidsGame === 'arca' ? <ArcaMemoriaGame ageMode={kidsAge} onProgressUpdate={setProgress} /> : null}
          {kidsGame === 'colorir' ? <ColorirBiblicoGame onProgressUpdate={setProgress} /> : null}
          {kidsGame === 'paes' ? <PaesEPeixesGame onProgressUpdate={setProgress} /> : null}
          {kidsGame === 'puzzle' ? <QuebraCabecaKidsGame ageMode={kidsAge} onProgressUpdate={setProgress} /> : null}
          {kidsGame === 'professora' ? (
            <ModoProfessoraSalinha onOpenKidsGame={(g) => setKidsGame(g)} />
          ) : null}
        </View>
      ) : null}

      {/* ===================== RANKING AMIGÁVEL DAS RCAs ===================== */}
      {hubMode === 'ranking' ? (
        <View style={{ gap: spacing.md }}>
          <Card>
            <Badge label="Comunhão & Estudo da Palavra" tone="gold" />
            <Text style={styles.rankTitle}>Ranking Amigável das RCAs</Text>
            <Text style={styles.rankSub}>
              Toque na sua célula (RCA) para somar os pontos dos seus desafios bíblicos diários com os irmãos!
            </Text>

            <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
              {rankingOrdenado.map((r, i) => {
                const isMine = r.nome === progress.rcaNome;
                return (
                  <TouchableOpacity
                    key={r.nome}
                    onPress={() => escolherMinhaRca(r.nome)}
                    style={[styles.rankRow, isMine && styles.rankRowMine]}
                  >
                    <View style={styles.rankPos}>
                      <Text style={styles.rankPosText}>
                        {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.rankName}>
                        {r.nome} {isMine ? '(Sua RCA)' : ''}
                      </Text>
                      <Text style={styles.rankMeta}>{r.lider}</Text>
                    </View>
                    <View style={styles.rankXpPill}>
                      <AppIcon name="trophy-outline" size={14} color={colors.flameText} />
                      <Text style={styles.rankXpText}>{r.xpTotal} XP</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Card>
        </View>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.navyDark,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroOverline: { fontSize: 11, fontWeight: '700', letterSpacing: 1, color: colors.flameGold },
  heroTitle: { fontFamily: fonts.serif, fontSize: 26, fontWeight: '600', color: colors.textInverse, marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: spacing.sm },
  statBox: {
    flex: 1,
    backgroundColor: colors.navy,
    borderRadius: radius.md,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.navyLight,
  },
  statVal: { fontSize: 16, fontWeight: '800', color: colors.textInverse },
  statLbl: { fontSize: 11, color: colors.textInverseSoft, marginTop: 2 },
  modeTabs: {
    flexDirection: 'row',
    backgroundColor: colors.navy,
    borderRadius: radius.full,
    padding: 4,
    gap: 4,
  },
  modeTab: { flex: 1, paddingVertical: 9, borderRadius: radius.full, alignItems: 'center' },
  modeTabActive: { backgroundColor: colors.heartRed },
  modeTabText: { fontSize: 12, fontWeight: '700', color: colors.textInverseSoft },
  modeTabTextActive: { color: '#FFFFFF' },
  selectorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  selectorCard: {
    width: '48.5%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 2,
  },
  selectorCardActive: { backgroundColor: colors.navyDark, borderColor: colors.navyDark },
  selectorBadge: { fontSize: 11, fontWeight: '700', color: colors.heartRed },
  selectorTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  selectorSub: { fontSize: 12, color: colors.textSecondary },
  ageCard: { gap: spacing.sm },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ageLabel: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  ageRow: { flexDirection: 'row', gap: spacing.sm },
  agePill: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  agePillActive: { backgroundColor: colors.heartRed, borderColor: colors.heartRedDark },
  agePillTitle: { fontSize: 13, fontWeight: '800', color: colors.textPrimary },
  agePillSub: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  kidsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  kidsSelector: {
    width: '31.3%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    gap: 2,
  },
  kidsSelectorActive: { backgroundColor: colors.navyDark, borderColor: colors.navyDark },
  kidsSelTitle: { fontSize: 12, fontWeight: '800', color: colors.textPrimary, textAlign: 'center' },
  kidsSelSub: { fontSize: 10, color: colors.textSecondary, textAlign: 'center' },
  rankTitle: { ...typography.h2, color: colors.textPrimary },
  rankSub: { ...typography.caption, color: colors.textSecondary },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rankRowMine: { backgroundColor: colors.heartRedSoft, borderColor: colors.heartRed },
  rankPos: { width: 32, alignItems: 'center' },
  rankPosText: { fontSize: 18, fontWeight: '800', color: colors.textPrimary },
  rankName: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  rankMeta: { fontSize: 12, color: colors.textSecondary },
  rankXpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.flameSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  rankXpText: { fontSize: 12, fontWeight: '800', color: colors.flameText },
});
