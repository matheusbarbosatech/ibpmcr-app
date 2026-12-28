import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import { CHURCH_INFO } from '../lib/churchConfig';
import { AppIcon, ScreenContainer, Card, Badge, Button } from '../components/ui';
import { colors, spacing, radius, typography, fonts } from '../theme/tokens';

interface LouvorItem {
  id: string;
  titulo: string;
  artista: string;
  tom: string;
  categoria: 'Adoração' | 'Celebração' | 'Clamor' | 'Harpa Cristã';
  estrofes: string[];
}

const REPERTORIO_IBPMCR: LouvorItem[] = [
  {
    id: 'l1',
    titulo: 'Porque Ele Vive (Harpa 545)',
    artista: 'Harpa Cristã • Domínio Público / Clássico',
    tom: 'G',
    categoria: 'Harpa Cristã',
    estrofes: [
      'Deus enviou Seu Filho amado\nPara morrer no meu lugar\nNa cruz pagou por meus pecados\nMas o sepulcro vazio está, porque Ele vive!',
      'Refrão:\nPorque Ele vive, posso crer no amanhã\nPorque Ele vive, temor não há\nMas eu bem sei, eu sei, que a minha vida\nEstá nas mãos de meu Jesus, que vivo está!',
      'E quando enfim chegar a hora\nEm que a morte enfrentarei\nSem medo, então, terei vitória\nVerei na glória o meu Jesus, que vivo está!',
    ],
  },
  {
    id: 'l2',
    titulo: 'Grandioso És Tu (Harpa 526)',
    artista: 'Harpa Cristã • Clássico de Adoração',
    tom: 'A',
    categoria: 'Harpa Cristã',
    estrofes: [
      'Senhor meu Deus, quando eu maravilhado\nFico a pensar nas obras de Tuas mãos\nNo céu azul de estrelas pontilhado\nO Teu poder mostrando a criação',
      'Refrão:\nEntão minha alma canta a Ti, Senhor\nGrandioso és Tu! Grandioso és Tu!\nEntão minha alma canta a Ti, Senhor\nGrandioso és Tu! Grandioso és Tu!',
    ],
  },
  {
    id: 'l3',
    titulo: 'Alvo Mais Que a Neve (Harpa 39)',
    artista: 'Harpa Cristã • Santa Ceia & Consagração',
    tom: 'C',
    categoria: 'Harpa Cristã',
    estrofes: [
      'Bendito seja o Cordeiro\nQue na cruz por nós padeceu\nBendito seja o Seu sangue\nQue por nós ali Ele verteu',
      'Refrão:\nAlvo mais que a neve\nAlvo mais que a neve\nSim, nesse sangue lavado\nMais alvo que a neve serei!',
    ],
  },
  {
    id: 'l4',
    titulo: 'Fogo no Altar (Coração Ardente)',
    artista: 'Cântico de Consagração • IBPMCR',
    tom: 'D',
    categoria: 'Clamor',
    estrofes: [
      'O fogo arderá continuamente sobre o altar\nNão se apagará, não se apagará!\nAcende em nós, Senhor, o Teu primeiro amor\nFaz arder nosso coração em Tua presença!',
      'Refrão:\nMaranata! Ora vem, Senhor Jesus!\nSomos uma igreja de coração ardente\nCheia do Espírito, firmada na Palavra\nTe adorando em espírito e em verdade!',
    ],
  },
  {
    id: 'l5',
    titulo: 'Vencendo Vem Jesus (Harpa 525)',
    artista: 'Harpa Cristã • Celebração',
    tom: 'Bb',
    categoria: 'Celebração',
    estrofes: [
      'Já refulge a glória eterna de Jesus, o Rei dos reis\nBreve os reinos deste mundo seguirão as Suas leis\nOs sinais da Sua vinda mais se mostram cada vez\nVencendo vem Jesus!',
      'Refrão:\nGlória, glória! Aleluia!\nGlória, glória! Aleluia!\nGlória, glória! Aleluia!\nVencendo vem Jesus!',
    ],
  },
  {
    id: 'l6',
    titulo: 'Rude Cruz (Harpa 291)',
    artista: 'Harpa Cristã • Santa Ceia',
    tom: 'G',
    categoria: 'Adoração',
    estrofes: [
      'Rude cruz se erigiu, dela o dia fugiu\nComo emblema de vergonha e dor\nMas contemplo esta cruz porque nela Jesus\nDeu a vida por mim, pecador',
      'Refrão:\nSim, eu amo a mensagem da cruz\nTé morrer eu a vou proclamar\nLevarei eu também minha cruz\nTé por uma coroa trocar!',
    ],
  },
];

