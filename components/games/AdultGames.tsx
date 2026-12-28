import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import {
  TERMO_PALAVRAS,
  getDailyTermoIndex,
  CONEXOES_TABULEIROS,
  QUIZ_PERGUNTAS,
  COMPLETE_VERSICULOS,
  CACA_PALAVRAS_BIBLICO,
  ConexaoGrupo,
} from '../../lib/gamesData';
import { awardGamePoints, getTodayKey, saveTermoResult, GameProgress } from '../../lib/gameProgress';
import { AppIcon, Card, Badge, Button, useToast } from '../ui';
import { colors, spacing, radius, typography, fonts } from '../../theme/tokens';

/* ============================================================================
 * 1. PALAVRA DO DIA (TERMO BÍBLICO — ESTILO WORDLE / TERMO)
 * ============================================================================ */
const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫'],
];

type LetterState = 'correct' | 'present' | 'absent' | 'empty';

function evaluateGuess(guess: string, target: string): LetterState[] {
  const result: LetterState[] = Array(5).fill('absent');
  const targetArr = target.split('');
  const used = Array(5).fill(false);

  for (let i = 0; i < 5; i++) {
    if (guess[i] === targetArr[i]) {
      result[i] = 'correct';
      used[i] = true;
    }
  }
  for (let i = 0; i < 5; i++) {
    if (result[i] === 'correct') continue;
    const idx = targetArr.findIndex((ch, j) => !used[j] && ch === guess[i]);
    if (idx !== -1) {
      result[i] = 'present';
      used[idx] = true;
    }
  }
  return result;
}

