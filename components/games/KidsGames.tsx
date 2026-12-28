import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, Platform, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import {
  KIDS_FRUTOS_BOLHAS,
  KIDS_ARCA_ANIMAIS,
  KIDS_COLORING_SCENES,
  KIDS_PALETTE,
  KIDS_PUZZLE_STORIES,
  SALINHA_LICOES_PROFESSORA,
} from '../../lib/gamesData';
import { awardGamePoints, GameProgress } from '../../lib/gameProgress';
import { AppIcon, Card, Badge, Button, useToast } from '../ui';
import { colors, spacing, radius, typography } from '../../theme/tokens';

export type KidsAgeMode = 'pequenos' | 'exploradores';
export type KidsGameId = 'bolhas' | 'arca' | 'colorir' | 'paes' | 'puzzle' | 'professora';

function speakKidPtBr(text: string) {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'pt-BR';
      utter.rate = 0.96;
      utter.pitch = 1.15;
      window.speechSynthesis.speak(utter);
    } catch {}
  }
}

/* ============================================================================
 * 1. ESTOURE OS FRUTOS DO ESPÍRITO (POP-IT / BOLHAS — PERFEITO PARA 3–5 ANOS!)
 * ============================================================================ */
export function BolhasFrutosGame({
  ageMode,
  onProgressUpdate,
}: {
  ageMode: KidsAgeMode;
  onProgressUpdate: (p: GameProgress) => void;
}) {
  const { showToast } = useToast();
  const [popped, setPopped] = useState<string[]>([]);
  const [mensagem, setMensagem] = useState('Toque nas bolhas coloridas para estourar os Frutos do Espírito! ✨');
  const [rodada, setRodada] = useState(1);

  const items = ageMode === 'pequenos' ? KIDS_FRUTOS_BOLHAS.slice(0, 6) : KIDS_FRUTOS_BOLHAS;

  async function estourar(item: (typeof KIDS_FRUTOS_BOLHAS)[number]) {
    if (popped.includes(item.id)) return;
    const next = [...popped, item.id];
    setPopped(next);
    setMensagem(`${item.emoji} ${item.label}! ${item.frase}`);
    speakKidPtBr(`${item.label}! ${item.frase}`);

    if (next.length === items.length) {
      const p = await awardGamePoints(20, { isKidsStar: 3 });
      onProgressUpdate(p);
      showToast('⭐⭐⭐ Parabéns!! Você estourou todos os Frutos do Espírito!', 'success');
    }
  }

  function reiniciar() {
    setPopped([]);
    setRodada((r) => r + 1);
    setMensagem('Novas bolhinhas mágicas apareceram! Toque para estourar! 🎈');
  }

  return (
    <Card style={styles.kidsCard}>
      <View style={styles.rowBetween}>
        <Badge label={`Bolhas dos Frutos • Rodada ${rodada}`} tone="gold" />
        <Text style={styles.starsText}>⭐ {popped.length}/{items.length}</Text>
      </View>

      <View style={styles.speechBubble}>
        <Text style={styles.speechText}>{mensagem}</Text>
      </View>

      <View style={styles.bubbleGrid}>
        {items.map((item) => {
          const isPop = popped.includes(item.id);
          return (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.75}
              onPress={() => estourar(item)}
              style={[
                styles.bubbleBtn,
                {
                  backgroundColor: isPop ? colors.surfaceAlt : item.cor,
                  borderColor: isPop ? colors.border : '#FFFFFF',
                },
              ]}
              accessibilityRole="button"
            >
              <Text style={styles.bubbleEmoji}>{isPop ? '⭐' : item.emoji}</Text>
              <Text style={[styles.bubbleLabel, { color: isPop ? colors.textMuted : '#FFFFFF' }]}>
                {isPop ? 'Pop!' : item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {popped.length === items.length ? (
        <Button label="Jogar Mais Uma Vez! 🎈" variant="primary" onPress={reiniciar} />
      ) : null}
    </Card>
  );
}

/* ============================================================================
 * 2. ARCA DE NOÉ — JOGO DA MEMÓRIA DOS PARES (4 PARES PEQUENOS / 6 PARES EXP.)
 * ============================================================================ */
interface MemCard {
  uid: string;
  animalId: string;
  emoji: string;
  nome: string;
  som: string;
}

function buildDeck(pairCount: number): MemCard[] {
  const chosen = KIDS_ARCA_ANIMAIS.slice(0, pairCount);
  const doubled: MemCard[] = [];
  chosen.forEach((a) => {
    doubled.push({ uid: `${a.id}-1`, animalId: a.id, emoji: a.emoji, nome: a.nome, som: a.som });
    doubled.push({ uid: `${a.id}-2`, animalId: a.id, emoji: a.emoji, nome: a.nome, som: a.som });
  });
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export function ArcaMemoriaGame({
  ageMode,
  onProgressUpdate,
}: {
  ageMode: KidsAgeMode;
  onProgressUpdate: (p: GameProgress) => void;
}) {
  const { showToast } = useToast();
  const pairCount = ageMode === 'pequenos' ? 4 : 6;
  const [deck, setDeck] = useState<MemCard[]>(() => buildDeck(pairCount));
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [banner, setBanner] = useState('Encontre os pares de bichinhos para entrar na Arca de Noé! ⛵');

  // Recria o deck quando alterna idade
  React.useEffect(() => {
    setDeck(buildDeck(pairCount));
    setFlipped([]);
    setMatched([]);
    setBanner('Encontre os pares de bichinhos para entrar na Arca de Noé! ⛵');
  }, [pairCount]);

  function tocarCarta(card: MemCard) {
    if (flipped.length >= 2 || flipped.includes(card.uid) || matched.includes(card.animalId)) return;
    const nextFlipped = [...flipped, card.uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const [c1, c2] = nextFlipped.map((id) => deck.find((d) => d.uid === id)!);
      if (c1.animalId === c2.animalId) {
        const nextMatched = [...matched, c1.animalId];
        setMatched(nextMatched);
        setFlipped([]);
        setBanner(`🎉 ${c1.emoji} Par de ${c1.nome} entrou na Arca! (${c1.som})`);
        speakKidPtBr(`Muito bem! O par de ${c1.nome} entrou na Arca! ${c1.som}`);

        if (nextMatched.length === pairCount) {
          awardGamePoints(30, { isKidsStar: 4 }).then(onProgressUpdate);
          showToast('🌈 Todos os bichinhos estão seguros na Arca! +4 estrelas!', 'success');
        }
      } else {
        setTimeout(() => setFlipped([]), 850);
      }
    }
  }

  return (
    <Card style={styles.kidsCard}>
      <View style={styles.rowBetween}>
        <Badge label={`Arca de Noé (${pairCount} pares)`} tone="red" />
        <Text style={styles.starsText}>⛵ {matched.length}/{pairCount}</Text>
      </View>

      <View style={styles.speechBubble}>
        <Text style={styles.speechText}>{banner}</Text>
      </View>

      <View style={styles.memGrid}>
        {deck.map((c) => {
          const isOpen = flipped.includes(c.uid) || matched.includes(c.animalId);
          const isDone = matched.includes(c.animalId);
          return (
            <TouchableOpacity
              key={c.uid}
              onPress={() => tocarCarta(c)}
              style={[
                styles.memCard,
                ageMode === 'pequenos' && styles.memCardLarge,
                isOpen && styles.memCardOpen,
                isDone && styles.memCardDone,
              ]}
              accessibilityRole="button"
            >
              <Text style={styles.memEmoji}>{isOpen ? c.emoji : '❓'}</Text>
              {isOpen ? <Text style={styles.memLabel}>{c.nome}</Text> : null}
            </TouchableOpacity>
          );
        })}
      </View>

      <Button
        label="Embaralhar Nova Arca ⛵"
        variant="navy"
        onPress={() => {
          setDeck(buildDeck(pairCount));
          setFlipped([]);
          setMatched([]);
          setBanner('Encontre os pares de bichinhos para entrar na Arca de Noé! ⛵');
        }}
      />
    </Card>
  );
}

/* ============================================================================
 * 3. CADERNO DE COLORIR BÍBLICO (TOQUE NA COR + TOQUE NA ÁREA DO DESENHO!)
 * ============================================================================ */
export function ColorirBiblicoGame({
  onProgressUpdate,
}: {
  onProgressUpdate: (p: GameProgress) => void;
}) {
  const { showToast } = useToast();
  const [sceneIdx, setSceneIdx] = useState(0);
  const scene = KIDS_COLORING_SCENES[sceneIdx];
  const [selectedColor, setSelectedColor] = useState(KIDS_PALETTE[0].hex);
  const [painted, setPainted] = useState<Record<string, string>>({});

  function pintarParte(parteId: string, label: string) {
    setPainted((prev) => ({ ...prev, [parteId]: selectedColor }));
    speakKidPtBr(`Pintou ${label}!`);
  }

  async function finalizarDesenho() {
    const p = await awardGamePoints(25, { isKidsStar: 3 });
    onProgressUpdate(p);
    speakKidPtBr('Que desenho lindo! Papai do Céu amou a sua arte!');
    showToast('🎨 Obra de arte salva no seu coração! +3 estrelinhas!', 'success');
  }

  return (
    <Card style={styles.kidsCard}>
      <View style={styles.rowBetween}>
        <Badge label="Caderno de Colorir Bíblico" tone="gold" />
        <TouchableOpacity
          onPress={() => {
            setSceneIdx((i) => (i + 1) % KIDS_COLORING_SCENES.length);
            setPainted({});
          }}
          style={styles.switchSceneBtn}
        >
          <Text style={styles.switchSceneText}>Trocar Desenho →</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.kidsTitle}>{scene.titulo}</Text>
      <Text style={styles.kidsSub}>{scene.versiculo}</Text>

      {/* PALETA GIGANTE */}
      <View style={styles.paletteRow}>
        {KIDS_PALETTE.map((c) => {
          const active = selectedColor === c.hex;
          return (
            <TouchableOpacity
              key={c.hex}
              onPress={() => setSelectedColor(c.hex)}
              style={[
                styles.swatch,
                { backgroundColor: c.hex },
                active && styles.swatchActive,
              ]}
              accessibilityLabel={`Cor ${c.nome}`}
            />
          );
        })}
      </View>

      {/* TELA DE DESENHO INTERATIVO POR REGIÃO */}
      <View style={styles.canvasBox}>
        {scene.partes.map((part) => {
          const fill = painted[part.id] || part.defaultColor;
          return (
            <TouchableOpacity
              key={part.id}
              activeOpacity={0.85}
              onPress={() => pintarParte(part.id, part.label)}
              style={[
                styles.canvasPart,
                {
                  left: `${part.x}%`,
                  top: `${part.y}%`,
                  width: `${part.w}%`,
                  height: `${part.h}%`,
                  borderRadius: part.radius,
                  backgroundColor: fill,
                },
              ]}
              accessibilityRole="button"
            >
              <Text style={styles.partEmoji}>{part.emoji}</Text>
              <Text style={styles.partLabel}>{part.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.actionRow}>
        <Button label="Limpar" variant="outline" onPress={() => setPainted({})} />
        <Button
          label="Terminei Meu Desenho! ⭐"
          variant="primary"
          onPress={finalizarDesenho}
          style={{ flex: 1 }}
        />
      </View>
    </Card>
  );
}

/* ============================================================================
 * 4. PÃES E PEIXES — CESTINHA DO MILAGRE (JOÃO 6)
 * ============================================================================ */
export function PaesEPeixesGame({
  onProgressUpdate,
}: {
  onProgressUpdate: (p: GameProgress) => void;
}) {
  const { showToast } = useToast();
  const [paes, setPaes] = useState(0);
  const [peixes, setPeixes] = useState(0);
  const [cestasProntas, setCestasProntas] = useState(0);

  async function adicionar(tipo: 'pao' | 'peixe') {
    let nextP = paes;
    let nextX = peixes;
    if (tipo === 'pao') {
      if (paes >= 5) {
        showToast('A cestinha já tem 5 pãezinhos! Agora coloque os 2 peixinhos 🐟', 'info');
        return;
      }
      nextP = paes + 1;
      setPaes(nextP);
      speakKidPtBr(`${nextP} pães`);
    } else {
      if (peixes >= 2) {
        showToast('A cestinha já tem 2 peixinhos! Agora coloque os 5 pãezinhos 🍞', 'info');
        return;
      }
      nextX = peixes + 1;
      setPeixes(nextX);
      speakKidPtBr(`${nextX} peixinhos`);
    }

    if (nextP === 5 && nextX === 2) {
      setCestasProntas((c) => c + 1);
      const p = await awardGamePoints(25, { isKidsStar: 3 });
      onProgressUpdate(p);
      speakKidPtBr('Milagre! Jesus multiplicou a cestinha e alimentou toda a multidão!');
      showToast('🎉 Cestinha completa! Jesus multiplicou e alimentou a multidão! +3⭐', 'success');
      setTimeout(() => {
        setPaes(0);
        setPeixes(0);
      }, 900);
    }
  }

  return (
    <Card style={styles.kidsCard}>
      <View style={styles.rowBetween}>
        <Badge label="João 6 • Pães e Peixes" tone="gold" />
        <Text style={styles.starsText}>🧺 {cestasProntas} cestas</Text>
      </View>

      <Text style={styles.kidsTitle}>Monte a Cestinha do Milagre!</Text>
      <Text style={styles.kidsSub}>
        Coloque 5 pãezinhos 🍞 e 2 peixinhos 🐟 na cesta para Jesus multiplicar!
      </Text>

      <View style={styles.basketBox}>
        <Text style={styles.basketTitle}>🧺 Cestinha Atual</Text>
        <Text style={styles.basketItems}>
          {'🍞'.repeat(paes)}
          {'⬜'.repeat(5 - paes)}   {'🐟'.repeat(peixes)}
          {'⬜'.repeat(2 - peixes)}
        </Text>
        <Text style={styles.kidsSub}>
          Pães: {paes}/5  ·  Peixes: {peixes}/2
        </Text>
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity onPress={() => adicionar('pao')} style={[styles.bigFoodBtn, { backgroundColor: '#FEF3C7' }]}>
          <Text style={styles.bigFoodEmoji}>🍞</Text>
          <Text style={styles.bigFoodLabel}>Colocar Pão</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => adicionar('peixe')} style={[styles.bigFoodBtn, { backgroundColor: '#E0F2FE' }]}>
          <Text style={styles.bigFoodEmoji}>🐟</Text>
          <Text style={styles.bigFoodLabel}>Colocar Peixe</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );
}

/* ============================================================================
 * 5. QUEBRA-CABEÇA DAS HISTÓRIAS (4 PEÇAS PEQUENOS / 9 PEÇAS EXPLORADORES)
 * ============================================================================ */
function makeShuffledOrder(len: number): number[] {
  const arr = Array.from({ length: len }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.every((v, idx) => v === idx)) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

export function QuebraCabecaKidsGame({
  ageMode,
  onProgressUpdate,
}: {
  ageMode: KidsAgeMode;
  onProgressUpdate: (p: GameProgress) => void;
}) {
  const { showToast } = useToast();
  const [storyIdx, setStoryIdx] = useState(0);
  const story = KIDS_PUZZLE_STORIES[storyIdx];
  const pieces = ageMode === 'pequenos' ? story.pecas4 : story.pecas9;
  const cols = ageMode === 'pequenos' ? 2 : 3;

  const [order, setOrder] = useState<number[]>(() => makeShuffledOrder(pieces.length));
  const [selectedPos, setSelectedPos] = useState<number | null>(null);
  const [won, setWon] = useState(false);

  React.useEffect(() => {
    setOrder(makeShuffledOrder(pieces.length));
    setSelectedPos(null);
    setWon(false);
  }, [pieces.length, storyIdx]);

  async function tocarPeca(pos: number) {
    if (won) return;
    if (selectedPos === null) {
      setSelectedPos(pos);
      return;
    }
    if (selectedPos === pos) {
      setSelectedPos(null);
      return;
    }
    const next = [...order];
    [next[selectedPos], next[pos]] = [next[pos], next[selectedPos]];
    setOrder(next);
    setSelectedPos(null);

    if (next.every((v, i) => v === i)) {
      setWon(true);
      const p = await awardGamePoints(30, { isKidsStar: 4 });
      onProgressUpdate(p);
      speakKidPtBr(`Parabéns! Você montou ${story.titulo}! ${story.moral}`);
      showToast('🧩 Quebra-cabeça completo! +4 estrelinhas!', 'success');
    }
  }

  return (
    <Card style={styles.kidsCard}>
      <View style={styles.rowBetween}>
        <Badge label={`Quebra-Cabeça • ${pieces.length} peças`} tone="red" />
        <TouchableOpacity
          onPress={() => setStoryIdx((i) => (i + 1) % KIDS_PUZZLE_STORIES.length)}
          style={styles.switchSceneBtn}
        >
          <Text style={styles.switchSceneText}>Outra História →</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.kidsTitle}>{story.titulo}</Text>
      <Text style={styles.kidsSub}>
        Toque em duas peças para trocar de lugar até colocar os números em ordem (1 até {pieces.length})!
      </Text>

      <View style={styles.puzzleGrid}>
        {order.map((pieceId, pos) => {
          const isRightSpot = pieceId === pos;
          const isSel = selectedPos === pos;
          return (
            <TouchableOpacity
              key={pos}
              onPress={() => tocarPeca(pos)}
              style={[
                styles.puzzleTile,
                { width: cols === 2 ? '47%' : '31%' },
                isRightSpot && styles.puzzleTileRight,
                isSel && styles.puzzleTileSelected,
              ]}
            >
              <Text style={styles.puzzleNum}>{pieceId + 1}</Text>
              <Text style={styles.puzzleLabel}>{pieces[pieceId]}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {won ? (
        <View style={styles.speechBubble}>
          <Text style={styles.speechText}>🌟 Moral da História: {story.moral}</Text>
        </View>
      ) : null}

      <Button
        label="Embaralhar Peças"
        variant="outline"
        onPress={() => {
          setOrder(makeShuffledOrder(pieces.length));
          setSelectedPos(null);
          setWon(false);
        }}
      />
    </Card>
  );
}

/* ============================================================================
 * 6. MODO PROFESSORA DA SALINHA (LIÇÃO DE DOMINGO + CHECK-IN SEGURO)
 * ============================================================================ */
export function ModoProfessoraSalinha({
  onOpenKidsGame,
}: {
  onOpenKidsGame: (g: KidsGameId) => void;
}) {
  const router = useRouter();
  const [licaoIdx, setLicaoIdx] = useState(0);
  const licao = SALINHA_LICOES_PROFESSORA[licaoIdx];

  return (
    <View style={{ gap: spacing.md }}>
      <Card style={styles.teacherHero}>
        <Badge label="👩‍🏫 Recurso Educativo • Salinha IBPMCR" tone="gold" />
        <Text style={styles.teacherTitle}>Modo Professora da Salinha</Text>
        <Text style={styles.teacherSub}>
          Use este roteiro pronto no tablet ou celular durante a pregação: conte a história em 3 passos, faça as perguntas e abra o jogo bíblico da aula!
        </Text>
        <Button
          label="Abrir Check-in Seguro da Salinha Kids"
          icon="shield-checkmark-outline"
          variant="primary"
          onPress={() => router.push('/checkin-kids')}
        />
      </Card>

      <View style={styles.actionRow}>
        {SALINHA_LICOES_PROFESSORA.map((l, i) => (
          <TouchableOpacity
            key={l.id}
            onPress={() => setLicaoIdx(i)}
            style={[styles.switchSceneBtn, i === licaoIdx && { backgroundColor: colors.navyDark }]}
          >
            <Text style={[styles.switchSceneText, i === licaoIdx && { color: '#FFFFFF' }]}>
              Lição {i + 1}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Card style={styles.kidsCard}>
        <Text style={styles.kidsSub}>{licao.domingo}</Text>
        <Text style={styles.kidsTitle}>{licao.tema}</Text>
        <View style={styles.speechBubble}>
          <Text style={styles.speechText}>📖 {licao.versiculo}</Text>
        </View>

        <Text style={styles.sectionMini}>Como contar a história:</Text>
        {licao.historiaPassos.map((passo) => (
          <Text key={passo} style={styles.kidsSub}>{passo}</Text>
        ))}

        <Text style={styles.sectionMini}>3 Perguntas para conversar com a turma:</Text>
        {licao.perguntasCriancas.map((p) => (
          <Text key={p} style={styles.kidsSub}>• {p}</Text>
        ))}

        <Button
          label={licao.jogoLabel}
          icon="game-controller-outline"
          variant="navy"
          onPress={() => onOpenKidsGame(licao.jogoRecomendado)}
        />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  kidsCard: { gap: spacing.md },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  starsText: { fontSize: 15, fontWeight: '800', color: colors.flameText },
  kidsTitle: { ...typography.h2, color: colors.textPrimary },
  kidsSub: { ...typography.caption, color: colors.textSecondary, lineHeight: 20 },
  sectionMini: { fontSize: 13, fontWeight: '800', color: colors.heartRedDark, marginTop: 4 },
  speechBubble: {
    backgroundColor: colors.flameSoft,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#E6D6B8',
  },
  speechText: { fontSize: 14, fontWeight: '600', color: colors.textPrimary, lineHeight: 21 },
  bubbleGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacing.md },
  bubbleBtn: {
    width: '30%',
    aspectRatio: 1,
    borderRadius: 999,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  bubbleEmoji: { fontSize: 30 },
  bubbleLabel: { fontSize: 12, fontWeight: '800', marginTop: 2 },
  memGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  memCard: {
    width: '30%',
    minHeight: 82,
    borderRadius: radius.lg,
    backgroundColor: colors.heartRed,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.heartRedDark,
  },
  memCardLarge: { width: '46%', minHeight: 96 },
  memCardOpen: { backgroundColor: colors.surface, borderColor: colors.flameGold },
  memCardDone: { backgroundColor: colors.successSoft, borderColor: colors.success },
  memEmoji: { fontSize: 34 },
  memLabel: { fontSize: 12, fontWeight: '700', color: colors.textPrimary, marginTop: 2 },
  switchSceneBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  switchSceneText: { fontSize: 12, fontWeight: '700', color: colors.textPrimary },
  paletteRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  swatch: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: '#FFFFFF' },
  swatchActive: { borderWidth: 4, borderColor: colors.navyDark, transform: [{ scale: 1.12 }] },
  canvasBox: {
    width: '100%',
    height: 250,
    backgroundColor: '#FFFFFF',
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    position: 'relative',
    overflow: 'hidden',
  },
  canvasPart: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: 'rgba(24,20,18,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  partEmoji: { fontSize: 22 },
  partLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textPrimary,
    backgroundColor: 'rgba(255,255,255,0.75)',
    paddingHorizontal: 6,
    borderRadius: 6,
    marginTop: 2,
  },
  actionRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  basketBox: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  basketTitle: { fontSize: 14, fontWeight: '800', color: colors.textPrimary },
  basketItems: { fontSize: 26, letterSpacing: 2, marginVertical: 4 },
  bigFoodBtn: {
    flex: 1,
    minHeight: 96,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  bigFoodEmoji: { fontSize: 38 },
  bigFoodLabel: { fontSize: 14, fontWeight: '800', color: colors.textPrimary },
  puzzleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  puzzleTile: {
    minHeight: 82,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
  },
  puzzleTileRight: { backgroundColor: colors.successSoft, borderColor: colors.success },
  puzzleTileSelected: { backgroundColor: colors.flameSoft, borderColor: colors.heartRed, borderWidth: 3 },
  puzzleNum: { fontSize: 11, fontWeight: '800', color: colors.textMuted },
  puzzleLabel: { fontSize: 13, fontWeight: '700', color: colors.textPrimary, textAlign: 'center', marginTop: 2 },
  teacherHero: { backgroundColor: colors.navyDark, gap: spacing.sm },
  teacherTitle: { ...typography.h2, color: colors.textInverse },
  teacherSub: { ...typography.caption, color: colors.textInverseSoft },
});
