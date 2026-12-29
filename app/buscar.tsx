import { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../lib/supabase';
import { CHURCH_INFO } from '../lib/churchConfig';
import { AppIcon, type AppIconName, ScreenContainer, Card, Badge } from '../components/ui';
import { colors, spacing, radius, typography } from '../theme/tokens';

interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  route: string;
  icon: AppIconName;
  keywords: string;
}

const STATIC_INDEX: SearchEntry[] = [
  {
    id: 'm-play',
    title: 'Cultos • Acervo Completo @ibpmcr (508 vídeos)',
    subtitle: 'Cultos ao vivo, Playlists, Temas Bíblicos, Bíblia inline e Anotações',
    category: 'Cultos',
    route: '/videos',
    icon: 'play-circle',
    keywords: 'video videos play youtube culto ao vivo pregacao playlists domingo quarta santa ceia',
  },
  {
    id: 'm-jogos',
    title: 'Jogos Bíblicos — Adultos & Salinha Kids',
    subtitle: 'Termo Bíblico, Conexões, Quiz EBD e jogos infantis (3–10 anos)',
    category: 'Família',
    route: '/jogos-igreja',
    icon: 'game-controller',
    keywords: 'jogo jogos termo biblico conexoes quiz ebd kids salinha crianca laura professora colorir memoria',
  },
  {
    id: 'm-loja',
    title: 'Lojinha, Material EBD & Bazar Solidário',
    subtitle: 'Camisas oficiais, Revista da EBD, Apostila de Batismo e peças únicas do Bazar',
    category: 'Lojinha & Bazar',
    route: '/loja',
    icon: 'bag-handle-outline',
    keywords: 'loja lojinha bazar camisa blusa camiseta roupa ebd revista livro apostila comprar encomenda',
  },
  {
    id: 'm-cantina',
    title: 'Cantina de Hoje (Pedido sem Fila)',
    subtitle: 'Combo salgado + refri R$ 8, empadão, quentinha, PIX exato e senha expressa',
    category: 'Cantina',
    route: '/cantina',
    icon: 'restaurant-outline',
    keywords: 'cantina comida salgado coxinha empadao refrigerante lanche quentinha comer pix',
  },
  {
    id: 'm-modo-culto',
    title: 'Modo Culto de Domingo',
    subtitle: 'Tudo na tela durante o culto: Bíblia, Louvor, Anotações, Cantina e Aceitei Jesus',
    category: 'Culto',
    route: '/modo-culto',
    icon: 'flame',
    keywords: 'modo culto domingo celebracao aceitei jesus anotacoes biblia louvor',
  },
  {
    id: 'm-checkin',
    title: 'Check-in Seguro • Salinha Kids',
    subtitle: 'Cadastro dos filhos, código único K-XXX e QR Code para retirada segura',
    category: 'Salinha Kids',
    route: '/checkin-kids',
    icon: 'shield-checkmark-outline',
    keywords: 'checkin check-in kids salinha crianca filho filha seguranca qrcode',
  },
  {
    id: 'm-louvor',
    title: 'Letras do Louvor & Harpa Cristã',
    subtitle: 'Acompanhe os hinos e louvores com tom musical e ajuste de tamanho da letra',
    category: 'Louvor',
    route: '/louvor',
    icon: 'musical-notes-outline',
    keywords: 'louvor harpa musica hino cifra letra cantar adoracao',
  },
  {
    id: 'm-devocional',
    title: 'Devocional de 3 Min + Primeiros Passos',
    subtitle: 'Palavra diária, Comunidade na Palavra e trilha de 7 dias na fé',
    category: 'Palavra',
    route: '/devocional',
    icon: 'sparkles-outline',
    keywords: 'devocional palavra versiculo trilha 7 dias primeiros passos estudo',
  },
  {
    id: 'm-biblia',
    title: 'Bíblia Sagrada',
    subtitle: 'Leitura bíblica integrada dentro do aplicativo',
    category: 'Palavra',
    route: '/biblia',
    icon: 'book-outline',
    keywords: 'biblia sagrada livro capitulo versiculo leitura escritura',
  },
  {
    id: 'm-oracao',
    title: 'Refúgio Silencioso, Oração & Gabinete',
    subtitle: '5 botões anônimos em 1 toque, Mural Estou Orando, Testemunhos e Gabinete Pastoral',
    category: 'Igreja',
    route: '/oracao-igreja',
    icon: 'heart',
    keywords: 'oracao refugio silencioso ansiedade insonia depressao gabinete pastor testemunho clamor',
  },
  {
    id: 'm-rca',
    title: 'RCA — Reunião de Corações Ardentes',
    subtitle: 'Pequenos grupos nos lares de Campo Grande (Segundas às 19h30)',
    category: 'Igreja',
    route: '/rcas',
    icon: 'people',
    keywords: 'rca celula celulas lares segunda bairro grupo whatsapp',
  },
  {
    id: 'm-face',
    title: 'Face a Face com Deus (Sítio Peniel)',
    subtitle: 'Inscrição Encontrista, Trabalhador ou Apadrinhe uma Vida (cota R$ 55)',
    category: 'Eventos',
    route: '/face-a-face',
    icon: 'flame',
    keywords: 'face a face retiro encontro sitio peniel apadrinhar trabalhador inscricao',
  },
  {
    id: 'm-escalas',
    title: 'Escalas de Voluntários & Ministérios',
    subtitle: 'Confira sua escala (Louvor, Mídia, Recepção, Salinha, Diáconos) e confirme em 1 toque',
    category: 'Serviço',
    route: '/escalas',
    icon: 'clipboard-outline',
    keywords: 'escala escalas voluntario servir ministerio midia recepcao diaconos',
  },
  {
    id: 'm-profissionais',
    title: 'Guia de Profissionais da Casa',
    subtitle: 'Serviços e empreendedores da igreja com contato direto no WhatsApp',
    category: 'Igreja',
    route: '/profissionais',
    icon: 'briefcase-outline',
    keywords: 'profissionais servicos emprego trabalho otica barbearia irmaos guia',
  },
  {
    id: 'm-missoes',
    title: 'Missões & Ação Social (Piauí & Sopão)',
    subtitle: 'Obra no Sertão do Piauí, Sopão Solidário, Café Social e Banco de Remédios',
    category: 'Igreja',
    route: '/missoes',
    icon: 'globe-outline',
    keywords: 'missoes piaui sopao cafe social remedios acao social cestas',
  },
  {
    id: 'm-batismo',
    title: 'Trilha de Batismo nas Águas',
    subtitle: '4 lições preparatórias e inscrição para o próximo batismo no Salim',
    category: 'Igreja',
    route: '/batismo',
    icon: 'sparkles-outline',
    keywords: 'batismo batizar aguas trilha aulas salim centro comunhao',
  },
  {
    id: 'm-rifas',
    title: 'Rifas Solidárias',
    subtitle: 'Escolha seu número de 01 a 50 e apoie o Face a Face e projetos da casa',
    category: 'Igreja',
    route: '/rifas',
    icon: 'ticket-outline',
    keywords: 'rifa rifas numero sorteio solidaria',
  },
  {
    id: 'm-pix',
    title: 'PIX Oficial 1-Toque & Carteirinha Digital',
    subtitle: 'Dízimo, Oferta, Salinha Kids, Ação Social e Missões — chave 21 96431-4263 (Bradesco)',
    category: 'Membro',
    route: '/perfil',
    icon: 'qr-code-outline',
    keywords: 'pix dizimo oferta contribuir bradesco cnpj carteirinha membro aniversario',
  },
  {
    id: 'm-agenda',
    title: 'Agenda & Inscrições da Igreja',
    subtitle: 'Próximos cultos especiais, Santa Ceia, batismos e conferências',
    category: 'Eventos',
    route: '/agenda-igreja',
    icon: 'calendar',
    keywords: 'agenda eventos calendario horario culto santa ceia',
  },
  {
    id: 'm-sou-novo',
    title: 'Sou Novo na IBPMCR',
    subtitle: 'Boas-vindas, endereço Rua Punta Del Este 18 e contato com a recepção',
    category: 'Visitante',
    route: '/sou-novo',
    icon: 'hand-left',
    keywords: 'sou novo visitante primeira vez endereco onde fica mapa chegar',
  },
  {
    id: 'm-privacidade',
    title: 'Política de Privacidade & LGPD',
    subtitle: 'Segurança dos seus dados e termos oficiais do aplicativo',
    category: 'Conta',
    route: '/privacidade',
    icon: 'document-text-outline',
    keywords: 'privacidade lgpd termos excluir conta dados seguranca',
  },
];

