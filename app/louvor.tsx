import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { AppIcon, ScreenContainer, Card, Badge, Button, AppModal } from '../components/ui';
import { UnderlineTabs } from '../components/ui/UnderlineTabs';
import { YouTubeEmbedPlayer } from '../components/ui/YouTubeEmbedPlayer';
import { colors, spacing, radius, fonts } from '../theme/tokens';

type LouvorViewTab = 'letra' | 'repertorio';
type LouvorCat = 'Todos' | 'Cultos 2026' | 'Adoração' | 'Celebração' | 'Harpa Cristã';

interface LouvorItem {
  id: string;
  titulo: string;
  artista: string;
  videoId: string;
  categoria: Exclude<LouvorCat, 'Todos'>;
  tocadaEm2026?: string;
  versiculo?: string;
  secoes: Array<{ rotulo: string; texto: string }>;
}

/**
 * Repertório REAL minerado das 84 transcrições dos cultos de 2026 da IBPM Carvalho Ramos
 * + hinos da Harpa Cristã — 100% DENTRO DO APP (Player YouTube embutido + Letras limpas, SEM cifras e SEM saída externa!).
 */
const REPERTORIO_IBPMCR: LouvorItem[] = [
  {
    id: 'real-1',
    titulo: 'Tua Presença Vale Mais',
    artista: 'Mateus Brito / Marcos Freire • IBPMCR 2026',
    videoId: '9PdQkZAf7GE',
    categoria: 'Cultos 2026',
    tocadaEm2026: 'Tocada 10x em 2026',
    versiculo: 'Salmos 84:10',
    secoes: [
      {
        rotulo: 'VERSO',
        texto:
          'Não há outro lugar onde eu queira estar\nSenão aos Teus pés, a Te adorar\nTudo o que eu tenho, tudo o que eu sou\nEntrego em Teu altar de todo coração',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Tua presença vale mais que a própria vida\nTua presença é o meu tesouro, meu refúgio\nNão há nada neste mundo que eu deseje mais\nDo que permanecer em Tua presença, Senhor',
      },
    ],
  },
  {
    id: 'real-2',
    titulo: 'Te Agradeço',
    artista: 'Diante do Trono • IBPMCR 2026',
    videoId: '8gKsfcIvnt0',
    categoria: 'Cultos 2026',
    tocadaEm2026: 'Tocada 10x em 2026',
    versiculo: '1 Tessalonicenses 5:18',
    secoes: [
      {
        rotulo: 'VERSO',
        texto:
          'Por tudo o que tens feito, por tudo o que vais fazer\nPor Tuas promessas e tudo o que és\nEu quero Te agradecer com todo o meu ser',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Te agradeço, meu Senhor\nTe agradeço, meu Senhor\nTe agradeço por me libertar e salvar\nPor ter morrido em meu lugar, Te agradeço!',
      },
    ],
  },
  {
    id: 'real-3',
    titulo: 'Maranata',
    artista: 'Ministério Avivah • Lema da IBPMCR',
    videoId: 'iS6GXPbhCwU',
    categoria: 'Cultos 2026',
    tocadaEm2026: 'Tocada 7x em 2026',
    versiculo: 'Apocalipse 22:20',
    secoes: [
      {
        rotulo: 'VERSO',
        texto:
          'Tu és a minha luz, a minha salvação\nE a Ti me renderei\nSe ao teu lado estou, seguro em Tuas mãos\nEu nada temerei',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Oh, oh, oh, Tu és Santo, ó Senhor\nOh, oh, oh, Tu és digno de louvor\nSó em Ti confiarei, eu nada temerei\nEm frente eu irei, pois eu sei que vivo estás!',
      },
      {
        rotulo: 'PONTE',
        texto: 'Vem, Jesus! Vem, Jesus!\nMaranata! Ora vem, Senhor Jesus!',
      },
    ],
  },
  {
    id: 'real-4',
    titulo: 'Estações (Ao Vivo na IBPMCR)',
    artista: 'Larissa Liz • Gravação Oficial @ibpmcr',
    videoId: 'kerl3BaazWs',
    categoria: 'Cultos 2026',
    tocadaEm2026: 'Vídeo oficial @ibpmcr',
    versiculo: 'Eclesiastes 3:1',
    secoes: [
      {
        rotulo: 'VERSO',
        texto:
          'Em cada estação da minha caminhada\nA Tua fidelidade nunca falha\nMesmo quando o inverno parece longo\nTua promessa faz nascer um novo tempo',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Eu confio no Senhor das estações\nO tempo de cantar chegou sobre a minha casa\nTua glória enche este lugar!',
      },
    ],
  },
  {
    id: 'real-5',
    titulo: 'Me Atraiu',
    artista: 'Gabriela Rocha • IBPMCR 2026',
    videoId: 'Z6cONvRUFZQ',
    categoria: 'Adoração',
    tocadaEm2026: 'Tocada 6x em 2026',
    versiculo: 'Êxodo 3:3',
    secoes: [
      {
        rotulo: 'VERSO',
        texto:
          'Eu poderia estar em qualquer outro lugar\nMas Tua glória me chamou, me conquistou\nComo a sarça que ardia e não se consumia\nTeu fogo acendeu o meu coração',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'A Sua presença me atraiu\nA Sua presença me atraiu\nTiro as sandálias dos meus pés\nPois este lugar é santo, Senhor!',
      },
    ],
  },
  {
    id: 'real-6',
    titulo: 'Pode Morar Aqui',
    artista: 'Theo Rubia • IBPMCR 2026',
    videoId: 'n0fDvJAyrQ8',
    categoria: 'Adoração',
    tocadaEm2026: 'Tocada 4x em 2026',
    versiculo: '1 Coríntios 3:16',
    secoes: [
      {
        rotulo: 'VERSO',
        texto:
          'Abre as portas do meu coração\nFaz da minha vida a Tua habitação\nLimpa o que precisa ser restaurado em mim\nPara que Tua presença reine aqui',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Pode morar aqui, o meu coração é o Teu altar\nPode morar aqui, Espírito Santo\nFica comigo, faz morada em mim!',
      },
    ],
  },
  {
    id: 'real-7',
    titulo: 'Os Meus Olhos em Ti (Eu Só Quero Tua Presença)',
    artista: 'Theo Rubia • IBPMCR 2026',
    videoId: '56Y3X6e11Ss',
    categoria: 'Adoração',
    tocadaEm2026: 'Domingos de 2026',
    versiculo: 'Salmos 63:1',
    secoes: [
      {
        rotulo: 'REFRÃO',
        texto:
          'Os meus olhos estão em Ti\nNada mais me satisfaz\nEu só quero a Tua presença, Jesus\nÉ tudo o que a minha alma precisa!',
      },
    ],
  },
  {
    id: 'real-8',
    titulo: 'Deus de Promessas',
    artista: 'Davi Sacer • IBPMCR 2026',
    videoId: 'meiqsELWxNs',
    categoria: 'Celebração',
    tocadaEm2026: 'Tocada 4x em 2026',
    versiculo: 'Números 23:19',
    secoes: [
      {
        rotulo: 'VERSO',
        texto:
          'Sei que os Teus olhos sempre atentos permanecem em mim\nE os Teus ouvidos estão sensíveis para ouvir meu clamor\nPosso até chorar, mas a alegria vem de manhã',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'És Deus de perto e não de longe\nNunca mudaste, Tu és fiel!\nDeus de aliança, Deus de promessas\nDeus que não é homem pra mentir!',
      },
    ],
  },
  {
    id: 'real-9',
    titulo: 'Hino da Vitória',
    artista: 'Cassiane • Quarta Profética 2026',
    videoId: 'cWA81k-7kp0',
    categoria: 'Celebração',
    tocadaEm2026: 'Tocada 4x em 2026',
    versiculo: 'Êxodo 14:21',
    secoes: [
      {
        rotulo: 'VERSO',
        texto:
          'Quem é o homem que teve o poder de andar sobre o mar?\nQuem é Ele que pode fazer o mar se calar?\nNo momento em que a tempestade vier te afogar\nEle vem com toda autoridade e manda acalmar!',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Só Ele tem todo o poder na terra e no céu\nQuando Ele abre a porta, ninguém pode fechar\nCante o hino da vitória, porque Deus está aqui!',
      },
    ],
  },
  {
    id: 'real-10',
    titulo: 'A Ele a Glória',
    artista: 'Diante do Trono • IBPMCR 2026',
    videoId: 'Q_MerFW9qA4',
    categoria: 'Adoração',
    tocadaEm2026: 'Tocada 4x em 2026',
    versiculo: 'Romanos 11:36',
    secoes: [
      {
        rotulo: 'ESCRITURA CANTADA',
        texto:
          'Alfa, Ômega, Princípio e Fim\nSim, Ele é! Sim, Ele é!\nLírio do Vale, Estrela da Manhã\nPara sempre cantarei o Seu louvor',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Porque dEle e por Ele, para Ele são todas as coisas\nA Ele a glória! A Ele a glória!\nA Ele a glória para sempre, amém!',
      },
    ],
  },
  {
    id: 'real-11',
    titulo: 'Poderoso Deus',
    artista: 'Antônio Cirilo • IBPMCR 2026',
    videoId: 'X-IYqtdWsF4',
    categoria: 'Adoração',
    tocadaEm2026: 'Tocada 4x em 2026',
    versiculo: 'Apocalipse 5:13',
    secoes: [
      {
        rotulo: 'VERSO',
        texto:
          'Ao que está assentado no trono e ao Cordeiro\nSeja o louvor, e a honra, e a glória, e o domínio\nPelos séculos dos séculos, amém!',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Poderoso Deus, Poderoso Deus\nMinha alma anseia por Ti\nComo a corça suspira pelas águas\nAssim minha alma anseia por Ti!',
      },
    ],
  },
  {
    id: 'real-12',
    titulo: 'Bendita Será a Nossa Casa',
    artista: 'Conferência da Família IBPMCR 2026',
    videoId: 'Rxzi3DSBs6Q',
    categoria: 'Cultos 2026',
    tocadaEm2026: 'Conferência da Família',
    versiculo: 'Josué 24:15',
    secoes: [
      {
        rotulo: 'DECLARAÇÃO DA FAMÍLIA',
        texto:
          'Bendita será a nossa casa\nBenditos serão nossos filhos\nE nós glorificaremos ao Senhor!',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Minha casa não será abalada\nEm Cristo está alicerçada\nEu e a minha casa serviremos ao Senhor!',
      },
    ],
  },
  {
    id: 'real-13',
    titulo: 'Caminho no Deserto (Way Maker)',
    artista: 'Soraya Moraes / Nívea Soares • IBPMCR 2026',
    videoId: 'xDR4vQtArMo',
    categoria: 'Adoração',
    tocadaEm2026: 'Tocada 3x em 2026',
    versiculo: 'Isaías 43:19',
    secoes: [
      {
        rotulo: 'VERSO',
        texto:
          'Estás aqui, movendo entre nós\nTe adorarei, Te adorarei\nEstás aqui, mudando destinos\nTe adorarei, Te adorarei',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Deus de milagres, Deus de promessas\nCaminho no deserto, luz na escuridão\nMeu Deus, esse é quem Tu és!',
      },
    ],
  },
  {
    id: 'real-14',
    titulo: 'Restitui',
    artista: 'Davi Sacer / Toque no Altar • IBPMCR 2026',
    videoId: 'Om2Ygtz6tZU',
    categoria: 'Celebração',
    tocadaEm2026: 'Tocada 3x em 2026',
    versiculo: 'Joel 2:25',
    secoes: [
      {
        rotulo: 'REFRÃO',
        texto:
          'Restitui! Eu quero de volta o que é meu\nSara-me e põe Teu azeite em minha dor\nRestitui e leva-me às águas tranquilas\nLava-me e refrigera a minha alma, Senhor!',
      },
    ],
  },
  {
    id: 'real-15',
    titulo: 'Em Teus Braços',
    artista: 'Laura Souguellis • IBPMCR 2026',
    videoId: 'IxpWNuxGmzc',
    categoria: 'Adoração',
    tocadaEm2026: 'Tocada 3x em 2026',
    versiculo: 'Salmos 91:4',
    secoes: [
      {
        rotulo: 'REFRÃO',
        texto:
          'Seguro estou nos braços dAquele que nunca me deixou\nSeu amor perfeito sempre esteve repousado em mim\nE se eu passar pelo vale, acharei conforto em Teu amor\nPois eu sei que és aquele que me guarda!',
      },
    ],
  },
  {
    id: 'real-16',
    titulo: 'Bondade de Deus',
    artista: 'Isaías Saad • IBPMCR 2026',
    videoId: 'mZ9yZYo9Mmk',
    categoria: 'Adoração',
    tocadaEm2026: 'Cultos de 2026',
    versiculo: 'Salmos 23:6',
    secoes: [
      {
        rotulo: 'VERSO',
        texto:
          'Te amo, Deus, Tua graça nunca falha\nTodos os dias eu estou em Tuas mãos\nDesde quando me levanto até eu me deitar\nEu cantarei da bondade de Deus',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Tua bondade me seguirá, me seguirá, Senhor\nEu me rendo a Ti, Te dou o meu ser, tudo o que sou\nTua bondade me seguirá, me seguirá, Senhor!',
      },
    ],
  },
  {
    id: 'real-17',
    titulo: 'Santo Pra Sempre',
    artista: 'Gabriel Guedes / Fernandinho • IBPMCR 2026',
    videoId: 'ijNCc7ICCck',
    categoria: 'Adoração',
    tocadaEm2026: 'Cultos de 2026',
    versiculo: 'Apocalipse 4:8',
    secoes: [
      {
        rotulo: 'VERSO',
        texto:
          'As gerações se rendem pra cantar a Ti\nO Cordeiro que venceu, assentado está\nTodos os que partiram e os que ainda virão\nCantarão em uma só voz ao Rei dos reis',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Teu nome é o mais alto, Teu nome é o maior\nTeu nome é sobre todos\nOs anjos clamam Santo, toda criação diz Santo\nExaltado és, Santo pra sempre!',
      },
    ],
  },
  {
    id: 'h1',
    titulo: 'Alvo Mais Que a Neve (Harpa 39)',
    artista: 'Harpa Cristã • Santa Ceia IBPMCR',
    videoId: '3wVaDeVWI5k',
    categoria: 'Harpa Cristã',
    tocadaEm2026: 'Santa Ceia 2026',
    secoes: [
      {
        rotulo: 'ESTROFE 1',
        texto:
          'Bendito seja o Cordeiro\nQue na cruz por nós padeceu\nBendito seja o Seu sangue\nQue por nós ali Ele verteu',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Alvo mais que a neve\nAlvo mais que a neve\nSim, nesse sangue lavado\nMais alvo que a neve serei!',
      },
      {
        rotulo: 'ESTROFE 2',
        texto:
          'Quão espinhosa a coroa\nQue Jesus por nós suportou\nOh, quão profundas as chagas\nQue nos provam quanto Ele amou!',
      },
    ],
  },
  {
    id: 'h2',
    titulo: 'Porque Ele Vive (Harpa 545)',
    artista: 'Harpa Cristã • Clássico',
    videoId: 'tVx6KHWz0HU',
    categoria: 'Harpa Cristã',
    secoes: [
      {
        rotulo: 'ESTROFE 1',
        texto:
          'Deus enviou Seu Filho amado\nPara morrer no meu lugar\nNa cruz pagou por meus pecados\nMas o sepulcro vazio está, porque Ele vive!',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Porque Ele vive, posso crer no amanhã\nPorque Ele vive, temor não há\nMas eu bem sei, eu sei, que a minha vida\nEstá nas mãos de meu Jesus, que vivo está!',
      },
      {
        rotulo: 'ESTROFE 2',
        texto:
          'E quando enfim chegar a hora\nEm que a morte enfrentarei\nSem medo, então, terei vitória\nVerei na glória o meu Jesus, que vivo está!',
      },
    ],
  },
  {
    id: 'h3',
    titulo: 'Grandioso És Tu (Harpa 526)',
    artista: 'Harpa Cristã • Adoração',
    videoId: 'q_krGry3yFE',
    categoria: 'Harpa Cristã',
    secoes: [
      {
        rotulo: 'ESTROFE 1',
        texto:
          'Senhor meu Deus, quando eu maravilhado\nFico a pensar nas obras de Tuas mãos\nNo céu azul de estrelas pontilhado\nO Teu poder mostrando a criação',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Então minha alma canta a Ti, Senhor\nGrandioso és Tu! Grandioso és Tu!\nEntão minha alma canta a Ti, Senhor\nGrandioso és Tu! Grandioso és Tu!',
      },
    ],
  },
  {
    id: 'h4',
    titulo: 'Rude Cruz (Harpa 291)',
    artista: 'Harpa Cristã • Santa Ceia',
    videoId: '71mhH3O3RJQ',
    categoria: 'Harpa Cristã',
    secoes: [
      {
        rotulo: 'ESTROFE 1',
        texto:
          'Rude cruz se erigiu, dela o dia fugiu\nComo emblema de vergonha e dor\nMas contemplo esta cruz porque nela Jesus\nDeu a vida por mim, pecador',
      },
      {
        rotulo: 'REFRÃO',
        texto:
          'Sim, eu amo a mensagem da cruz\nTé morrer eu a vou proclamar\nLevarei eu também minha cruz\nTé por uma coroa trocar!',
      },
    ],
  },
];

