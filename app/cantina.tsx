import { useEffect, useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Linking,
  Platform,
  StyleSheet,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';
import {
  CHURCH_INFO,
  CANTINA_DEFAULT_ITEMS,
  CantinaItemSeed,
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
  SkeletonCard,
  AppModal,
  useToast,
} from '../components/ui';
import { colors, spacing, radius, typography, fonts } from '../theme/tokens';

async function copyText(text: string): Promise<boolean> {
  try {
    await Clipboard.setStringAsync(text);
    return true;
  } catch {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
}

interface TicketPedido {
  senha: string;
  nome: string;
  resumo: string;
  total: number;
  forma: 'PIX' | 'Balcão';
  pixPayload: string;
}

export default function CantinaScreen() {
  const { perfil } = useAuth();
  const { showToast } = useToast();

  const [itens, setItens] = useState<CantinaItemSeed[]>(CANTINA_DEFAULT_ITEMS);
  const [aberta, setAberta] = useState(true);
  const [departamento, setDepartamento] = useState('Departamento Infantil');
  const [loading, setLoading] = useState(true);

  const [carrinho, setCarrinho] = useState<Record<string, number>>({});
  const [nome, setNome] = useState(perfil?.nome_completo || '');
  const [whatsapp, setWhatsapp] = useState(perfil?.telefone || '');
  const [forma, setForma] = useState<'PIX' | 'Balcão'>('PIX');
  const [enviando, setEnviando] = useState(false);
  const [ticket, setTicket] = useState<TicketPedido | null>(null);

  const carregar = useCallback(async () => {
    setLoading(true);
    const [resItens, resCfg] = await Promise.all([
      supabase.from('cantina_itens').select('*').eq('ativo', true).order('ordem', { ascending: true }),
      supabase.from('configuracoes_igreja').select('*').eq('id', 1).maybeSingle(),
    ]);

    if (!resItens.error && resItens.data && resItens.data.length > 0) {
      setItens(
        resItens.data.map((it: any) => ({
          id: String(it.id),
          nome: it.nome,
          descricao: it.descricao || '',
          preco: Number(it.preco || 8),
          categoria: it.categoria || 'Combo R$ 8',
          ativo: !!it.ativo,
          esgotado: !!it.esgotado,
        }))
      );
    } else {
      setItens(CANTINA_DEFAULT_ITEMS);
    }

    if (resCfg.data) {
      if (typeof resCfg.data.cantina_aberta === 'boolean') {
        setAberta(resCfg.data.cantina_aberta);
      }
      if (resCfg.data.cantina_departamento) {
        setDepartamento(resCfg.data.cantina_departamento);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useEffect(() => {
    if (perfil?.nome_completo && !nome) setNome(perfil.nome_completo);
    if (perfil?.telefone && !whatsapp) setWhatsapp(perfil.telefone);
  }, [perfil]);

  function alterarQtd(id: string, delta: number) {
    setCarrinho((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      const copy = { ...prev };
      if (next === 0) delete copy[id];
      else copy[id] = next;
      return copy;
    });
  }

  const selecionados = useMemo(() => {
    return itens
      .filter((it) => (carrinho[it.id] || 0) > 0)
      .map((it) => ({ item: it, qtd: carrinho[it.id] || 0 }));
  }, [itens, carrinho]);

  const total = useMemo(
    () => selecionados.reduce((acc, row) => acc + row.item.preco * row.qtd, 0),
    [selecionados]
  );

  async function finalizarReserva() {
    if (selecionados.length === 0) {
      showToast('Escolha pelo menos 1 item do cardápio antes de reservar.', 'error');
      return;
    }
    if (!nome.trim()) {
      showToast('Informe seu nome para chamarmos na retirada.', 'error');
      return;
    }

    setEnviando(true);
    const num = Math.floor(10 + Math.random() * 89);
    const senha = `#${num}`;
    const resumo = selecionados.map((r) => `${r.qtd}x ${r.item.nome}`).join(', ');

    await supabase.from('cantina_pedidos').insert({
      codigo_senha: senha,
      nome_cliente: nome.trim(),
      whatsapp: whatsapp.trim() || null,
      itens_resumo: resumo,
      total,
      forma_pagamento: forma,
      status: 'reservado',
    });

    const pixPayload = gerarPixCopiaECola(
      total,
      `CANTINA ${senha}`,
      CHURCH_INFO.pix.chaveEmv,
      `CANTINA${num}`
    );

    setEnviando(false);
    setTicket({
      senha,
      nome: nome.trim(),
      resumo,
      total,
      forma,
      pixPayload,
    });
    setCarrinho({});
    showToast(`Pedido ${senha} reservado! Retire no corredor após o culto.`, 'success');
  }

  async function copiarPixPedido() {
    if (!ticket) return;
    const ok = await copyText(ticket.pixPayload);
    if (ok) showToast(`PIX Copia-e-Cola (R$ ${ticket.total.toFixed(2)}) copiado!`, 'success');
    else showToast(`Chave PIX: ${CHURCH_INFO.pix.chaveExibicao}`, 'info');
  }

  return (
    <ScreenContainer>
      {/* HERO CANTINA */}
      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <Badge
            label={aberta ? 'CANTINA ABERTA HOJE' : 'CANTINA ENCERRADA'}
            tone={aberta ? 'gold' : 'red'}
          />
          <Badge label={`Renda: ${departamento}`} tone="blue" />
        </View>
        <Text style={styles.heroTitle}>Cantina da IBPMCR</Text>
        <Text style={styles.heroSub}>
          Reserve seu lanche antes de acabar e retire sem fila no corredor do quintal após a bênção final. Taxa zero via PIX!
        </Text>
      </View>

      {!aberta ? (
        <Card>
          <Text style={styles.cardTitle}>Cantina fechada no momento</Text>
          <Text style={styles.cardSub}>
            Nos dias de culto (Quarta Profética e Domingo de Celebração), a equipe abre o cardápio de hoje por aqui.
          </Text>
        </Card>
      ) : null}

      {/* CARDÁPIO ROTATIVO */}
      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>Cardápio de Hoje</Text>
        <TouchableOpacity onPress={carregar}>
          <Text style={styles.refreshLink}>Atualizar</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <>
          <SkeletonCard lines={2} />
          <SkeletonCard lines={2} />
        </>
      ) : (
        <View style={{ gap: spacing.sm }}>
          {itens.map((it) => {
            const qtd = carrinho[it.id] || 0;
            return (
              <Card key={it.id} style={qtd > 0 ? styles.itemSelected : undefined}>
                <View style={styles.itemRow}>
                  <View style={{ flex: 1, gap: 3 }}>
                    <View style={styles.rowInline}>
                      <Badge label={it.categoria} tone="gold" />
                      {it.esgotado ? <Badge label="Esgotado" tone="red" /> : null}
                    </View>
                    <Text style={styles.itemTitle}>{it.nome}</Text>
                    {it.descricao ? <Text style={styles.itemDesc}>{it.descricao}</Text> : null}
                    <Text style={styles.itemPrice}>
                      R$ {it.preco.toFixed(2).replace('.', ',')}
                    </Text>
                  </View>

                  {!it.esgotado && aberta ? (
                    <View style={styles.counterBox}>
                      <TouchableOpacity
                        onPress={() => alterarQtd(it.id, -1)}
                        style={styles.counterBtn}
                        accessibilityRole="button"
                      >
                        <Text style={styles.counterBtnText}>−</Text>
                      </TouchableOpacity>
                      <Text style={styles.counterQty}>{qtd}</Text>
                      <TouchableOpacity
                        onPress={() => alterarQtd(it.id, 1)}
                        style={[styles.counterBtn, styles.counterBtnAdd]}
                        accessibilityRole="button"
                      >
                        <Text style={[styles.counterBtnText, { color: colors.textInverse }]}>+</Text>
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>
              </Card>
            );
          })}
        </View>
      )}

      {/* RESUMO & FINALIZAR PRÉ-RESERVA */}
      {aberta ? (
        <Card style={styles.checkoutCard}>
          <Text style={styles.cardTitle}>Pré-Reserva com Retirada Expressa</Text>
          {selecionados.length === 0 ? (
            <Text style={styles.cardSub}>
              Toque no botão (+) nos itens acima para montar seu pedido.
            </Text>
          ) : (
            <View style={styles.summaryList}>
              {selecionados.map((r) => (
                <View key={r.item.id} style={styles.rowBetween}>
                  <Text style={styles.summaryText}>
                    {r.qtd}x {r.item.nome}
                  </Text>
                  <Text style={styles.summaryPrice}>
                    R$ {(r.qtd * r.item.preco).toFixed(2).replace('.', ',')}
                  </Text>
                </View>
              ))}
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total do Pedido</Text>
                <Text style={styles.totalValue}>
                  R$ {total.toFixed(2).replace('.', ',')}
                </Text>
              </View>
            </View>
          )}

          <TextInput
            style={styles.input}
            placeholder="Seu nome para retirada *"
            placeholderTextColor={colors.textMuted}
            value={nome}
            onChangeText={setNome}
          />
          <TextInput
            style={styles.input}
            placeholder="Seu WhatsApp (opcional)"
            placeholderTextColor={colors.textMuted}
            keyboardType="phone-pad"
            value={whatsapp}
            onChangeText={setWhatsapp}
          />

          <View style={styles.payRow}>
            {(['PIX', 'Balcão'] as const).map((opt) => {
              const active = forma === opt;
              return (
                <TouchableOpacity
                  key={opt}
                  onPress={() => setForma(opt)}
                  style={[styles.payChip, active && styles.payChipActive]}
                >
                  <Text style={[styles.payChipText, active && styles.payChipTextActive]}>
                    {opt === 'PIX' ? 'PIX (Valor Exato • Taxa R$ 0)' : 'Pagar no Balcão'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Button
            label={
              total > 0
                ? `Reservar Agora (R$ ${total.toFixed(2).replace('.', ',')})`
                : 'Reservar e Gerar Senha'
            }
            icon="restaurant-outline"
            variant="primary"
            loading={enviando}
            onPress={finalizarReserva}
          />
        </Card>
      ) : null}

      {/* MODAL DA SENHA DE RETIRADA + QR CODE PIX */}
      <AppModal
        visible={!!ticket}
        title="Senha de Retirada Gerada!"
        onClose={() => setTicket(null)}
      >
        {ticket ? (
          <View style={{ gap: spacing.md, alignItems: 'center' }}>
            <View style={styles.ticketBox}>
              <Text style={styles.ticketOverline}>APRESENTE NO CORREDOR APÓS O CULTO</Text>
              <Text style={styles.ticketCode}>{ticket.senha}</Text>
              <Text style={styles.ticketName}>{ticket.nome}</Text>
              <Text style={styles.ticketItems}>{ticket.resumo}</Text>
              <Text style={styles.ticketTotal}>
                Total: R$ {ticket.total.toFixed(2).replace('.', ',')} • {ticket.forma}
              </Text>
            </View>

            {ticket.forma === 'PIX' ? (
              <View style={styles.qrPanel}>
                <Image
                  source={{ uri: getPixQrCodeUrl(ticket.pixPayload) }}
                  style={styles.qrImg}
                />
                <Button
                  label="Copiar PIX Copia-e-Cola (Valor Exato)"
                  icon="copy-outline"
                  variant="primary"
                  onPress={copiarPixPedido}
                  style={{ width: '100%' }}
                />
              </View>
            ) : null}

            <Button
              label="Enviar Comprovante / Pedido no WhatsApp"
              icon="logo-whatsapp"
              variant="whatsapp"
              onPress={() =>
                Linking.openURL(
                  buildWhatsAppUrl(
                    CHURCH_INFO.whatsappSecretaria,
                    `🍽️ *Pedido Cantina IBPMCR ${ticket.senha}*\nNome: ${ticket.nome}\nItens: ${ticket.resumo}\nTotal: R$ ${ticket.total.toFixed(2).replace('.', ',')}\nForma: ${ticket.forma}`
                  )
                )
              }
              style={{ width: '100%' }}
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
  heroTop: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  heroTitle: {
    ...typography.display,
    fontFamily: fonts.serif,
    color: colors.textInverse,
  },
  heroSub: { ...typography.body, color: colors.textInverseSoft },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: { ...typography.h2, color: colors.textPrimary },
  refreshLink: { fontSize: 13, fontWeight: '700', color: colors.heartRed },
  itemSelected: { borderColor: colors.heartRed, borderWidth: 1.5 },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  rowInline: { flexDirection: 'row', gap: spacing.xs, flexWrap: 'wrap' },
  itemTitle: { ...typography.h3, color: colors.textPrimary },
  itemDesc: { ...typography.caption, color: colors.textSecondary },
  itemPrice: { fontSize: 16, fontWeight: '800', color: colors.heartRed, marginTop: 2 },
  counterBox: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  counterBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnAdd: { backgroundColor: colors.heartRed, borderColor: colors.heartRed },
  counterBtnText: { fontSize: 18, fontWeight: '800', color: colors.textPrimary },
  counterQty: { fontSize: 16, fontWeight: '800', minWidth: 20, textAlign: 'center', color: colors.textPrimary },
  checkoutCard: { backgroundColor: '#FFFDF9', borderColor: colors.borderStrong },
  cardTitle: { ...typography.h3, color: colors.textPrimary },
  cardSub: { ...typography.caption, color: colors.textSecondary },
  summaryList: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 6,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  summaryText: { fontSize: 13, color: colors.textPrimary, flex: 1 },
  summaryPrice: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.borderStrong,
    paddingTop: 8,
    marginTop: 4,
  },
  totalLabel: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  totalValue: { fontSize: 18, fontWeight: '800', color: colors.heartRed },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 14,
    color: colors.textPrimary,
  },
  payRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  payChip: {
    flex: 1,
    minWidth: 130,
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
  },
  payChipActive: { backgroundColor: colors.navyDark, borderColor: colors.navyDark },
  payChipText: { fontSize: 12, fontWeight: '700', color: colors.textSecondary },
  payChipTextActive: { color: colors.textInverse },
  ticketBox: {
    width: '100%',
    backgroundColor: colors.navyDark,
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    gap: 4,
  },
  ticketOverline: { fontSize: 10, fontWeight: '800', letterSpacing: 1, color: colors.flameGold },
  ticketCode: { fontFamily: fonts.serif, fontSize: 44, fontWeight: '800', color: colors.textInverse },
  ticketName: { fontSize: 16, fontWeight: '700', color: colors.textInverse },
  ticketItems: { fontSize: 13, color: colors.textInverseSoft, textAlign: 'center' },
  ticketTotal: { fontSize: 14, fontWeight: '800', color: colors.flameGold, marginTop: 4 },
  qrPanel: { width: '100%', alignItems: 'center', gap: spacing.sm },
  qrImg: { width: 164, height: 164, borderRadius: radius.md },
});