const QUICK_TAGS = ['Lojinha', 'Bazar', 'Camisa', 'Cantina', 'Jogos', 'Kids', 'PIX', 'Louvor', 'Oração', 'RCA'];

function normalize(str: string) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export default function BuscarScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [dynamicItems, setDynamicItems] = useState<SearchEntry[]>([]);

  useEffect(() => {
    async function loadDynamic() {
      const [avisosRes, eventosRes, celulasRes, lojaRes] = await Promise.all([
        supabase.from('avisos').select('id, titulo, descricao').limit(15),
        supabase.from('eventos').select('id, titulo, data_hora').limit(15),
        supabase.from('celulas').select('id, nome, bairro, lider').limit(15),
        supabase.from('loja_itens').select('id, nome, categoria, preco').eq('ativo', true).limit(20),
      ]);

      const extra: SearchEntry[] = [];
      CHURCH_INFO.horariosFixos.forEach((h, i) => {
        extra.push({
          id: `hor-${i}`,
          title: `${h.dia} • ${h.horario} — ${h.titulo}`,
          subtitle: CHURCH_INFO.endereco,
          category: 'Horário Fixo',
          route: '/inicio',
          icon: 'time-outline',
          keywords: `horario culto ${h.dia} ${h.horario} ${h.titulo}`,
        });
      });

      (avisosRes.data || []).forEach((a: any) =>
        extra.push({
          id: `av-${a.id}`,
          title: a.titulo,
          subtitle: a.descricao || 'Aviso oficial da igreja',
          category: 'Aviso',
          route: '/inicio',
          icon: 'megaphone-outline',
          keywords: `aviso ${a.titulo} ${a.descricao || ''}`,
        })
      );
      (eventosRes.data || []).forEach((e: any) =>
        extra.push({
          id: `ev-${e.id}`,
          title: e.titulo,
          subtitle: e.data_hora || 'Evento na agenda',
          category: 'Agenda',
          route: '/agenda',
          icon: 'calendar-outline',
          keywords: `evento agenda ${e.titulo} ${e.data_hora || ''}`,
        })
      );
      (celulasRes.data || []).forEach((c: any) =>
        extra.push({
          id: `rca-${c.id}`,
          title: c.nome,
          subtitle: `${c.bairro} • Líder: ${c.lider}`,
          category: 'RCA',
          route: '/celulas',
          icon: 'people-outline',
          keywords: `rca celula ${c.nome} ${c.bairro} ${c.lider}`,
        })
      );
      (lojaRes.data || []).forEach((l: any) =>
        extra.push({
          id: `loja-${l.id}`,
          title: l.nome,
          subtitle: `R$ ${Number(l.preco || 0).toFixed(2).replace('.', ',')} • Retirada no templo`,
          category: l.categoria === 'bazar' ? 'Bazar' : l.categoria === 'ebd' ? 'EBD' : 'Lojinha',
          route: '/loja',
          icon: 'bag-handle-outline',
          keywords: `loja lojinha bazar camisa ebd ${l.nome} ${l.categoria}`,
        })
      );

      setDynamicItems(extra);
    }
    loadDynamic();
  }, []);

  const allEntries = useMemo(() => [...STATIC_INDEX, ...dynamicItems], [dynamicItems]);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return STATIC_INDEX;
    return allEntries.filter(
      (item) =>
        normalize(item.title).includes(q) ||
        normalize(item.subtitle).includes(q) ||
        normalize(item.category).includes(q) ||
        normalize(item.keywords).includes(q)
    );
  }, [query, allEntries]);

  return (
    <ScreenContainer>
      <View style={styles.searchBox}>
        <AppIcon name="search" size={19} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar cultos, jogos, lojinha, bazar, PIX, louvor, RCA..."
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
          autoFocus
          returnKeyType="search"
        />
        {query ? (
          <TouchableOpacity onPress={() => setQuery('')} accessibilityLabel="Limpar busca">
            <AppIcon name="close" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.tagsWrap}>
        {QUICK_TAGS.map((tag) => (
          <TouchableOpacity
            key={tag}
            onPress={() => setQuery(tag)}
            style={styles.tagChip}
            accessibilityRole="button"
          >
            <Text style={styles.tagText}>{tag}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.countText}>
        {query.trim()
          ? `${results.length} resultado(s) para "${query.trim()}"`
          : 'Acesso rápido a tudo no SuperApp IBPMCR'}
      </Text>

      <View style={{ gap: spacing.sm }}>
        {results.length === 0 ? (
          <Card style={{ alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.xl }}>
            <AppIcon name="search" size={28} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>Nada encontrado para "{query}"</Text>
            <Text style={styles.emptySub}>
              Tente palavras como Cantina, Bazar, Camisa, Jogos, Kids, PIX, Louvor ou Oração.
            </Text>
          </Card>
        ) : (
          results.map((item) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.85}
              onPress={() => router.push(item.route as any)}
              style={styles.resultRow}
              accessibilityRole="button"
            >
              <View style={styles.iconCircle}>
                <AppIcon name={item.icon} size={19} color={colors.heartRed} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <View style={styles.titleRow}>
                  <Text style={styles.resTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Badge label={item.category} tone="blue" />
                </View>
                <Text style={styles.resSub} numberOfLines={2}>
                  {item.subtitle}
                </Text>
              </View>
              <AppIcon name="arrow-forward" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.heartRed,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagChip: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  tagText: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
  countText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.heartRedSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  resTitle: { fontSize: 14, fontWeight: '700', color: colors.textPrimary, flex: 1 },
  resSub: { ...typography.caption, color: colors.textSecondary },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  emptySub: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
});