const CATEGORIAS: LouvorCat[] = ['Todos', 'Cultos 2026', 'Adoração', 'Celebração', 'Harpa Cristã'];

export default function LouvorScreen() {
  const [viewTab, setViewTab] = useState<LouvorViewTab>('letra');
  const [busca, setBusca] = useState('');
  const [cat, setCat] = useState<LouvorCat>('Todos');
  const [catModalOpen, setCatModalOpen] = useState(false);

  const [ativoId, setAtivoId] = useState(REPERTORIO_IBPMCR[0].id);
  const [fontSize, setFontSize] = useState(17);
  const [modoTelao, setModoTelao] = useState(false);

  const filtrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return REPERTORIO_IBPMCR.filter((l) => {
      const okCat = cat === 'Todos' || l.categoria === cat || (cat === 'Cultos 2026' && !!l.tocadaEm2026);
      if (!okCat) return false;
      if (!q) return true;
      return (
        l.titulo.toLowerCase().includes(q) ||
        l.artista.toLowerCase().includes(q) ||
        l.secoes.some((s) => s.texto.toLowerCase().includes(q))
      );
    });
  }, [busca, cat]);

  const ativoIndex = Math.max(
    0,
    REPERTORIO_IBPMCR.findIndex((l) => l.id === ativoId)
  );
  const ativo = REPERTORIO_IBPMCR[ativoIndex] || REPERTORIO_IBPMCR[0];

  function irAnterior() {
    const prev = (ativoIndex - 1 + REPERTORIO_IBPMCR.length) % REPERTORIO_IBPMCR.length;
    setAtivoId(REPERTORIO_IBPMCR[prev].id);
  }

  function irProximo() {
    const next = (ativoIndex + 1) % REPERTORIO_IBPMCR.length;
    setAtivoId(REPERTORIO_IBPMCR[next].id);
  }

  return (
    <View style={styles.root}>
      {/* UNDERLINE TABS LIMPAS COLADAS NO TOPO (ZERO BOTÕES SOLTOS!) */}
      <UnderlineTabs<LouvorViewTab>
        items={[
          { key: 'letra', label: 'Letra & Player', icon: 'musical-notes-outline' },
          { key: 'repertorio', label: `Repertório 2026 (${REPERTORIO_IBPMCR.length})`, icon: 'clipboard-outline' },
        ]}
        activeKey={viewTab}
        onChange={setViewTab}
      />

      <ScreenContainer>
        {viewTab === 'letra' ? (
          <>
            {/* PLAYER YOUTUBE EMBUTIDO 100% DENTRO DO APP (ZERO SAÍDA EXTERNA!) */}
            <View style={styles.playerShell}>
              <YouTubeEmbedPlayer videoId={ativo.videoId} title={ativo.titulo} />
            </View>

            {/* CARTÃO DE LETRA PURA (SEM CIFRAS!) COM A-/A+ E MODO TELÃO */}
            <Card style={[styles.lyricsCard, modoTelao && styles.lyricsCardDark]}>
              <View style={styles.metaRow}>
                {ativo.tocadaEm2026 ? <Badge label={ativo.tocadaEm2026} tone="gold" /> : null}
                {ativo.versiculo ? <Badge label={ativo.versiculo} tone="blue" /> : null}
              </View>

              <Text style={[styles.songTitle, modoTelao && { color: '#FFFDF8' }]}>{ativo.titulo}</Text>
              <Text style={[styles.songArtist, modoTelao && { color: '#C9C0B5' }]}>{ativo.artista}</Text>

              {/* CONTROLES DE LEITURA */}
              <View style={styles.controlsBar}>
                <View style={styles.fontControls}>
                  <TouchableOpacity
                    onPress={() => setFontSize((s) => Math.max(14, s - 2))}
                    style={[styles.fontBtn, modoTelao && styles.fontBtnDark]}
                  >
                    <Text style={[styles.fontBtnText, modoTelao && { color: '#FFF' }]}>A-</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setFontSize((s) => Math.min(26, s + 2))}
                    style={[styles.fontBtn, modoTelao && styles.fontBtnDark]}
                  >
                    <Text style={[styles.fontBtnText, modoTelao && { color: '#FFF' }]}>A+</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  onPress={() => setModoTelao((m) => !m)}
                  style={[styles.telaoBtn, modoTelao && styles.telaoBtnActive]}
                >
                  <AppIcon name="moon-outline" size={14} color={modoTelao ? '#171412' : '#FFF'} />
                  <Text style={[styles.telaoBtnText, modoTelao && { color: '#171412' }]}>
                    {modoTelao ? 'Modo Claro' : 'Modo Telão'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* LETRA PURA E LIMPA (ZERO CIFRAS) */}
              <View style={styles.sectionsWrap}>
                {ativo.secoes.map((sec, idx) => (
                  <View key={idx} style={styles.sectionItem}>
                    <Text style={[styles.sectionLabel, modoTelao && { color: colors.flameGold }]}>
                      {sec.rotulo}
                    </Text>
                    <Text
                      style={[
                        styles.stanza,
                        { fontSize, lineHeight: Math.round(fontSize * 1.62) },
                        modoTelao && { color: '#FAF6F0' },
                      ]}
                    >
                      {sec.texto}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={styles.navRow}>
                <Button label="← Anterior" variant="outline" onPress={irAnterior} style={{ flex: 1 }} />
                <Button label="Próximo →" variant="navy" onPress={irProximo} style={{ flex: 1 }} />
              </View>
            </Card>
          </>
        ) : (
          <>
            {/* BUSCA + DROPDOWN COMPACTO DE CATEGORIA (SEM FILEIRA DE BOTÕES SOLTOS!) */}
            <View style={styles.searchWrap}>
              <AppIcon name="search" size={17} color={colors.textMuted} />
              <TextInput
                value={busca}
                onChangeText={setBusca}
                placeholder="Buscar louvor, cantor ou trecho..."
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
              />
            </View>

            <TouchableOpacity
              onPress={() => setCatModalOpen(true)}
              style={styles.dropdownRow}
              accessibilityRole="button"
            >
              <Text style={styles.dropdownLabel}>Categoria: {cat}</Text>
              <Text style={styles.dropdownCaret}>Alterar ▾</Text>
            </TouchableOpacity>

            <View style={styles.listGroup}>
              {filtrados.map((l, idx) => {
                const sel = l.id === ativo.id;
                return (
                  <TouchableOpacity
                    key={l.id}
                    onPress={() => {
                      setAtivoId(l.id);
                      setViewTab('letra');
                    }}
                    style={[
                      styles.songRow,
                      idx < filtrados.length - 1 && styles.rowDivider,
                      sel && styles.songRowActive,
                    ]}
                  >
                    <View style={[styles.playMini, sel && { backgroundColor: colors.heartRed }]}>
                      <AppIcon name="play-circle" size={18} color={sel ? '#FFF' : colors.heartRed} />
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={[styles.songRowTitle, sel && { color: colors.heartRed }]}>
                        {l.titulo}
                      </Text>
                      <Text style={styles.songRowSub} numberOfLines={1}>
                        {l.artista} {l.tocadaEm2026 ? `• ${l.tocadaEm2026}` : ''}
                      </Text>
                    </View>
                    <AppIcon name="arrow-forward" size={15} color={colors.textMuted} />
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}
      </ScreenContainer>

      <AppModal
        visible={catModalOpen}
        title="Filtrar Repertório"
        onClose={() => setCatModalOpen(false)}
      >
        <View style={{ gap: 6 }}>
          {CATEGORIAS.map((c) => {
            const active = cat === c;
            return (
              <TouchableOpacity
                key={c}
                onPress={() => {
                  setCat(c);
                  setCatModalOpen(false);
                }}
                style={[styles.modalOption, active && styles.modalOptionActive]}
              >
                <Text style={[styles.modalOptionText, active && { color: '#FFF' }]}>{c}</Text>
                {active ? <AppIcon name="checkmark-circle" size={18} color="#FFF" /> : null}
              </TouchableOpacity>
            );
          })}
        </View>
      </AppModal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  playerShell: {
    backgroundColor: colors.navyDark,
    borderRadius: radius.xl,
    padding: 6,
  },
  lyricsCard: { gap: spacing.sm, padding: spacing.lg },
  lyricsCardDark: {
    backgroundColor: '#171412',
    borderColor: '#2E2824',
  },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  songTitle: { fontFamily: fonts.serif, fontSize: 24, fontWeight: '700', color: colors.textPrimary },
  songArtist: { fontSize: 12.5, color: colors.textMuted },
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  fontControls: { flexDirection: 'row', gap: 6 },
  fontBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  fontBtnDark: { backgroundColor: '#2A2521', borderColor: '#3E3731' },
  fontBtnText: { fontSize: 12.5, fontWeight: '800', color: colors.textPrimary },
  telaoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.md,
    backgroundColor: colors.navyDark,
  },
  telaoBtnActive: { backgroundColor: colors.flameGold },
  telaoBtnText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  sectionsWrap: { gap: spacing.lg, paddingVertical: spacing.sm },
  sectionItem: { gap: 4 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.9,
    color: colors.flameText,
  },
  stanza: { color: colors.textPrimary, fontWeight: '500' },
  navRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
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
  searchInput: { flex: 1, paddingVertical: 11, fontSize: 14, color: colors.textPrimary },
  dropdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
  },
  dropdownLabel: { fontSize: 13.5, fontWeight: '700', color: colors.textPrimary },
  dropdownCaret: { fontSize: 12.5, fontWeight: '800', color: colors.heartRed },
  listGroup: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  songRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  songRowActive: { backgroundColor: colors.heartRedSoft },
  playMini: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    backgroundColor: colors.heartRedSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  songRowTitle: { fontSize: 14, fontWeight: '800', color: colors.textPrimary },
  songRowSub: { fontSize: 11.5, color: colors.textSecondary },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  modalOptionActive: { backgroundColor: colors.heartRed },
  modalOptionText: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
});