export function TermoBiblicoGame({
  onProgressUpdate,
}: {
  onProgressUpdate: (p: GameProgress) => void;
}) {
  const { showToast } = useToast();
  const [practiceOffset, setPracticeOffset] = useState(0);
  const wordIdx = getDailyTermoIndex(practiceOffset);
  const item = TERMO_PALAVRAS[wordIdx];
  const isDaily = practiceOffset === 0;

  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState('');
  const [showDica, setShowDica] = useState(false);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const keyColors = useMemo(() => {
    const map: Record<string, LetterState> = {};
    guesses.forEach((g) => {
      const evals = evaluateGuess(g, item.palavra);
      g.split('').forEach((ch, i) => {
        const prev = map[ch];
        const next = evals[i];
        if (prev === 'correct') return;
        if (prev === 'present' && next === 'absent') return;
        map[ch] = next;
      });
    });
    return map;
  }, [guesses, item.palavra]);

  async function onKeyPress(k: string) {
    if (status !== 'playing') return;
    if (k === '⌫') {
      setCurrent((prev) => prev.slice(0, -1));
      return;
    }
    if (k === 'ENTER') {
      if (current.length < 5) {
        showToast('Digite 5 letras antes de enviar.', 'info');
        return;
      }
      const nextGuesses = [...guesses, current];
      setGuesses(nextGuesses);
      setCurrent('');

      const won = current === item.palavra;
      const lost = !won && nextGuesses.length >= 6;
      if (won || lost) {
        setStatus(won ? 'won' : 'lost');
        const emojiRows = nextGuesses.map((g) =>
          evaluateGuess(g, item.palavra)
            .map((s) => (s === 'correct' ? '🟩' : s === 'present' ? '🟨' : '⬛'))
            .join('')
        );
        const dateKey = isDaily ? getTodayKey() : `extra-${wordIdx}`;
        const updated = await saveTermoResult(dateKey, won, nextGuesses.length, emojiRows);
        onProgressUpdate(updated);
        if (won) showToast(`Parabéns! Você acertou ${item.exibicao} (+50 XP)!`, 'success');
        else showToast(`A palavra era ${item.exibicao}. Tente outro desafio!`, 'info');
      }
      return;
    }
    if (current.length < 5) {
      setCurrent((prev) => prev + k);
    }
  }

  function compartilharResultado() {
    const emojiRows = guesses
      .map((g) =>
        evaluateGuess(g, item.palavra)
          .map((s) => (s === 'correct' ? '🟩' : s === 'present' ? '🟨' : '⬛'))
          .join('')
      )
      .join('\n');
    const placar = status === 'won' ? `${guesses.length}/6` : 'X/6';
    const msg = `🔥 *Palavra Bíblica IBPMCR #${wordIdx + 1}* (${placar})\n\n${emojiRows}\n\n📖 ${item.referencia}\nJogue também no App da IBPM Carvalho Ramos!`;
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  }

  function proximaPalavraExtra() {
    setPracticeOffset((o) => o + 1);
    setGuesses([]);
    setCurrent('');
    setShowDica(false);
    setStatus('playing');
  }

  return (
    <Card style={styles.gameCard}>
      <View style={styles.rowBetween}>
        <Badge
          label={isDaily ? `Palavra do Dia #${wordIdx + 1}` : `Treino Extra #${wordIdx + 1}`}
          tone="red"
        />
        <TouchableOpacity
          onPress={() => setShowDica((d) => !d)}
          style={styles.hintChip}
          accessibilityRole="button"
        >
          <AppIcon name="bulb-outline" size={14} color={colors.flameText} />
          <Text style={styles.hintChipText}>{showDica ? 'Ocultar Dica' : 'Ver Dica'}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.gameTitle}>Termo Bíblico (5 Letras)</Text>
      <Text style={styles.gameSub}>
        Descubra a palavra bíblica em até 6 tentativas. Verde = lugar certo · Âmbar = existe em outra posição.
      </Text>

      {showDica ? (
        <View style={styles.dicaBox}>
          <Text style={styles.dicaText}>💡 Dica: {item.dica}</Text>
        </View>
      ) : null}

      {/* GRADE 6x5 */}
      <View style={styles.termoGrid}>
        {Array.from({ length: 6 }).map((_, rowIdx) => {
          const isCommitted = rowIdx < guesses.length;
          const isCurrent = rowIdx === guesses.length && status === 'playing';
          const word = isCommitted ? guesses[rowIdx] : isCurrent ? current : '';
          const evals = isCommitted ? evaluateGuess(word, item.palavra) : null;

          return (
            <View key={rowIdx} style={styles.termoRow}>
              {Array.from({ length: 5 }).map((__, colIdx) => {
                const letter = word[colIdx] || '';
                const st: LetterState = evals ? evals[colIdx] : 'empty';
                const tileBg =
                  st === 'correct'
                    ? '#166534'
                    : st === 'present'
                      ? '#C88A2B'
                      : st === 'absent'
                        ? '#544D47'
                        : colors.surface;
                const tileBorder =
                  st !== 'empty'
                    ? tileBg
                    : letter
                      ? colors.navyDark
                      : colors.borderStrong;

                return (
                  <View
                    key={colIdx}
                    style={[
                      styles.termoTile,
                      { backgroundColor: tileBg, borderColor: tileBorder },
                    ]}
                  >
                    <Text
                      style={[
                        styles.termoLetter,
                        { color: st === 'empty' ? colors.textPrimary : '#FFFFFF' },
                      ]}
                    >
                      {letter}
                    </Text>
                  </View>
                );
              })}
            </View>
          );
        })}
      </View>

      {/* RESULTADO + VERSÍCULO + COMPARTILHAR WHATSAPP */}
      {status !== 'playing' ? (
        <View style={styles.resultBox}>
          <Text style={styles.resultTitle}>
            {status === 'won' ? `🎉 Você acertou: ${item.exibicao}!` : `📖 A palavra era: ${item.exibicao}`}
          </Text>
          <Text style={styles.resultVerse}>"{item.versiculo}"</Text>
          <Text style={styles.resultRef}>— {item.referencia}</Text>
          <View style={styles.actionRow}>
            <Button
              label="Compartilhar no WhatsApp"
              icon="logo-whatsapp"
              variant="whatsapp"
              onPress={compartilharResultado}
              style={{ flex: 1 }}
            />
            <Button
              label="Próxima Palavra"
              variant="navy"
              onPress={proximaPalavraExtra}
            />
          </View>
        </View>
      ) : (
        /* TECLADO VIRTUAL PT-BR */
        <View style={styles.keyboard}>
          {KEYBOARD_ROWS.map((row, rIdx) => (
            <View key={rIdx} style={styles.keyRow}>
              {row.map((k) => {
                const st = keyColors[k];
                const isWide = k === 'ENTER' || k === '⌫';
                const bg =
                  st === 'correct'
                    ? '#166534'
                    : st === 'present'
                      ? '#C88A2B'
                      : st === 'absent'
                        ? '#786F68'
                        : k === 'ENTER'
                          ? colors.heartRed
                          : colors.surfaceAlt;
                const fg = st || k === 'ENTER' ? '#FFFFFF' : colors.textPrimary;

                return (
                  <TouchableOpacity
                    key={k}
                    onPress={() => onKeyPress(k)}
                    style={[styles.keyBtn, isWide && styles.keyBtnWide, { backgroundColor: bg }]}
                    accessibilityRole="button"
                  >
                    <Text style={[styles.keyText, { color: fg, fontSize: isWide ? 11 : 13 }]}>{k}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}

/* ============================================================================
 * 2. CONEXÕES BÍBLICAS (ESTILO NYT CONNECTIONS — 4 GRUPOS DE 4 PALAVRAS)
 * ============================================================================ */
function shuffleStrings(arr: string[]): string[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function ConexoesBiblicasGame({
  onProgressUpdate,
}: {
  onProgressUpdate: (p: GameProgress) => void;
}) {
  const { showToast } = useToast();
  const [boardIdx, setBoardIdx] = useState(0);
  const board = CONEXOES_TABULEIROS[boardIdx];

  const [solved, setSolved] = useState<ConexaoGrupo[]>([]);
  const [remaining, setRemaining] = useState<string[]>(() =>
    shuffleStrings(board.grupos.flatMap((g) => g.palavras))
  );
  const [selected, setSelected] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);

  function loadBoard(idx: number) {
    const nextBoard = CONEXOES_TABULEIROS[idx];
    setBoardIdx(idx);
    setSolved([]);
    setRemaining(shuffleStrings(nextBoard.grupos.flatMap((g) => g.palavras)));
    setSelected([]);
    setMistakes(0);
  }

  function toggleWord(w: string) {
    if (mistakes >= 4 || remaining.length === 0) return;
    setSelected((prev) => {
      if (prev.includes(w)) return prev.filter((x) => x !== w);
      if (prev.length >= 4) return prev;
      return [...prev, w];
    });
  }

  async function verificarGrupo() {
    if (selected.length !== 4) {
      showToast('Selecione exatamente 4 palavras que tenham algo em comum.', 'info');
      return;
    }
    const found = board.grupos.find((g) => selected.every((w) => g.palavras.includes(w)));
    if (found) {
      const nextSolved = [...solved, found];
      const nextRem = remaining.filter((w) => !found.palavras.includes(w));
      setSolved(nextSolved);
      setRemaining(nextRem);
      setSelected([]);
      if (nextRem.length === 0) {
        const p = await awardGamePoints(60, { conexaoId: board.id });
        onProgressUpdate(p);
        showToast('🎉 Incrível! Você descobriu todas as 4 conexões (+60 XP)!', 'success');
      } else {
        showToast(`Grupo descoberto: ${found.titulo}!`, 'success');
      }
      return;
    }

    const almost = board.grupos.some(
      (g) => selected.filter((w) => g.palavras.includes(w)).length === 3
    );
    const nextMistakes = mistakes + 1;
    setMistakes(nextMistakes);
    if (nextMistakes >= 4) {
      setSolved([...board.grupos]);
      setRemaining([]);
      setSelected([]);
      showToast('Fim das tentativas! Veja as 4 conexões bíblicas abaixo.', 'info');
    } else if (almost) {
      showToast('Quase lá! 3 dessas palavras são do mesmo grupo (falta só 1!).', 'info');
    } else {
      showToast('Essas 4 palavras não formam um grupo. Tente novamente!', 'error');
    }
  }

  return (
    <Card style={styles.gameCard}>
      <View style={styles.rowBetween}>
        <Badge label={board.titulo} tone="gold" />
        <Text style={styles.metaBold}>Vidas: {'❤️'.repeat(Math.max(0, 4 - mistakes))}</Text>
      </View>

      <View style={styles.chipRow}>
        {CONEXOES_TABULEIROS.map((b, i) => (
          <TouchableOpacity
            key={b.id}
            onPress={() => loadBoard(i)}
            style={[styles.miniChip, i === boardIdx && styles.miniChipActive]}
          >
            <Text style={[styles.miniChipText, i === boardIdx && { color: '#FFFFFF' }]}>
              Tabuleiro #{i + 1}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.gameSub}>
        Toque em 4 palavras que pertencem à mesma categoria bíblica e clique em Confirmar.
      </Text>

      {/* GRUPOS RESOLVIDOS */}
      {solved.map((g) => (
        <View key={g.titulo} style={[styles.solvedGroup, { backgroundColor: g.cor }]}>
          <Text style={[styles.solvedTitle, { color: g.textoCor }]}>{g.titulo}</Text>
          <Text style={[styles.solvedWords, { color: g.textoCor }]}>{g.palavras.join(' • ')}</Text>
          <Text style={[styles.solvedExp, { color: g.textoCor }]}>{g.explicacao}</Text>
        </View>
      ))}

      {/* GRADE RESTANTE */}
      {remaining.length > 0 ? (
        <>
          <View style={styles.connGrid}>
            {remaining.map((w) => {
              const isSel = selected.includes(w);
              return (
                <TouchableOpacity
                  key={w}
                  onPress={() => toggleWord(w)}
                  style={[styles.connTile, isSel && styles.connTileSelected]}
                  accessibilityRole="button"
                >
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={[styles.connTileText, isSel && { color: '#FFFFFF' }]}
                  >
                    {w}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.actionRow}>
            <Button
              label="Embaralhar"
              variant="outline"
              onPress={() => setRemaining(shuffleStrings(remaining))}
            />
            <Button
              label={`Confirmar (${selected.length}/4)`}
              variant="primary"
              onPress={verificarGrupo}
              style={{ flex: 1 }}
            />
          </View>
        </>
      ) : (
        <Button
          label="Jogar Próximo Tabuleiro"
          variant="navy"
          onPress={() => loadBoard((boardIdx + 1) % CONEXOES_TABULEIROS.length)}
        />
      )}
    </Card>
  );
}

/* ============================================================================
 * 3. QUIZ "QUEM SOU EU?" & DESAFIO EBD
 * ============================================================================ */
export function QuizBiblicoGame({
  onProgressUpdate,
}: {
  onProgressUpdate: (p: GameProgress) => void;
}) {
  const { showToast } = useToast();
  const [filtro, setFiltro] = useState<'Todos' | 'Quem Sou Eu?' | 'Antigo Testamento' | 'Evangelhos' | 'Atos & Cartas'>('Todos');
  const lista = useMemo(
    () => (filtro === 'Todos' ? QUIZ_PERGUNTAS : QUIZ_PERGUNTAS.filter((q) => q.categoria === filtro)),
    [filtro]
  );

  const [idx, setIdx] = useState(0);
  const [dicasVisiveis, setDicasVisiveis] = useState(1);
  const [escolhida, setEscolhida] = useState<number | null>(null);
  const [acertos, setAcertos] = useState(0);

  const pergunta = lista[idx % lista.length];

  function trocarFiltro(cat: typeof filtro) {
    setFiltro(cat);
    setIdx(0);
    setDicasVisiveis(1);
    setEscolhida(null);
  }

  async function responder(optIdx: number) {
    if (escolhida !== null) return;
    setEscolhida(optIdx);
    if (optIdx === pergunta.correta) {
      setAcertos((a) => a + 1);
      const p = await awardGamePoints(25, { incrementQuiz: true });
      onProgressUpdate(p);
      showToast('Resposta certa! +25 XP para sua ofensiva!', 'success');
    } else {
      showToast(`Quase! A resposta certa é: ${pergunta.opcoes[pergunta.correta]}`, 'info');
    }
  }

  function proxima() {
    setIdx((i) => (i + 1) % lista.length);
    setDicasVisiveis(1);
    setEscolhida(null);
  }

  return (
    <Card style={styles.gameCard}>
      <View style={styles.rowBetween}>
        <Badge label={pergunta.categoria} tone="red" />
        <Text style={styles.metaBold}>Acertos: {acertos} · Pergunta {(idx % lista.length) + 1}/{lista.length}</Text>
      </View>

      <View style={styles.chipRow}>
        {(['Todos', 'Quem Sou Eu?', 'Evangelhos', 'Antigo Testamento', 'Atos & Cartas'] as const).map((cat) => (
          <TouchableOpacity
            key={cat}
            onPress={() => trocarFiltro(cat)}
            style={[styles.miniChip, filtro === cat && styles.miniChipActive]}
          >
            <Text style={[styles.miniChipText, filtro === cat && { color: '#FFFFFF' }]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.quizQuestion}>{pergunta.pergunta}</Text>

      {pergunta.dicas ? (
        <View style={styles.dicaBox}>
          {pergunta.dicas.slice(0, dicasVisiveis).map((d) => (
            <Text key={d} style={styles.dicaText}>{d}</Text>
          ))}
          {dicasVisiveis < pergunta.dicas.length && escolhida === null ? (
            <TouchableOpacity onPress={() => setDicasVisiveis((n) => n + 1)} style={{ marginTop: 6 }}>
              <Text style={styles.moreDicaLink}>+ Revelar próxima dica ({dicasVisiveis}/{pergunta.dicas.length})</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}

      <View style={{ gap: spacing.sm }}>
        {pergunta.opcoes.map((op, i) => {
          const isSelected = escolhida === i;
          const isRight = escolhida !== null && i === pergunta.correta;
          const isWrong = isSelected && i !== pergunta.correta;
          return (
            <TouchableOpacity
              key={op}
              onPress={() => responder(i)}
              style={[
                styles.quizOption,
                isRight && styles.quizOptionRight,
                isWrong && styles.quizOptionWrong,
              ]}
              accessibilityRole="button"
            >
              <Text
                style={[
                  styles.quizOptionText,
                  isRight && { color: colors.success, fontWeight: '700' },
                  isWrong && { color: colors.danger, fontWeight: '700' },
                ]}
              >
                {String.fromCharCode(65 + i)}) {op}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {escolhida !== null ? (
        <View style={styles.resultBox}>
          <Text style={styles.resultVerse}>{pergunta.explicacao}</Text>
          <Text style={styles.resultRef}>📖 {pergunta.referencia}</Text>
          <Button label="Próxima Pergunta →" variant="navy" onPress={proxima} />
        </View>
      ) : null}
    </Card>
  );
}

/* ============================================================================
 * 4. PASSATEMPOS CLÁSSICOS: COMPLETE O VERSÍCULO + CAÇA-PALAVRAS BÍBLICO
 * ============================================================================ */
export function PassatemposBiblicosGame({
  onProgressUpdate,
}: {
  onProgressUpdate: (p: GameProgress) => void;
}) {
  const { showToast } = useToast();
  const [cvIdx, setCvIdx] = useState(0);
  const [cvAnswered, setCvAnswered] = useState<string | null>(null);

  // Caça-palavras
  const [selectedCells, setSelectedCells] = useState<string[]>([]);
  const [foundWords, setFoundWords] = useState<string[]>([]);

  const cv = COMPLETE_VERSICULOS[cvIdx % COMPLETE_VERSICULOS.length];

  async function escolherLacuna(opt: string) {
    if (cvAnswered) return;
    setCvAnswered(opt);
    if (opt === cv.lacuna) {
      const p = await awardGamePoints(20);
      onProgressUpdate(p);
      showToast(`Exato! "${cv.lacuna}" (${cv.referencia}) +20 XP!`, 'success');
    } else {
      showToast(`A palavra do versículo é "${cv.lacuna}" (${cv.referencia}).`, 'info');
    }
  }

  const foundCellSet = useMemo(() => {
    const s = new Set<string>();
    CACA_PALAVRAS_BIBLICO.palavras
      .filter((p) => foundWords.includes(p.palavra))
      .forEach((p) => p.coords.forEach(([r, c]) => s.add(`${r}-${c}`)));
    return s;
  }, [foundWords]);

  async function toggleCell(r: number, c: number) {
    const key = `${r}-${c}`;
    const next = selectedCells.includes(key)
      ? selectedCells.filter((k) => k !== key)
      : [...selectedCells, key];

    // Checa se alguma palavra ainda não encontrada teve todas as coordenadas selecionadas
    const match = CACA_PALAVRAS_BIBLICO.palavras.find(
      (p) =>
        !foundWords.includes(p.palavra) &&
        p.coords.every(([pr, pc]) => next.includes(`${pr}-${pc}`))
    );

    if (match) {
      const nextFound = [...foundWords, match.palavra];
      setFoundWords(nextFound);
      setSelectedCells([]);
      const p = await awardGamePoints(20);
      onProgressUpdate(p);
      showToast(`Você encontrou ${match.palavra}! (${match.dica}) +20 XP`, 'success');
    } else {
      setSelectedCells(next);
    }
  }

  return (
    <View style={{ gap: spacing.lg }}>
      {/* COMPLETE O VERSÍCULO */}
      <Card style={styles.gameCard}>
        <View style={styles.rowBetween}>
          <Badge label="Complete o Versículo" tone="gold" />
          <Text style={styles.metaBold}>{(cvIdx % COMPLETE_VERSICULOS.length) + 1}/{COMPLETE_VERSICULOS.length}</Text>
        </View>
        <Text style={styles.versePrompt}>
          "{cv.antes}
          <Text style={styles.verseBlank}>{cvAnswered ? cv.lacuna : '________'}</Text>
          {cv.depois}"
        </Text>
        <Text style={styles.resultRef}>— {cv.referencia}</Text>

        <View style={styles.actionRow}>
          {cv.opcoes.map((opt) => {
            const ok = cvAnswered && opt === cv.lacuna;
            const bad = cvAnswered === opt && opt !== cv.lacuna;
            return (
              <TouchableOpacity
                key={opt}
                onPress={() => escolherLacuna(opt)}
                style={[
                  styles.miniPillBtn,
                  ok && { backgroundColor: colors.successSoft, borderColor: colors.success },
                  bad && { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
                ]}
              >
                <Text style={styles.miniPillText}>{opt}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {cvAnswered ? (
          <Button
            label="Próximo Versículo →"
            variant="navy"
            onPress={() => {
              setCvIdx((i) => i + 1);
              setCvAnswered(null);
            }}
          />
        ) : null}
      </Card>

      {/* CAÇA-PALAVRAS BÍBLICO */}
      <Card style={styles.gameCard}>
        <View style={styles.rowBetween}>
          <Badge label={`Caça-Palavras • ${CACA_PALAVRAS_BIBLICO.tema}`} tone="red" />
          <Text style={styles.metaBold}>
            {foundWords.length}/{CACA_PALAVRAS_BIBLICO.palavras.length}
          </Text>
        </View>
        <Text style={styles.gameSub}>
          Toque nas letras de cada palavra escondida na horizontal (ideal para relaxar e exercitar a mente).
        </Text>

        <View style={styles.wordSearchGrid}>
          {CACA_PALAVRAS_BIBLICO.grid.map((rowStr, r) => (
            <View key={r} style={styles.wsRow}>
              {rowStr.split('').map((ch, c) => {
                const key = `${r}-${c}`;
                const isFound = foundCellSet.has(key);
                const isSel = selectedCells.includes(key);
                return (
                  <TouchableOpacity
                    key={key}
                    onPress={() => toggleCell(r, c)}
                    style={[
                      styles.wsCell,
                      isFound && styles.wsCellFound,
                      isSel && styles.wsCellSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.wsLetter,
                        (isFound || isSel) && { color: '#FFFFFF' },
                      ]}
                    >
                      {ch}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>

        <View style={styles.chipRow}>
          {CACA_PALAVRAS_BIBLICO.palavras.map((p) => {
            const done = foundWords.includes(p.palavra);
            return (
              <View
                key={p.palavra}
                style={[styles.miniChip, done && { backgroundColor: colors.success, borderColor: colors.success }]}
              >
                <Text style={[styles.miniChipText, done && { color: '#FFFFFF', textDecorationLine: 'line-through' }]}>
                  {done ? '✓ ' : ''}
                  {p.palavra}
                </Text>
              </View>
            );
          })}
        </View>

        {selectedCells.length > 0 ? (
          <Button label="Limpar Seleção" variant="outline" onPress={() => setSelectedCells([])} />
        ) : null}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  gameCard: { gap: spacing.md },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  gameTitle: { ...typography.h2, color: colors.textPrimary },
  gameSub: { ...typography.caption, color: colors.textSecondary },
  metaBold: { fontSize: 12, fontWeight: '700', color: colors.textSecondary },
  hintChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.flameSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  hintChipText: { fontSize: 12, fontWeight: '700', color: colors.flameText },
  dicaBox: {
    backgroundColor: colors.flameSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.flameGold,
    gap: 4,
  },
  dicaText: { fontSize: 13, color: colors.textPrimary, lineHeight: 20 },
  moreDicaLink: { fontSize: 13, fontWeight: '700', color: colors.heartRed },
  termoGrid: { alignItems: 'center', gap: 6, marginVertical: spacing.xs },
  termoRow: { flexDirection: 'row', gap: 6 },
  termoTile: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  termoLetter: { fontSize: 22, fontWeight: '800' },
  keyboard: { gap: 6, marginTop: spacing.xs },
  keyRow: { flexDirection: 'row', justifyContent: 'center', gap: 4 },
  keyBtn: {
    minWidth: 28,
    flex: 1,
    maxWidth: 36,
    height: 42,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyBtnWide: { minWidth: 48, maxWidth: 64, flex: 1.5 },
  keyText: { fontWeight: '700' },
  resultBox: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
  },
  resultTitle: { ...typography.h3, color: colors.heartRedDark },
  resultVerse: { fontFamily: fonts.serif, fontSize: 17, lineHeight: 24, color: colors.textPrimary, fontStyle: 'italic' },
  resultRef: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  actionRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  miniChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  miniChipActive: { backgroundColor: colors.navyDark, borderColor: colors.navyDark },
  miniChipText: { fontSize: 12, fontWeight: '700', color: colors.textPrimary },
  solvedGroup: { borderRadius: radius.md, padding: spacing.md, gap: 2 },
  solvedTitle: { fontSize: 13, fontWeight: '800', textTransform: 'uppercase' },
  solvedWords: { fontSize: 14, fontWeight: '700' },
  solvedExp: { fontSize: 12, opacity: 0.9 },
  connGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  connTile: {
    width: '23.4%',
    minHeight: 52,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  connTileSelected: { backgroundColor: colors.navyDark, borderColor: colors.navyDark },
  connTileText: { fontSize: 11, fontWeight: '800', color: colors.textPrimary, textAlign: 'center' },
  quizQuestion: { ...typography.h2, color: colors.textPrimary, lineHeight: 25 },
  quizOption: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  quizOptionRight: { backgroundColor: colors.successSoft, borderColor: colors.success },
  quizOptionWrong: { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
  quizOptionText: { fontSize: 14, color: colors.textPrimary, fontWeight: '500' },
  versePrompt: { fontFamily: fonts.serif, fontSize: 20, lineHeight: 28, color: colors.textPrimary },
  verseBlank: { color: colors.heartRed, fontWeight: '700', textDecorationLine: 'underline' },
  miniPillBtn: {
    flex: 1,
    minWidth: 90,
    paddingVertical: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
  },
  miniPillText: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  wordSearchGrid: { alignItems: 'center', gap: 4 },
  wsRow: { flexDirection: 'row', gap: 4 },
  wsCell: {
    width: 34,
    height: 34,
    borderRadius: 6,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wsCellSelected: { backgroundColor: colors.flameGold, borderColor: colors.flameGold },
  wsCellFound: { backgroundColor: colors.success, borderColor: colors.success },
  wsLetter: { fontSize: 14, fontWeight: '800', color: colors.textPrimary },
});
