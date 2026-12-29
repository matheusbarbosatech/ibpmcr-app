import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Linking, StyleSheet } from 'react-native';
import { CHURCH_INFO } from '../lib/churchConfig';
import { AppIcon, ScreenContainer, Card, Badge, Button } from '../components/ui';
import { colors, spacing, radius, fonts } from '../theme/tokens';

type LouvorCat = 'Todos' | 'Cultos 2026' | 'Adoração' | 'Celebração' | 'Harpa Cristã';

interface LouvorItem {
  id: string;
  titulo: string;
  artista: string;
  tom: string;
  categoria: Exclude<LouvorCat, 'Todos'>;
  tocadaEm2026?: string;
  versiculo?: string;
  youtubeUrl?: string;
  estrofes: string[];
}

/**
 * Repertório REAL minerado das 84 transcrições dos cultos de 2026 da IBPM Carvalho Ramos
 * + hinos clássicos da Harpa Cristã cantados nas Santas Ceias e celebrações.
 */
const REPERTORIO_IBPMCR: LouvorItem[] = [
  {
    id: 'real-1',
    titulo: 'Tua Presença Vale Mais',
    artista: 'Marcos Freire / Mateus Brito • Repertório IBPMCR 2026',
    tom: 'G',
    categoria: 'Cultos 2026',
    tocadaEm2026: '🔥 Top 1 nos Cultos de 2026 (10x)',
    versiculo: 'Salmos 84:10',
    youtubeUrl: 'https://www.youtube.com/results?search_query=Tua+Presenca+Vale+Mais+Marcos+Freire',
    estrofes: [
      'Refrão de adoração (culto):\nTua presença vale mais que a própria vida\nTua presença é o que sustenta o meu coração\nNão há lugar melhor do que estar aos Teus pés, Senhor!',
    ],
  },
  {
    id: 'real-2',
    titulo: 'Te Agradeço',
    artista: 'Diante do Trono • Repertório IBPMCR 2026',
    tom: 'A',
    categoria: 'Cultos 2026',
    tocadaEm2026: '🔥 Top 2 nos Cultos de 2026 (10x)',
    versiculo: '1 Tessalonicenses 5:18',
    youtubeUrl: 'https://www.youtube.com/results?search_query=Te+Agradeco+Diante+do+Trono',
    estrofes: [
      'Refrão de gratidão:\nTe agradeço, meu Senhor\nPor tudo o que tens feito, por tudo o que vais fazer\nPor Tuas promessas e tudo o que és, eu quero Te agradecer!',
    ],
  },
  {
    id: 'real-3',
    titulo: 'Maranata',
    artista: 'Ministério Avivah • Lema da IBPMCR',
    tom: 'E',
    categoria: 'Cultos 2026',
    tocadaEm2026: '🔥 Cantada em 7 cultos de 2026',
    versiculo: 'Apocalipse 22:20',
    youtubeUrl: 'https://www.youtube.com/results?search_query=Maranata+Ministerio+Avivah',
    estrofes: [
      'Refrão profético da IBPMCR:\nTu és a minha luz, a minha salvação\nE a Ti me renderei!\nMaranata! Ora vem, Senhor Jesus!',
    ],
  },
  {
    id: 'real-4',
    titulo: 'Estações (Ao Vivo na IBPMCR)',
    artista: 'Larissa Liz • Gravado no Canal @ibpmcr',
    tom: 'D',
    categoria: 'Cultos 2026',
    tocadaEm2026: '🎬 Vídeo oficial no @ibpmcr',
    versiculo: 'Eclesiastes 3:1',
    youtubeUrl: 'https://www.youtube.com/watch?v=kerl3BaazWs',
    estrofes: [
      'Louvor ministrado ao vivo na IBPM Carvalho Ramos!\nToque no botão abaixo para assistir e adorar junto com o vídeo oficial da nossa igreja no YouTube.',
    ],
  },
  {
    id: 'real-5',
    titulo: 'Me Atraiu',
    artista: 'Gabriela Rocha • Repertório IBPMCR 2026',
    tom: 'C',
    categoria: 'Adoração',
    tocadaEm2026: '🔥 Cantada em 6 cultos de 2026',
    versiculo: 'Êxodo 3:3',
    youtubeUrl: 'https://www.youtube.com/results?search_query=Me+Atraiu+Gabriela+Rocha',
    estrofes: [
      'Coro de adoração:\nA Sua presença me atraiu\nA Sua glória me conquistou\nNada se compara ao Teu amor que arde como fogo no altar!',
    ],
  },
  {
    id: 'real-6',
    titulo: 'Pode Morar Aqui',
    artista: 'Theo Rubia • Repertório IBPMCR 2026',
    tom: 'F',
    categoria: 'Adoração',
    tocadaEm2026: '🔥 Cantada em 4 cultos de 2026',
    versiculo: '1 Coríntios 3:16',
    youtubeUrl: 'https://www.youtube.com/results?search_query=Pode+Morar+Aqui+Theo+Rubia',
    estrofes: [
      'Coro de entrega:\nPode morar aqui, o meu coração é o Teu altar\nFaz morada em mim, Espírito Santo!',
    ],
  },
  {
    id: 'real-7',
    titulo: 'Os Meus Olhos em Ti (Nada Mais Me Satisfaz)',
    artista: 'Theo Rubia / Louvor IBPMCR • Repertório 2026',
    tom: 'G',
    categoria: 'Adoração',
    tocadaEm2026: '🔥 Cantada nos domingos de 2026',
    versiculo: 'Salmos 63:1',
    youtubeUrl: 'https://www.youtube.com/results?search_query=Eu+So+Quero+Tua+Presenca+Theo+Rubia',
    estrofes: [
      'Coro do telão da IBPMCR:\nOs meus olhos em Ti\nNada mais me satisfaz\nEu só quero a Tua presença, Jesus!',
    ],
  },
  {
    id: 'real-8',
    titulo: 'Deus de Promessas',
    artista: 'Davi Sacer • Repertório IBPMCR 2026',
    tom: 'Bb',
    categoria: 'Celebração',
    tocadaEm2026: '🔥 Cantada em 4 cultos de 2026',
    versiculo: 'Números 23:19',
    youtubeUrl: 'https://www.youtube.com/results?search_query=Deus+de+Promessas+Davi+Sacer',
    estrofes: [
      'Coro de fé:\nSei que os Teus olhos sempre atentos permanecem em mim\nTu és Deus de promessas, Deus que não é homem pra mentir!',
    ],
  },
  {
    id: 'real-9',
    titulo: 'Hino da Vitória',
    artista: 'Cassiane • Quarta Profética 2026',
    tom: 'A',
    categoria: 'Celebração',
    tocadaEm2026: '🔥 Cantada em 4 cultos de 2026',
    versiculo: 'Êxodo 14:21',
    youtubeUrl: 'https://www.youtube.com/results?search_query=Hino+da+Vitoria+Cassiane',
    estrofes: [
      'Coro pentecostal:\nQuem é o homem que teve o poder de andar sobre o mar?\nSó Jesus! Ele é o Senhor da nossa vitória!',
    ],
  },
  {
    id: 'real-10',
    titulo: 'A Ele a Glória',
    artista: 'Diante do Trono • Repertório IBPMCR 2026',
    tom: 'Em',
    categoria: 'Adoração',
    tocadaEm2026: '🔥 Cantada em 4 cultos de 2026',
    versiculo: 'Romanos 11:36',
    youtubeUrl: 'https://www.youtube.com/results?search_query=A+Ele+a+Gloria+Diante+do+Trono',
    estrofes: [
      'Escritura cantada (Rm 11:36):\nPorque dEle e por Ele, para Ele são todas as coisas\nA Ele a glória! A Ele a glória para sempre, amém!',
    ],
  },
  {
    id: 'real-11',
    titulo: 'Poderoso Deus',
    artista: 'Antônio Cirilo • Repertório IBPMCR 2026',
    tom: 'C',
    categoria: 'Adoração',
    tocadaEm2026: '🔥 Cantada em 4 cultos de 2026',
    versiculo: 'Apocalipse 5:13',
    youtubeUrl: 'https://www.youtube.com/results?search_query=Poderoso+Deus+Antonio+Cirilo',
    estrofes: [
      'Coro de adoração:\nAo que está assentado no trono e ao Cordeiro\nSeja o louvor, e a honra, e a glória, e o domínio pelos séculos dos séculos!',
    ],
  },
  {
    id: 'real-12',
    titulo: 'Bendita Será a Nossa Casa',
    artista: 'Conferência da Família IBPMCR 2026',
    tom: 'D',
    categoria: 'Cultos 2026',
    tocadaEm2026: '🔥 Hino da Conferência da Família 2026',
    versiculo: 'Josué 24:15',
    youtubeUrl: 'https://www.youtube.com/results?search_query=Bendita+Sera+a+Nossa+Casa+louvor',
    estrofes: [
      'Declaração da Família:\nBendita será a nossa casa, benditos serão nossos filhos\nMinha casa não será abalada, em Cristo está alicerçada!',
    ],
  },
  {
    id: 'real-13',
    titulo: 'Caminho no Deserto (Way Maker)',
    artista: 'Soraya Moraes / Nívea Soares • IBPMCR 2026',
    tom: 'E',
    categoria: 'Adoração',
    tocadaEm2026: '🔥 Cantada em 3 cultos de 2026',
    versiculo: 'Isaías 43:19',
    youtubeUrl: 'https://www.youtube.com/results?search_query=Caminho+no+Deserto+Soraya+Moraes',
    estrofes: [
      'Coro:\nDeus de milagres, Deus de promessas\nCaminho no deserto, luz na escuridão — meu Deus, esse é quem Tu és!',
    ],
  },
  {
    id: 'real-14',
    titulo: 'Restitui',
    artista: 'Davi Sacer / Toque no Altar • IBPMCR 2026',
    tom: 'G',
    categoria: 'Celebração',
    tocadaEm2026: '🔥 Cantada em 3 cultos de 2026',
    versiculo: 'Joel 2:25',
    youtubeUrl: 'https://www.youtube.com/results?search_query=Restitui+Toque+no+Altar',
    estrofes: [
      'Coro:\nRestitui! Eu quero de volta o que é meu\nSara-me e põe Teu azeite em minha dor!',
    ],
  },
  {
    id: 'real-15',
    titulo: 'Em Teus Braços',
    artista: 'Laura Souguellis • IBPMCR 2026',
    tom: 'A',
    categoria: 'Adoração',
    tocadaEm2026: '🔥 Cantada em 3 cultos de 2026',
    versiculo: 'Salmos 91:4',
    youtubeUrl: 'https://www.youtube.com/results?search_query=Em+Teus+Bracos+Laura+Souguellis',
    estrofes: [
      'Coro:\nSeguro estou nos braços dAquele que nunca me deixou\nSeu amor perfeito sempre esteve repousado em mim!',
    ],
  },
  {
    id: 'real-16',
    titulo: 'Bondade de Deus',
    artista: 'Isaías Saad • IBPMCR 2026',
    tom: 'G',
    categoria: 'Adoração',
    tocadaEm2026: '🔥 Cultos de Celebração 2026',
    versiculo: 'Salmos 23:6',
    youtubeUrl: 'https://www.youtube.com/results?search_query=Bondade+de+Deus+Isaias+Saad',
    estrofes: [
      'Coro:\nTua bondade me seguirá, me seguirá, Senhor\nEu me rendo a Ti, Te dou o meu ser, tudo o que sou!',
    ],
  },
  {
    id: 'real-17',
    titulo: 'Santo Pra Sempre',
    artista: 'Gabriel Guedes / Fernandinho • IBPMCR 2026',
    tom: 'Bb',
    categoria: 'Adoração',
    tocadaEm2026: '🔥 Cultos de Celebração 2026',
    versiculo: 'Apocalipse 4:8',
    youtubeUrl: 'https://www.youtube.com/results?search_query=Santo+Pra+Sempre+Gabriel+Guedes',
    estrofes: [
      'Coro:\nTeu nome é o mais alto, Teu nome é o maior\nTeu nome é sobre todos — Santo pra sempre!',
    ],
  },
  // HARPA CRISTÃ (DOMÍNIO PÚBLICO — LETRAS COMPLETAS)
  {
    id: 'h1',
    titulo: 'Alvo Mais Que a Neve (Harpa 39)',
    artista: 'Harpa Cristã • Santa Ceia IBPMCR',
    tom: 'C',
    categoria: 'Harpa Cristã',
    tocadaEm2026: '🍷 Santa Ceia 2026',
    estrofes: [
      'Bendito seja o Cordeiro\nQue na cruz por nós padeceu\nBendito seja o Seu sangue\nQue por nós ali Ele verteu',
      'Refrão:\nAlvo mais que a neve\nAlvo mais que a neve\nSim, nesse sangue lavado\nMais alvo que a neve serei!',
    ],
  },
  {
    id: 'h2',
    titulo: 'Porque Ele Vive (Harpa 545)',
    artista: 'Harpa Cristã • Clássico',
    tom: 'G',
    categoria: 'Harpa Cristã',
    estrofes: [
      'Deus enviou Seu Filho amado\nPara morrer no meu lugar\nNa cruz pagou por meus pecados\nMas o sepulcro vazio está, porque Ele vive!',
      'Refrão:\nPorque Ele vive, posso crer no amanhã\nPorque Ele vive, temor não há\nMas eu bem sei, eu sei, que a minha vida\nEstá nas mãos de meu Jesus, que vivo está!',
      'E quando enfim chegar a hora\nEm que a morte enfrentarei\nSem medo, então, terei vitória\nVerei na glória o meu Jesus, que vivo está!',
    ],
  },
  {
    id: 'h3',
    titulo: 'Grandioso És Tu (Harpa 526)',
    artista: 'Harpa Cristã • Adoração',
    tom: 'A',
    categoria: 'Harpa Cristã',
    estrofes: [
      'Senhor meu Deus, quando eu maravilhado\nFico a pensar nas obras de Tuas mãos\nNo céu azul de estrelas pontilhado\nO Teu poder mostrando a criação',
      'Refrão:\nEntão minha alma canta a Ti, Senhor\nGrandioso és Tu! Grandioso és Tu!\nEntão minha alma canta a Ti, Senhor\nGrandioso és Tu! Grandioso és Tu!',
    ],
  },
  {
    id: 'h4',
    titulo: 'Rude Cruz (Harpa 291)',
    artista: 'Harpa Cristã • Santa Ceia',
    tom: 'G',
    categoria: 'Harpa Cristã',
    estrofes: [
      'Rude cruz se erigiu, dela o dia fugiu\nComo emblema de vergonha e dor\nMas contemplo esta cruz porque nela Jesus\nDeu a vida por mim, pecador',
      'Refrão:\nSim, eu amo a mensagem da cruz\nTé morrer eu a vou proclamar\nLevarei eu também minha cruz\nTé por uma coroa trocar!',
    ],
  },
];