export default function LouvorScreen() {
  const [busca, setBusca] = useState('');
  const [ativoId, setAtivoId] = useState(REPERTORIO_IBPMCR[0].id);
  const [fontSize, setFontSize] = useState(17);

  const filtrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    if (!q) return REPERTORIO_IBPMCR;
    return REPERTORIO_IBPMCR.filter(
      (l) =>
        l.titulo.toLowerCase().includes(q) ||
        l.categoria.toLowerCase().includes(q) ||
        l.estrofes.some((e) => e.toLowerCase().includes(q))
    );
  }, [busca]);

  const ativo = REPERTORIO_IBPMCR.find((l) => l.id === ativoId) || REPERTORIO_IBPMCR[0];

  return (
    <ScreenContainer>
      <View style={styles.hero}>
        <Badge label="Adoração & Harpa • IBPMCR" tone="gold" />
        <Text style={styles.heroTitle}>Letras do Louvor</Text>
        <Text style={styles.heroSub}>
          Acompanhe os hinos e cânticos durante o culto com letra ampliável e acesso rápido à playlist oficial.
        </Text>
        <Button
          label="Ouvir Louvores no Canal @ibpmcr"
          icon="logo-youtube"
          variant="primary"
          onPress={() => Linking.openURL(CHURCH_INFO.youtubeUrl)}
        />
      </View>

      {/* BUSCA */}
      <View style={styles.searchWrap}>
        <AppIcon name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={busca}
          onChangeText={setBusca}
          placeholder="Buscar louvor, hino ou trecho..."
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
        />
      </View>

      {/* SELETOR RÁPIDO */}
      <View style={styles.chipRow}>
        {filtrados.map((l) => {
          const sel = l.id === ativo.id;
          return (
            <TouchableOpacity
              key={l.id}
              onPress={() => setAtivoId(l.id)}
              style={[styles.songChip, sel && styles.songChipActive]}
            >
              <Text style={[styles.songChipText, sel && { color: '#FFFFFF' }]}>{l.titulo}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* LETRA EM TELA LIMPA COM CONTROLE A- / A+ */}
      <Card style={styles.lyricsCard}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Badge label={`${ativo.categoria} • Tom: ${ativo.tom}`} tone="red" />
            <Text style={styles.songTitle}>{ativo.titulo}</Text>
            <Text style={styles.songArtist}>{ativo.artista}</Text>
          </View>
          <View style={styles.fontControls}>
            <TouchableOpacity
              onPress={() => setFontSize((s) => Math.max(13, s - 2))}
              style={styles.fontBtn}
            >
              <Text style={styles.fontBtnText}>A-</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setFontSize((s) => Math.min(26, s + 2))}
              style={styles.fontBtn}
            >
              <Text style={styles.fontBtnText}>A+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ gap: spacing.md, marginTop: spacing.xs }}>
          {ativo.estrofes.map((est, i) => (
            <Text key={i} style={[styles.stanza, { fontSize, lineHeight: fontSize * 1.55 }]}>
              {est}
            </Text>
          ))}
        </View>
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.navyDark, borderRadius: radius.xl, padding: spacing.lg, gap: spacing.sm },
  heroTitle: { fontFamily: fonts.serif, fontSize: 26, fontWeight: '600', color: colors.textInverse },
  heroSub: { fontSize: 13, color: colors.textInverseSoft, lineHeight: 20 },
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
  searchInput: { flex: 1, paddingVertical: 11, fontSize: 14, color: colors.textPrimary },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  songChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  songChipActive: { backgroundColor: colors.heartRed, borderColor: colors.heartRedDark },
  songChipText: { fontSize: 12, fontWeight: '700', color: colors.textPrimary },
  lyricsCard: { gap: spacing.sm },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm },
  songTitle: { fontFamily: fonts.serif, fontSize: 24, fontWeight: '600', color: colors.textPrimary, marginTop: 6 },
  songArtist: { fontSize: 12, color: colors.textMuted },
  fontControls: { flexDirection: 'row', gap: 6 },
  fontBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontBtnText: { fontSize: 13, fontWeight: '800', color: colors.textPrimary },
  stanza: { color: colors.textPrimary, fontWeight: '500' },
});
