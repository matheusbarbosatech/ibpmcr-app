import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { awardGamePoints } from '../lib/gameProgress';
import { AppIcon, ScreenContainer, Card, Badge, Button, useToast } from '../components/ui';
import { colors, spacing, radius, typography, fonts } from '../theme/tokens';

const TRILHA_KEY = 'ibpmcr_primeiros_passos_v1';
const COMMENTS_KEY = 'ibpmcr_devocional_comentarios_v1';

const DEVOCIONAIS_SEMANA = [
  {
    dia: 'Hoje • Devocional de 3 Minutos',
    titulo: 'Um Coração que Não Deixa o Fogo Apagar',
    versiculo: '"Não nos ardia o coração, quando ele, pelo caminho, nos falava, quando nos expunha as Escrituras?"',
    referencia: 'Lucas 24:32',
    reflexao:
      'A rotina corrida tenta esfriar nossa fé aos poucos. Mas basta abrir espaço de 3 minutos na Palavra e na oração para que o próprio Jesus caminhe ao nosso lado e reacenda o coração. Hoje, não tente carregar o dia sozinho: convide o Senhor para cada conversa e decisão.',
    oracao:
      'Senhor Jesus, renova hoje o fogo do primeiro amor em minha casa. Guarda minha mente da ansiedade e faz da minha vida um testemunho vivo da Tua graça. Amém!',
  },
  {
    dia: 'Devocional Extra • Paz no Meio da Correria',
    titulo: 'Descansar nas Mãos de Quem Nunca Dorme',
    versiculo: '"Entrega o teu caminho ao Senhor; confia nele, e o mais ele fará."',
    referencia: 'Salmos 37:5',
    reflexao:
      'Confiar não é cruzar os braços — é fazer a nossa parte com diligência sabendo que o resultado final pertence ao Pai. O que está tirando seu sono hoje pode ser entregue no altar em oração.',
    oracao:
      'Pai amado, eu entrego em Tuas mãos minha família, meu trabalho e os planos que ainda não entendo. Eu confio em Ti. Amém!',
  },
];

const TRILHA_7_DIAS = [
  { dia: 1, titulo: 'O Amor Incondicional de Deus', leitura: 'João 3:16-17', acao: 'Faça uma oração de gratidão por ser filho(a) amado(a).' },
  { dia: 2, titulo: 'Conversando com o Pai (Oração)', leitura: 'Mateus 6:6-13', acao: 'Separe 5 minutos em silêncio para falar com Deus com suas palavras.' },
  { dia: 3, titulo: 'A Bíblia como Lâmpada Diária', leitura: 'Salmos 119:105', acao: 'Leia 1 capítulo do Evangelho de João na aba Bíblia.' },
  { dia: 4, titulo: 'Caminhando em Família (A Igreja e a RCA)', leitura: 'Hebreus 10:24-25', acao: 'Visite uma RCA na segunda-feira às 19h30.' },
  { dia: 5, titulo: 'Perdão e Novo Começo', leitura: '2 Coríntios 5:17', acao: 'Deixe no passado toda culpa; em Cristo tudo se fez novo.' },
  { dia: 6, titulo: 'Servindo com Alegria', leitura: '1 Pedro 4:10', acao: 'Conheça os ministérios da IBPMCR e descubra onde seus dons brilham.' },
  { dia: 7, titulo: 'Batismo nas Águas & Aliança', leitura: 'Mateus 28:19', acao: 'Inscreva-se nas aulas de Batismo aos domingos às 09h!' },
];

interface DevComment {
  id: string;
  autor: string;
  texto: string;
  hora: string;
}

const SEED_COMMENTS: DevComment[] = [
  { id: 'dc1', autor: 'Irmã Cátia • RCA Centro', texto: 'Amém! Essa palavra falou demais ao meu coração hoje cedo.', hora: '07:15' },
  { id: 'dc2', autor: 'Matheus • IBPMCR', texto: 'Que o fogo não se apague sobre o altar da nossa igreja! 🔥', hora: '08:02' },
];