const CATEGORIAS: LouvorCat[] = ['Todos', 'Cultos 2026', 'Adoração', 'Celebração', 'Harpa Cristã'];

export default function LouvorScreen() {
  const [busca, setBusca] = useState('');
  const [cat, setCat] = useState<LouvorCat>('Todos');
  const [ativoId, setAtivoId] = useState(REPERTORIO_IBPMCR[0].id);
  const [fontSize, setFontSize] = useState(17);

  const filtrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return REPERTORIO_IBPMCR.filter((l) => {
      const okCat = cat === 'Todos' || l.categoria === cat || (cat === 'Cultos 2026' && !!l.tocadaEm2026);
      if (!okCat) return false;
      if (!q) return true;
      return (
        l.titulo.toLowerCase().includes(q) ||
        l.artista.toLowerCase().includes(q) ||
        l.estrofes.some((e) => e.toLowerCase().includes(q))
      );
    });
  }, [busca, cat]);

  const ativo = REPERTORIO_IBPMCR.find((l) => l.id === ativoId) || filtrados[0] || REPERTORIO_IBPMCR[0];

  return (
    <ScreenContainer>
      <View style={styles.hero}>
        <Badge label="Repertório Real 2026 • IBPMCR" tone="gold" />
        <Text style={styles.heroTitle}>Louvores da Igreja</Text>
        <Text style={styles.heroSub}>
          Músicas reais ministradas nos cultos de 2026 da IBPM Carvalho Ramos + hinos da Harpa Cristã.
        </Text>
        <Button
          label="Ouvir no Canal @ibpmcr"
          icon="logo-youtube"
          variant="primary"
          onPress={() => Linking.openURL(CHURCH_INFO.youtubeUrl)}
        />
      </View>

      {/* BUSCA + FILTROS */}
      <View style={styles.searchWrap}>
        <AppIcon name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={busca}
          onChangeText={setBusca}
          placeholder="Buscar louvor, cantor ou trecho..."
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {CATEGORIAS.map((c) => {
          const active = cat === c;
          return (
            <TouchableOpacity
              key={c}
              onPress={() => setCat(c)}
              style={[styles.filterPill, active && styles.filterPillActive]}
            >
              <Text style={[styles.filterPillText, active && { color: '#FFF' }]}>{c}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* CARD DO LOUVOR SELECIONADO */}
      <Card style={styles.lyricsCard}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, gap: 4 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              <Badge label={`Tom: ${ativo.tom}`} tone="red" />
              {ativo.tocadaEm2026 ? <Badge label={ativo.tocadaEm2026} tone="gold" /> : null}
            </View>
            <Text style={styles.songTitle}>{ativo.titulo}</Text>
            <Text style={styles.songArtist}>
              {ativo.artista} {ativo.versiculo ? `• ${ativo.versiculo}` : ''}
            </Text>
          </View>
          <View style={styles.fontControls}>
            <TouchableOpacity onPress={() => setFontSize((s) => Math.max(13, s - 2))} style={styles.fontBtn}>
              <Text style={styles.fontBtnText}>A-</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setFontSize((s) => Math.min(26, s + 2))} style={styles.fontBtn}>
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

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs }}>
          {ativo.youtubeUrl ? (
            <Button
              label="Ouvir no YouTube"
              icon="logo-youtube"
              variant="primary"
              onPress={() => Linking.openURL(ativo.youtubeUrl!)}
              style={{ flex: 1 }}
            />
          ) : null}
          <Button
            label="Letra Completa"
            icon="search"
            variant="outline"
            onPress={() =>
              Linking.openURL(
                `https://www.letras.mus.br/?q=${encodeURIComponent(ativo.titulo)}`
              )
            }
            style={{ flex: 1 }}
          />
        </View>
      </Card>

      {/* LISTA COMPLETA DO REPERTÓRIO */}
      <Text style={styles.listHeading}>Repertório ({filtrados.length} louvores)</Text>
      <View style={{ gap: spacing.xs }}>
        {filtrados.map((l) => {
          const sel = l.id === ativo.id;
          return (
            <TouchableOpacity
              key={l.id}
              onPress={() => setAtivoId(l.id)}
              style={[styles.songRow, sel && styles.songRowActive]}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.songRowTitle, sel && { color: colors.heartRed }]}>{l.titulo}</Text>
                <Text style={styles.songRowSub} numberOfLines={1}>
                  {l.artista} {l.tocadaEm2026 ? `• ${l.tocadaEm2026}` : ''}
                </Text>
              </View>
              <Badge label={l.tom} tone={sel ? 'red' : 'blue'} />
            </TouchableOpacity>
          );
        })}
      </View>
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
  lyricsCard: { gap: spacing.sm },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm },
  songTitle: { fontFamily: fonts.serif, fontSize: 22, fontWeight: '700', color: colors.textPrimary, marginTop: 4 },
  songArtist: { fontSize: 12, color: colors.textMuted },
  fontControls: { flexDirection: 'row', gap: 6 },
  fontBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontBtnText: { fontSize: 12.5, fontWeight: '800', color: colors.textPrimary },
  stanza: { color: colors.textPrimary, fontWeight: '500' },
  listHeading: { fontSize: 15, fontWeight: '800', color: colors.textPrimary, marginTop: 4 },
  songRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  songRowActive: {
    borderColor: colors.heartRed,
    backgroundColor: colors.heartRedSoft,
  },
  songRowTitle: { fontSize: 14, fontWeight: '800', color: colors.textPrimary },
  songRowSub: { fontSize: 11.5, color: colors.textSecondary },
});
