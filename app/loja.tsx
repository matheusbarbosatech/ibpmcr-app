import { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Linking,
  StyleSheet,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';
import {
  CHURCH_INFO,
  gerarPixCopiaECola,
  getPixQrCodeUrl,
  buildWhatsAppUrl,
} from '../lib/churchConfig';
import {
  AppIcon,
  ScreenContainer,
  Card,
  Badge,
  Button,
  AppModal,
  useToast,
} from '../components/ui';
import { colors, spacing, radius, typography, fonts } from '../theme/tokens';

type LojaCategoria = 'todos' | 'camisa' | 'ebd' | 'bazar';

export interface LojaItem {
  id: string;
  nome: string;
  descricao?: string | null;
  categoria: 'camisa' | 'ebd' | 'bazar';
  preco: number;
  destino_renda: string;
  tamanhos?: string | null;
  peca_unica?: boolean;
  foto_url?: string | null;
  esgotado: boolean;
}

const DEFAULT_LOJA_ITENS: LojaItem[] = [
  {
    id: 'l-camisa-oficial',
    nome: 'Camisa Oficial "Coração Ardente" (IBPMCR)',
    descricao: 'Malha 100% algodão penteado — cultos especiais, evangelismo e retiro. Retirada no templo.',
    categoria: 'camisa',
    preco: 55,
    destino_renda: 'Festividade 18 Anos (2027)',
    tamanhos: 'P,M,G,GG,XG,Baby Look,Infantil',
    peca_unica: false,
    esgotado: false,
  },
  {
    id: 'l-camisa-face',
    nome: 'Camisa Face a Face com Deus',
    descricao: 'Edição oficial do Encontro no Sítio Peniel (Encontristas e Trabalhadores).',
    categoria: 'camisa',
    preco: 50,
    destino_renda: 'Apadrinhamento Face a Face',
    tamanhos: 'P,M,G,GG,Baby Look',
    peca_unica: false,
    esgotado: false,
  },
  {
    id: 'l-ebd-adultos',
    nome: 'Revista EBD — Trimestre Atual (Adultos)',
    descricao: 'Material didático oficial da Escola Bíblica Dominical (Domingos às 09h).',
    categoria: 'ebd',
    preco: 18,
    destino_renda: 'Escola Bíblica Dominical',
    peca_unica: false,
    esgotado: false,
  },
  {
    id: 'l-ebd-kids',
    nome: 'Revista EBD — Jovens / Salinha Kids',
    descricao: 'Caderno de estudo bíblico e atividades para jovens e crianças da salinha.',
    categoria: 'ebd',
    preco: 15,
    destino_renda: 'Salinha Kids & EBD',
    peca_unica: false,
    esgotado: false,
  },
  {
    id: 'l-apostila-batismo',
    nome: 'Apostila Trilha "Quero me Batizar"',
    descricao: 'Material impresso das 4 aulas preparatórias para o batismo no Centro de Comunhão.',
    categoria: 'ebd',
    preco: 10,
    destino_renda: 'Discipulado & Batismo',
    peca_unica: false,
    esgotado: false,
  },
  {
    id: 'l-bazar-1',
    nome: 'Bazar Solidário — Jaqueta Jeans M (Seminova)',
    descricao: 'Peça doada em ótimo estado! 100% da renda revertida para Missões no Sertão do Piauí.',
    categoria: 'bazar',
    preco: 35,
    destino_renda: 'Missões Sertão do Piauí',
    tamanhos: 'M',
    peca_unica: true,
    esgotado: false,
  },
  {
    id: 'l-bazar-2',
    nome: 'Bazar Solidário — Vestido Floral G (Seminovo)',
    descricao: 'Peça única higienizada do Bazar Beneficente da igreja. Retire no próximo culto!',
    categoria: 'bazar',
    preco: 30,
    destino_renda: 'Ação Social & Sopão',
    tamanhos: 'G',
    peca_unica: true,
    esgotado: false,
  },
  {
    id: 'l-bazar-3',
    nome: 'Bazar Solidário — Kit 2 Livros Cristãos',
    descricao: 'Livros edificantes doados pela congregação para abençoar a Salinha Kids.',
    categoria: 'bazar',
    preco: 25,
    destino_renda: 'Salinha Kids',
    peca_unica: true,
    esgotado: false,
  },
];

const CAT_LABELS: Record<LojaCategoria, string> = {
  todos: 'Tudo',
  camisa: '👕 Camisas',
  ebd: '📚 EBD & Livros',
  bazar: '💛 Bazar Solidário',
};

export default function LojaScreen() {
  const { perfil } = useAuth();
  const { showToast } = useToast();

  const [itens, setItens] = useState<LojaItem[]>(DEFAULT_LOJA_ITENS);
  const [cat, setCat] = useState<LojaCategoria>('todos');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [cart, setCart] = useState<Record<string, { item: LojaItem; tamanho?: string; qty: number }>>({});

  const [nome, setNome] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [enviando, setEnviando] = useState(false);

  const [recibo, setRecibo] = useState<{
    codigo: string;
    total: number;
    resumo: string;
    pixBrCode: string;
  } | null>(null);

  useEffect(() => {
    if (perfil?.nome_completo && !nome) setNome(perfil.nome_completo);
    if (perfil?.telefone && !whatsapp) setWhatsapp(perfil.telefone);
  }, [perfil]);

  useEffect(() => {
    async function carregar() {
      const { data } = await supabase
        .from('loja_itens')
        .select('*')
        .eq('ativo', true)
        .order('ordem', { ascending: true });
      if (data && data.length > 0) {
        setItens(
          data.map((r: any) => ({
            id: r.id,
            nome: r.nome,
            descricao: r.descricao,
            categoria: r.categoria || 'camisa',
            preco: Number(r.preco || 0),
            destino_renda: r.destino_renda || 'Obra & Missões IBPMCR',
            tamanhos: r.tamanhos,
            peca_unica: !!r.peca_unica,
            foto_url: r.foto_url,
            esgotado: !!r.esgotado,
          }))
        );
      }
    }
    carregar();
  }, []);

  const itensFiltrados = useMemo(() => {
    if (cat === 'todos') return itens;
    return itens.filter((i) => i.categoria === cat);
  }, [itens, cat]);

  const cartList = useMemo(() => Object.values(cart).filter((c) => c.qty > 0), [cart]);
  const total = useMemo(
    () => cartList.reduce((acc, c) => acc + c.item.preco * c.qty, 0),
    [cartList]
  );

  function addItem(item: LojaItem) {
    if (item.esgotado) return;
    const sizeOpts = item.tamanhos
      ? item.tamanhos.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    const chosenSize = sizeOpts.length > 0 ? selectedSizes[item.id] || sizeOpts[0] : undefined;
    const key = chosenSize ? `${item.id}::${chosenSize}` : item.id;

    setCart((prev) => {
      const cur = prev[key];
      const maxQty = item.peca_unica ? 1 : 20;
      const nextQty = Math.min(maxQty, (cur?.qty || 0) + 1);
      return { ...prev, [key]: { item, tamanho: chosenSize, qty: nextQty } };
    });
    showToast(
      chosenSize ? `${item.nome} (${chosenSize}) adicionado!` : `${item.nome} adicionado!`,
      'success'
    );
  }

  function changeCartQty(key: string, delta: number) {
    setCart((prev) => {
      const cur = prev[key];
      if (!cur) return prev;
      const next = cur.qty + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      }
      const maxQty = cur.item.peca_unica ? 1 : 20;
      return { ...prev, [key]: { ...cur, qty: Math.min(maxQty, next) } };
    });
  }

  async function finalizarReserva() {
    if (cartList.length === 0) {
      showToast('Adicione pelo menos 1 item antes de reservar.', 'info');
      return;
    }
    if (!nome.trim()) {
      showToast('Informe seu nome para separar sua encomenda na secretaria.', 'error');
      return;
    }

    setEnviando(true);
    const codigo = `#L-${Math.floor(10 + Math.random() * 89)}`;
    const resumo = cartList
      .map((c) => `${c.qty}x ${c.item.nome}${c.tamanho ? ` [${c.tamanho}]` : ''}`)
      .join(', ');
    const pixBrCode = gerarPixCopiaECola(total, `LOJA${codigo.replace(/\D/g, '')}`);

    try {
      await supabase.from('loja_pedidos').insert({
        codigo_pedido: codigo,
        nome_cliente: nome.trim(),
        whatsapp: whatsapp.trim() || null,
        itens_resumo: resumo,
        total,
        status: 'reservado',
      });
    } catch {
      // Fallback gracioso caso o SQL v3.1 ainda não tenha sido executado
    }

    setRecibo({ codigo, total, resumo, pixBrCode });
    setCart({});
    setEnviando(false);
    showToast(`Reserva ${codigo} gerada! Retire no templo após o culto.`, 'success');
  }

  async function copiarPix(code: string) {
    await Clipboard.setStringAsync(code);
    showToast('PIX Copia-e-Cola exato copiado (taxa zero Bradesco)!', 'success');
  }

  function enviarWhatsappRecibo() {
    if (!recibo) return;
    const msg = `🛍️ *Encomenda Lojinha / Bazar IBPMCR — ${recibo.codigo}*\n\n👤 Nome: ${nome.trim()}\n📦 Itens: ${recibo.resumo}\n💰 Total (PIX): R$ ${recibo.total.toFixed(2).replace('.', ',')}\n\nRetirada presencial no templo. Segue comprovante / confirmação!`;
    Linking.openURL(buildWhatsAppUrl(CHURCH_INFO.whatsappSecretaria, msg));
  }

  return (
    <ScreenContainer>
      {/* HERO LOJINHA & BAZAR */}
      <View style={styles.hero}>
        <Badge label="RETIRADA NO TEMPLO • 0% TAXA" tone="gold" />
        <Text style={styles.heroTitle}>Lojinha, EBD &amp; Bazar Solidário</Text>
        <Text style={styles.heroSub}>
          Encomende camisas da igreja, revistas da EBD e garanta peças únicas do nosso Bazar Beneficente. 100% do valor vai direto para a obra (Missões Piauí, Salinha Kids e Ação Social).
        </Text>
      </View>

      {/* FILTRO DE CATEGORIAS */}
      <View style={styles.tabsRow}>
        {(['todos', 'camisa', 'ebd', 'bazar'] as LojaCategoria[]).map((c) => {
          const active = cat === c;
          return (
            <TouchableOpacity
              key={c}
              onPress={() => setCat(c)}
              style={[styles.catChip, active && styles.catChipActive]}
              accessibilityRole="button"
            >
              <Text style={[styles.catChipText, active && styles.catChipTextActive]}>
                {CAT_LABELS[c]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* LISTA DE PRODUTOS */}
      <View style={styles.listGap}>
        {itensFiltrados.map((item) => {
          const sizeOpts = item.tamanhos
            ? item.tamanhos.split(',').map((s) => s.trim()).filter(Boolean)
            : [];
          const activeSize = sizeOpts.length > 0 ? selectedSizes[item.id] || sizeOpts[0] : null;

          return (
            <Card key={item.id} style={[styles.prodCard, item.esgotado && { opacity: 0.62 }]}>
              {item.foto_url ? (
                <Image source={{ uri: item.foto_url }} style={styles.prodImg} resizeMode="cover" />
              ) : null}

              <View style={styles.prodHeader}>
                <View style={styles.badgesRow}>
                  <Badge
                    label={
                      item.categoria === 'camisa'
                        ? 'Camisa Oficial'
                        : item.categoria === 'ebd'
                          ? 'Material EBD'
                          : 'Bazar Solidário'
                    }
                    tone={item.categoria === 'bazar' ? 'gold' : item.categoria === 'ebd' ? 'blue' : 'red'}
                  />
                  {item.peca_unica ? <Badge label="Peça Única" tone="green" /> : null}
                  {item.esgotado ? <Badge label="Vendido / Esgotado" tone="red" /> : null}
                </View>
                <Text style={styles.price}>R$ {item.preco.toFixed(2).replace('.', ',')}</Text>
              </View>

              <Text style={styles.prodTitle}>{item.nome}</Text>
              {item.descricao ? <Text style={styles.prodDesc}>{item.descricao}</Text> : null}

              <View style={styles.rendaRow}>
                <AppIcon name="heart" size={13} color={colors.heartRed} />
                <Text style={styles.rendaText}>Renda destinada: {item.destino_renda}</Text>
              </View>

              {sizeOpts.length > 0 && !item.esgotado ? (
                <View style={styles.sizeSection}>
                  <Text style={styles.sizeLabel}>Escolha o tamanho:</Text>
                  <View style={styles.sizesWrap}>
                    {sizeOpts.map((sz) => {
                      const sel = activeSize === sz;
                      return (
                        <TouchableOpacity
                          key={sz}
                          onPress={() => setSelectedSizes((p) => ({ ...p, [item.id]: sz }))}
                          style={[styles.sizeChip, sel && styles.sizeChipActive]}
                        >
                          <Text style={[styles.sizeChipText, sel && styles.sizeChipTextActive]}>{sz}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              ) : null}

              <Button
                label={
                  item.esgotado
                    ? 'Peça Esgotada / Vendida'
                    : activeSize
                      ? `Adicionar (${activeSize}) ao Pedido`
                      : 'Adicionar ao Pedido'
                }
                icon={item.esgotado ? 'close' : 'bag-handle-outline'}
                variant={item.esgotado ? 'outline' : 'primary'}
                disabled={item.esgotado}
                onPress={() => addItem(item)}
              />
            </Card>
          );
        })}
      </View>

      {/* RESUMO DO CARRINHO / ENCOMENDA */}
      {cartList.length > 0 ? (
        <Card style={styles.cartCard}>
          <View style={styles.cartHead}>
            <Text style={styles.cartTitle}>Sua Encomenda ({cartList.length})</Text>
            <Text style={styles.cartTotal}>R$ {total.toFixed(2).replace('.', ',')}</Text>
          </View>

          <View style={{ gap: spacing.xs }}>
            {Object.entries(cart).map(([key, c]) => (
              <View key={key} style={styles.cartRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cartItemName}>
                    {c.item.nome} {c.tamanho ? `(${c.tamanho})` : ''}
                  </Text>
                  <Text style={styles.cartItemSub}>
                    R$ {(c.item.preco * c.qty).toFixed(2).replace('.', ',')}
                  </Text>
                </View>
                <View style={styles.qtyWrap}>
                  <TouchableOpacity style={styles.qtyBtn} onPress={() => changeCartQty(key, -1)}>
                    <Text style={styles.qtyBtnText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.qtyNum}>{c.qty}</Text>
                  <TouchableOpacity style={[styles.qtyBtn, styles.qtyBtnPlus]} onPress={() => changeCartQty(key, 1)}>
                    <Text style={[styles.qtyBtnText, { color: '#FFF' }]}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>

          <TextInput
            style={styles.input}
            placeholder="Seu nome completo (para retirada na secretaria) *"
            placeholderTextColor={colors.textMuted}
            value={nome}
            onChangeText={setNome}
          />
          <TextInput
            style={styles.input}
            placeholder="Seu WhatsApp (opcional — avisamos quando separar)"
            placeholderTextColor={colors.textMuted}
            keyboardType="phone-pad"
            value={whatsapp}
            onChangeText={setWhatsapp}
          />

          <Button
            label={enviando ? 'Gerando reserva...' : `Reservar & Gerar PIX (R$ ${total.toFixed(2).replace('.', ',')})`}
            icon="qr-code-outline"
            variant="primary"
            disabled={enviando}
            onPress={finalizarReserva}
          />
        </Card>
      ) : null}

      {/* MODAL DO RECIBO + PIX EXATO */}
      <AppModal
        visible={!!recibo}
        onClose={() => setRecibo(null)}
        title="Encomenda Reservada!"
      >
        {recibo ? (
          <View style={{ gap: spacing.md, alignItems: 'center' }}>
            <View style={styles.ticketDark}>
              <Text style={styles.ticketOverline}>APRESENTE NA SECRETARIA / BALCÃO</Text>
              <Text style={styles.ticketCode}>{recibo.codigo}</Text>
              <Text style={styles.ticketName}>{nome}</Text>
              <Text style={styles.ticketItems}>{recibo.resumo}</Text>
              <Text style={styles.ticketTotal}>
                Total exato: R$ {recibo.total.toFixed(2).replace('.', ',')} • PIX Bradesco
              </Text>
            </View>

            <Image
              source={{ uri: getPixQrCodeUrl(recibo.pixBrCode) }}
              style={styles.qrImg}
              accessibilityLabel="QR Code PIX Lojinha IBPMCR"
            />

            <Button
              label="Copiar PIX Copia-e-Cola (Valor Exato)"
              icon="copy-outline"
              variant="primary"
              style={{ width: '100%' }}
              onPress={() => copiarPix(recibo.pixBrCode)}
            />
            <Button
              label="Enviar Comprovante / Pedido no WhatsApp"
              icon="logo-whatsapp"
              variant="whatsapp"
              style={{ width: '100%' }}
              onPress={enviarWhatsappRecibo}
            />
          </View>
        ) : null}
      </AppModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.navyDark,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  heroTitle: {
    fontFamily: fonts.serif,
    fontSize: 30,
    fontWeight: '700',
    color: colors.textInverse,
    lineHeight: 34,
  },
  heroSub: {
    ...typography.body,
    color: '#D7D0C7',
    fontSize: 14,
  },
  tabsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  catChipActive: {
    backgroundColor: colors.navyDark,
    borderColor: colors.navyDark,
  },
  catChipText: { fontSize: 12, fontWeight: '700', color: colors.textSecondary },
  catChipTextActive: { color: colors.textInverse },
  listGap: { gap: spacing.md },
  prodCard: { gap: spacing.sm },
  prodImg: { width: '100%', height: 180, borderRadius: radius.md, backgroundColor: colors.surfaceAlt },
  prodHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  badgesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, flex: 1 },
  price: { fontSize: 20, fontWeight: '800', color: colors.heartRed },
  prodTitle: { fontSize: 17, fontWeight: '700', color: colors.textPrimary },
  prodDesc: { ...typography.caption, color: colors.textSecondary, lineHeight: 19 },
  rendaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rendaText: { fontSize: 12, fontWeight: '600', color: colors.flameText },
  sizeSection: { gap: 6, marginTop: 2 },
  sizeLabel: { fontSize: 12, fontWeight: '700', color: colors.textPrimary },
  sizesWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  sizeChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },
  sizeChipActive: { backgroundColor: colors.heartRed, borderColor: colors.heartRed },
  sizeChipText: { fontSize: 12, fontWeight: '700', color: colors.textPrimary },
  sizeChipTextActive: { color: '#FFFFFF' },
  cartCard: {
    gap: spacing.md,
    borderColor: colors.heartRed,
    borderWidth: 1.5,
  },
  cartHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cartTitle: { fontSize: 17, fontWeight: '800', color: colors.textPrimary },
  cartTotal: { fontSize: 22, fontWeight: '800', color: colors.heartRed },
  cartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  cartItemName: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  cartItemSub: { fontSize: 12, color: colors.textMuted },
  qtyWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnPlus: { backgroundColor: colors.heartRed, borderColor: colors.heartRed },
  qtyBtnText: { fontSize: 16, fontWeight: '800', color: colors.textPrimary },
  qtyNum: { fontSize: 14, fontWeight: '700', minWidth: 16, textAlign: 'center', color: colors.textPrimary },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.textPrimary,
  },
  ticketDark: {
    width: '100%',
    backgroundColor: colors.navyDark,
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    gap: 4,
  },
  ticketOverline: { fontSize: 10, fontWeight: '700', letterSpacing: 1.2, color: colors.flameGold },
  ticketCode: { fontFamily: fonts.serif, fontSize: 42, fontWeight: '700', color: '#FFFFFF' },
  ticketName: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  ticketItems: { fontSize: 12, color: '#D7D0C7', textAlign: 'center' },
  ticketTotal: { fontSize: 14, fontWeight: '700', color: colors.flameGold, marginTop: 4 },
  qrImg: { width: 196, height: 196, borderRadius: radius.md },
});