export default function DevocionalScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const [tab, setTab] = useState<'hoje' | 'trilha'>('hoje');
  const [devoIdx, setDevoIdx] = useState(0);
  const [doneDays, setDoneDays] = useState<number[]>([]);
  const [comments, setComments] = useState<DevComment[]>(SEED_COMMENTS);
  const [nome, setNome] = useState('');
  const [texto, setTexto] = useState('');
  const [amemCount, setAmemCount] = useState(24);
  const [deuAmem, setDeuAmem] = useState(false);

  const devo = DEVOCIONAIS_SEMANA[devoIdx];

  useEffect(() => {
    AsyncStorage.getItem(TRILHA_KEY)
      .then((raw) => {
        if (raw) setDoneDays(JSON.parse(raw));
      })
      .catch(() => {});
    AsyncStorage.getItem(COMMENTS_KEY)
      .then((raw) => {
        if (raw) setComments(JSON.parse(raw));
      })
      .catch(() => {});
  }, []);

  async function toggleDay(day: number) {
    const next = doneDays.includes(day)
      ? doneDays.filter((d) => d !== day)
      : [...doneDays, day];
    setDoneDays(next);
    await AsyncStorage.setItem(TRILHA_KEY, JSON.stringify(next));
    if (!doneDays.includes(day)) {
      await awardGamePoints(15);
      showToast(`Dia ${day} da Trilha concluído! +15 XP na sua caminhada!`, 'success');
    }
  }

  async function publicarComentario() {
    if (!texto.trim()) {
      showToast('Escreva uma mensagem curta sobre a Palavra de hoje.', 'error');
      return;
    }
    const item: DevComment = {
      id: `dc-${Date.now()}`,
      autor: nome.trim() || 'Irmão(ã) IBPMCR',
      texto: texto.trim(),
      hora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };
    const next = [item, ...comments];
    setComments(next);
    setTexto('');
    await AsyncStorage.setItem(COMMENTS_KEY, JSON.stringify(next));
    showToast('Compartilhado na Comunidade da Palavra!', 'success');
  }

  return (
    <ScreenContainer>
      <View style={styles.hero}>
        <Badge label="Alimento Diário • 3 Minutos" tone="gold" />
        <Text style={styles.heroTitle}>Devocional & Primeiros Passos</Text>
        <Text style={styles.heroSub}>
          Comece o dia na Palavra, converse com os irmãos sobre a reflexão e mantenha sua ofensiva bíblica acesa.
        </Text>
        <View style={styles.tabRow}>
          <TouchableOpacity
            onPress={() => setTab('hoje')}
            style={[styles.tabBtn, tab === 'hoje' && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, tab === 'hoje' && { color: '#FFFFFF' }]}>📖 Devocional</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setTab('trilha')}
            style={[styles.tabBtn, tab === 'trilha' && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, tab === 'trilha' && { color: '#FFFFFF' }]}>
              🌱 Trilha 7 Dias ({doneDays.length}/7)
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {tab === 'hoje' ? (
        <View style={{ gap: spacing.md }}>
          <Card>
            <View style={styles.rowBetween}>
              <Badge label={devo.dia} tone="red" />
              <TouchableOpacity onPress={() => setDevoIdx((i) => (i + 1) % DEVOCIONAIS_SEMANA.length)}>
                <Text style={styles.link}>Trocar leitura →</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.devoTitle}>{devo.titulo}</Text>
            <Text style={styles.verse}>{devo.versiculo}</Text>
            <Text style={styles.ref}>— {devo.referencia}</Text>
            <Text style={styles.body}>{devo.reflexao}</Text>

            <View style={styles.prayerBox}>
              <Text style={styles.prayerLabel}>🙏 Oração de Hoje</Text>
              <Text style={styles.body}>{devo.oracao}</Text>
            </View>

            <View style={styles.btnRow}>
              <Button
                label={deuAmem ? `Amém! (${amemCount})` : `Dizer Amém 🙏 (${amemCount})`}
                variant={deuAmem ? 'navy' : 'primary'}
                onPress={async () => {
                  if (!deuAmem) {
                    setDeuAmem(true);
                    setAmemCount((c) => c + 1);
                    await awardGamePoints(10);
                    showToast('Amém! +10 XP pela leitura devocional de hoje!', 'success');
                  }
                }}
                style={{ flex: 1 }}
              />
              <Button
                label="Jogo do Dia 🔥"
                variant="outline"
                onPress={() => router.push('/jogos')}
              />
            </View>
          </Card>

          {/* COMUNIDADE FOCADA NA PALAVRA */}
          <Card>
            <Badge label="Comunidade na Palavra" tone="gold" />
            <Text style={styles.cardTitle}>O que Deus falou com você nesta leitura?</Text>
            <TextInput
              value={nome}
              onChangeText={setNome}
              placeholder="Seu nome (opcional)"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
            <TextInput
              value={texto}
              onChangeText={setTexto}
              placeholder="Compartilhe uma frase de fé ou seu Amém..."
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
            <Button label="Publicar na Palavra" icon="send" variant="navy" onPress={publicarComentario} />

            <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
              {comments.map((c) => (
                <View key={c.id} style={styles.commentBox}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.commentAuthor}>{c.autor}</Text>
                    <Text style={styles.ref}>{c.hora}</Text>
                  </View>
                  <Text style={styles.body}>{c.texto}</Text>
                </View>
              ))}
            </View>
          </Card>
        </View>
      ) : (
        /* TRILHA 7 DIAS — MEUS PRIMEIROS PASSOS */
        <View style={{ gap: spacing.sm }}>
          <Card>
            <Badge label="Discipulado Inicial • IBPMCR" tone="green" />
            <Text style={styles.cardTitle}>Trilha: Meus Primeiros Passos com Jesus</Text>
            <Text style={styles.body}>
              Perfeita para visitantes, novos convertidos ou quem deseja renovar os fundamentos da fé. Marque cada dia concluído!
            </Text>
          </Card>

          {TRILHA_7_DIAS.map((t) => {
            const ok = doneDays.includes(t.dia);
            return (
              <TouchableOpacity
                key={t.dia}
                onPress={() => toggleDay(t.dia)}
                style={[styles.trilhaCard, ok && styles.trilhaCardDone]}
                accessibilityRole="checkbox"
              >
                <AppIcon
                  name={ok ? 'checkmark-circle' : 'square-outline'}
                  size={24}
                  color={ok ? colors.success : colors.textMuted}
                />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.trilhaTitle}>
                    Dia {t.dia} — {t.titulo}
                  </Text>
                  <Text style={styles.ref}>📖 Leitura: {t.leitura}</Text>
                  <Text style={styles.meta}>{t.acao}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.navyDark, borderRadius: radius.xl, padding: spacing.lg, gap: spacing.sm },
  heroTitle: { fontFamily: fonts.serif, fontSize: 26, fontWeight: '600', color: colors.textInverse },
  heroSub: { fontSize: 13, color: colors.textInverseSoft, lineHeight: 20 },
  tabRow: { flexDirection: 'row', backgroundColor: colors.navy, borderRadius: radius.full, padding: 4, gap: 4, marginTop: 4 },
  tabBtn: { flex: 1, paddingVertical: 9, borderRadius: radius.full, alignItems: 'center' },
  tabBtnActive: { backgroundColor: colors.heartRed },
  tabText: { fontSize: 12, fontWeight: '700', color: colors.textInverseSoft },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  link: { fontSize: 12, fontWeight: '700', color: colors.heartRed },
  devoTitle: { fontFamily: fonts.serif, fontSize: 24, fontWeight: '600', color: colors.textPrimary },
  verse: { fontFamily: fonts.serif, fontSize: 19, lineHeight: 27, color: colors.heartRedDark, fontStyle: 'italic' },
  ref: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  body: { fontSize: 14, lineHeight: 22, color: colors.textPrimary },
  meta: { fontSize: 12, color: colors.textSecondary, lineHeight: 18 },
  prayerBox: {
    backgroundColor: colors.flameSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.flameGold,
    gap: 4,
  },
  prayerLabel: { fontSize: 12, fontWeight: '800', color: colors.flameText },
  btnRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  cardTitle: { ...typography.h3, color: colors.textPrimary },
  input: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.textPrimary,
    backgroundColor: colors.bg,
  },
  commentBox: { backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.sm, gap: 3 },
  commentAuthor: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  trilhaCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  trilhaCardDone: { backgroundColor: colors.successSoft, borderColor: colors.success },
  trilhaTitle: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
});
