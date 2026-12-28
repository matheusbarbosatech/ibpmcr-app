import { useEffect, useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, Linking, Platform, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';
import { buildWhatsAppUrl } from '../lib/churchConfig';
import {
  AppIcon,
  ScreenContainer,
  Card,
  Badge,
  Button,
  EmptyState,
  useToast,
} from '../components/ui';
import { colors, spacing, radius, typography, layout } from '../theme/tokens';

type AdminTab = 'avisos' | 'cantina' | 'loja' | 'devocional' | 'oracao' | 'pessoas' | 'celulas' | 'escalas';

export default function AdminScreen() {
  const router = useRouter();
  const { user, perfil, isAdmin, isLeaderOrAdmin, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AdminTab>('avisos');

  const [avisos, setAvisos] = useState<any[]>([]);
  const [eventos, setEventos] = useState<any[]>([]);
  const [oracoes, setOracoes] = useState<any[]>([]);
  const [gabinetes, setGabinetes] = useState<any[]>([]);
  const [visitantes, setVisitantes] = useState<any[]>([]);
  const [inscEventos, setInscEventos] = useState<any[]>([]);
  const [aniversariantes, setAniversariantes] = useState<any[]>([]);
  const [celulas, setCelulas] = useState<any[]>([]);
  const [escalas, setEscalas] = useState<any[]>([]);
  const [cantinaItens, setCantinaItens] = useState<any[]>([]);
  const [cantinaPedidos, setCantinaPedidos] = useState<any[]>([]);
  const [lojaItens, setLojaItens] = useState<any[]>([]);
  const [lojaPedidos, setLojaPedidos] = useState<any[]>([]);

  // Configurações editáveis (Culto Ao Vivo, Devocional, Cantina & Alerta Urgente)
  const [cfgAoVivo, setCfgAoVivo] = useState(false);
  const [cfgCantinaAberta, setCfgCantinaAberta] = useState(true);
  const [cfgCantinaDepto, setCfgCantinaDepto] = useState('Departamento Infantil');
  const [cfgAlertaUrgente, setCfgAlertaUrgente] = useState('');
  const [cfgTituloCulto, setCfgTituloCulto] = useState('Domingo de Celebração');
  const [cfgLinkYoutube, setCfgLinkYoutube] = useState('https://www.youtube.com/@ibpmcr');
  const [cfgVersiculoTexto, setCfgVersiculoTexto] = useState('');
  const [cfgVersiculoRef, setCfgVersiculoRef] = useState('');
  const [cfgReflexao, setCfgReflexao] = useState('');

  // Formulários rápidos
  const [avisoTitulo, setAvisoTitulo] = useState('');
  const [avisoDesc, setAvisoDesc] = useState('');
  const [avisoDestaque, setAvisoDestaque] = useState(false);

  const [evTitulo, setEvTitulo] = useState('');
  const [evData, setEvData] = useState('');
  const [evDesc, setEvDesc] = useState('');

  const [novoItemNome, setNovoItemNome] = useState('');
  const [novoItemPreco, setNovoItemPreco] = useState('8.00');

  const [lojaNome, setLojaNome] = useState('');
  const [lojaCat, setLojaCat] = useState<'camisa' | 'ebd' | 'bazar'>('camisa');
  const [lojaPreco, setLojaPreco] = useState('55.00');
  const [lojaTamanhos, setLojaTamanhos] = useState('P,M,G,GG,Baby Look');
  const [lojaDestino, setLojaDestino] = useState('Missões Sertão do Piauí');
  const [lojaFoto, setLojaFoto] = useState('');
  const [lojaUnica, setLojaUnica] = useState(false);

  const [celNome, setCelNome] = useState('');
  const [celDia, setCelDia] = useState('Segunda • 19:30');
  const [celBairro, setCelBairro] = useState('Carvalho Ramos');
  const [celLider, setCelLider] = useState('');
  const [celZap, setCelZap] = useState('');

  const [escCulto, setEscCulto] = useState('Domingo de Celebração');
  const [escData, setEscData] = useState('Domingo • 18:00');
  const [escMin, setEscMin] = useState('Louvor');
  const [escVol, setEscVol] = useState('');

  const carregarTudo = useCallback(async () => {
    if (!isLeaderOrAdmin) return;
    const [a, e, o, gab, v, ie, perfisRes, c, esc, cfg, cItens, cPeds, lItens, lPeds] = await Promise.all([
      supabase.from('avisos').select('*').order('criado_em', { ascending: false }),
      supabase.from('eventos').select('*').order('criado_em', { ascending: false }),
      isAdmin
        ? supabase.from('pedidos_oracao').select('*').order('criado_em', { ascending: false })
        : Promise.resolve({ data: [] }),
      isAdmin
        ? supabase.from('gabinete_pedidos').select('*').order('criado_em', { ascending: false })
        : Promise.resolve({ data: [] }),
      isAdmin
        ? supabase.from('visitantes').select('*').order('criado_em', { ascending: false })
        : Promise.resolve({ data: [] }),
      isAdmin
        ? supabase.from('inscricoes_eventos').select('*').order('criado_em', { ascending: false })
        : Promise.resolve({ data: [] }),
      isAdmin
        ? supabase.from('perfis').select('id, nome_completo, telefone, data_nascimento, data_casamento')
        : Promise.resolve({ data: [] }),
      supabase.from('celulas').select('*').order('criado_em', { ascending: false }),
      supabase.from('escalas').select('*').order('criado_em', { ascending: false }),
      supabase.from('configuracoes_igreja').select('*').eq('id', 1).maybeSingle(),
      supabase.from('cantina_itens').select('*').order('ordem', { ascending: true }),
      supabase.from('cantina_pedidos').select('*').order('criado_em', { ascending: false }).limit(40),
      supabase.from('loja_itens').select('*').order('ordem', { ascending: true }),
      supabase.from('loja_pedidos').select('*').order('criado_em', { ascending: false }).limit(40),
    ]);

    if (a.data) setAvisos(a.data);
    if (e.data) setEventos(e.data);
    if (o.data) setOracoes(o.data);
    if (gab.data) setGabinetes(gab.data);
    if (v.data) setVisitantes(v.data);
    if (ie.data) setInscEventos(ie.data);
    if (perfisRes.data) {
      setAniversariantes(
        perfisRes.data.filter((p: any) => p.data_nascimento || p.data_casamento)
      );
    }
    if (c.data) setCelulas(c.data);
    if (esc.data) setEscalas(esc.data);
    if (cItens.data) setCantinaItens(cItens.data);
    if (cPeds.data) setCantinaPedidos(cPeds.data);
    if (lItens.data) setLojaItens(lItens.data);
    if (lPeds.data) setLojaPedidos(lPeds.data);
    if (cfg.data) {
      setCfgAoVivo(!!cfg.data.culto_ao_vivo);
      setCfgCantinaAberta(cfg.data.cantina_aberta !== false);
      setCfgCantinaDepto(cfg.data.cantina_departamento || 'Departamento Infantil');
      setCfgAlertaUrgente(cfg.data.alerta_urgente || '');
      setCfgTituloCulto(cfg.data.titulo_culto_destaque || 'Domingo de Celebração');
      setCfgLinkYoutube(cfg.data.link_youtube_ao_vivo || 'https://www.youtube.com/@ibpmcr');
      setCfgVersiculoTexto(cfg.data.versiculo_dia_texto || '');
      setCfgVersiculoRef(cfg.data.versiculo_dia_ref || '');
      setCfgReflexao(cfg.data.devocional_reflexao || '');
    }
  }, [isAdmin, isLeaderOrAdmin]);

  useEffect(() => {
    carregarTudo();
  }, [carregarTudo]);

  if (authLoading) {
    return (
      <ScreenContainer maxWidth={layout.maxWidthAdmin}>
        <Card>
          <Text style={styles.sub}>Verificando permissões administrativas...</Text>
        </Card>
      </ScreenContainer>
    );
  }

  if (!user) {
    return (
      <ScreenContainer maxWidth={520}>
        <EmptyState
          icon="lock-closed-outline"
          title="Acesso Restrito — Pastor & Secretaria"
          description="Faça login com sua conta de administrador da IBPM Carvalho Ramos para gerenciar avisos, cantina, eventos e pedidos de oração sigilosos."
          actionLabel="Fazer Login"
          onAction={() => router.replace('/login')}
        />
      </ScreenContainer>
    );
  }

  if (!isLeaderOrAdmin) {
    return (
      <ScreenContainer maxWidth={560}>
        <EmptyState
          icon="shield-checkmark-outline"
          title="Acesso exclusivo para Pastores e Líderes"
          description={`Você entrou como ${perfil?.nome_completo || user.email} (${perfil?.role || 'membro'}). Apenas contas com perfil de Pastor/Admin ou Líder podem editar conteúdos da igreja.`}
          actionLabel="Voltar para o App"
          onAction={() => router.replace('/inicio')}
        />
      </ScreenContainer>
    );
  }

  async function copiarListaInscritos() {
    if (inscEventos.length === 0) {
      showToast('Nenhuma inscrição registrada para copiar.', 'info');
      return;
    }
    const txt =
      `📋 *Lista de Inscritos — IBPM Carvalho Ramos (${inscEventos.length})*\n\n` +
      inscEventos.map((ie, idx) => `${idx + 1}. ${ie.nome_membro} — ${ie.telefone || 'sem tel'}`).join('\n');
    try {
      await Clipboard.setStringAsync(txt);
    } catch {
      if (Platform.OS === 'web' && navigator?.clipboard) {
        await navigator.clipboard.writeText(txt).catch(() => {});
      }
    }
    showToast('Lista formatada copiada! Cole no WhatsApp da Federação/Sede.', 'success');
  }

  async function criarAviso() {
    if (!avisoTitulo.trim() || !avisoDesc.trim()) {
      showToast('Preencha título e descrição do aviso.', 'error');
      return;
    }
    const { error } = await supabase.from('avisos').insert({
      titulo: avisoTitulo.trim(),
      descricao: avisoDesc.trim(),
      destaque: avisoDestaque,
    });
    if (error) showToast(error.message, 'error');
    else {
      setAvisoTitulo('');
      setAvisoDesc('');
      setAvisoDestaque(false);
      showToast('Aviso publicado no app!', 'success');
      carregarTudo();
    }
  }

  async function excluirItem(tabela: string, id: string) {
    const { error } = await supabase.from(tabela).delete().eq('id', id);
    if (error) showToast(error.message, 'error');
    else {
      showToast('Item removido.', 'info');
      carregarTudo();
    }
  }

  async function criarEvento() {
    if (!evTitulo.trim() || !evData.trim()) {
      showToast('Preencha título e data/hora do evento.', 'error');
      return;
    }
    const { error } = await supabase.from('eventos').insert({
      titulo: evTitulo.trim(),
      data_hora: evData.trim(),
      descricao: evDesc.trim() || null,
    });
    if (error) showToast(error.message, 'error');
    else {
      setEvTitulo('');
      setEvData('');
      setEvDesc('');
      showToast('Evento adicionado à agenda!', 'success');
      carregarTudo();
    }
  }

  async function salvarStatusCantina() {
    const { error } = await supabase.from('configuracoes_igreja').upsert({
      id: 1,
      cantina_aberta: cfgCantinaAberta,
      cantina_departamento: cfgCantinaDepto.trim() || 'Departamento Infantil',
      atualizado_em: new Date().toISOString(),
    });
    if (error) showToast(error.message, 'error');
    else showToast('Status da Cantina atualizado no app!', 'success');
  }

  async function adicionarItemCantina() {
    if (!novoItemNome.trim()) return;
    const preco = parseFloat(novoItemPreco.replace(',', '.')) || 8;
    const { error } = await supabase.from('cantina_itens').insert({
      nome: novoItemNome.trim(),
      preco,
      categoria: preco <= 8 ? 'Combo R$ 8' : 'Refeição',
      ativo: true,
      esgotado: false,
    });
    if (error) showToast(error.message, 'error');
    else {
      setNovoItemNome('');
      showToast('Item adicionado ao cardápio!', 'success');
      carregarTudo();
    }
  }

  async function alternarEsgotado(id: string, atual: boolean) {
    await supabase.from('cantina_itens').update({ esgotado: !atual }).eq('id', id);
    carregarTudo();
  }

  async function atualizarPedidoCantina(id: string, status: string) {
    await supabase.from('cantina_pedidos').update({ status }).eq('id', id);
    showToast(`Pedido marcado como ${status}!`, 'success');
    carregarTudo();
  }

  async function adicionarItemLoja() {
    if (!lojaNome.trim()) {
      showToast('Informe o nome do produto / peça do bazar.', 'error');
      return;
    }
    const preco = parseFloat(lojaPreco.replace(',', '.')) || 0;
    const { error } = await supabase.from('loja_itens').insert({
      nome: lojaNome.trim(),
      categoria: lojaCat,
      preco,
      destino_renda: lojaDestino.trim() || 'Obra & Missões IBPMCR',
      tamanhos: lojaTamanhos.trim() || null,
      peca_unica: lojaUnica || lojaCat === 'bazar',
      foto_url: lojaFoto.trim() || null,
      ativo: true,
      esgotado: false,
    });
    if (error) showToast(error.message, 'error');
    else {
      setLojaNome('');
      setLojaFoto('');
      showToast('Produto publicado na Lojinha & Bazar!', 'success');
      carregarTudo();
    }
  }

  async function alternarVendidoLoja(id: string, atual: boolean) {
    await supabase.from('loja_itens').update({ esgotado: !atual }).eq('id', id);
    showToast(!atual ? 'Marcado como Vendido / Esgotado!' : 'Item reativado na loja!', 'success');
    carregarTudo();
  }

  async function atualizarPedidoLoja(id: string, status: string) {
    await supabase.from('loja_pedidos').update({ status }).eq('id', id);
    showToast(`Encomenda marcada como ${status}!`, 'success');
    carregarTudo();
  }

  async function criarCelula() {
    if (!celNome.trim() || !celDia.trim() || !celLider.trim()) {
      showToast('Preencha nome, dia/horário e líder da RCA.', 'error');
      return;
    }
    const { error } = await supabase.from('celulas').insert({
      nome: celNome.trim(),
      dia_horario: celDia.trim(),
      bairro: celBairro.trim() || 'Carvalho Ramos',
      lider: celLider.trim(),
      whatsapp_lider: celZap.trim() || null,
    });
    if (error) showToast(error.message, 'error');
    else {
      setCelNome('');
      setCelLider('');
      setCelZap('');
      showToast('RCA cadastrada!', 'success');
      carregarTudo();
    }
  }

  async function criarEscala() {
    if (!escVol.trim()) {
      showToast('Informe o nome do voluntário.', 'error');
      return;
    }
    const { error } = await supabase.from('escalas').insert({
      titulo_culto: escCulto.trim(),
      data_hora: escData.trim(),
      ministerio: escMin.trim(),
      voluntario_nome: escVol.trim(),
    });
    if (error) showToast(error.message, 'error');
    else {
      setEscVol('');
      showToast('Voluntário escalado!', 'success');
      carregarTudo();
    }
  }

  async function salvarConfiguracoes() {
    const { error } = await supabase.from('configuracoes_igreja').upsert({
      id: 1,
      culto_ao_vivo: cfgAoVivo,
      titulo_culto_destaque: cfgTituloCulto.trim(),
      link_youtube_ao_vivo: cfgLinkYoutube.trim(),
      youtube_video_id: cfgLinkYoutube.trim(),
      versiculo_dia_texto: cfgVersiculoTexto.trim(),
      versiculo_dia_ref: cfgVersiculoRef.trim(),
      devocional_reflexao: cfgReflexao.trim(),
      alerta_urgente: cfgAlertaUrgente.trim() || null,
      atualizado_em: new Date().toISOString(),
    });
    if (error) showToast(error.message, 'error');
    else showToast('Culto Ao Vivo, Alerta & Devocional atualizados no app!', 'success');
  }

  const totalCaixaCantina = cantinaPedidos
    .filter((p) => p.status !== 'cancelado')
    .reduce((acc, p) => acc + Number(p.total || 0), 0);

  const totalCaixaLoja = lojaPedidos
    .filter((p) => p.status !== 'cancelado')
    .reduce((acc, p) => acc + Number(p.total || 0), 0);

  const tabs: Array<{ key: AdminTab; label: string }> = isAdmin
    ? [
        { key: 'avisos', label: `Avisos & Agenda (${avisos.length + eventos.length})` },
        { key: 'cantina', label: `Cantina (${cantinaPedidos.length})` },
        { key: 'loja', label: `Lojinha & Bazar (${lojaPedidos.length})` },
        { key: 'devocional', label: 'Culto & Alerta' },
        { key: 'oracao', label: `Orações & Gabinete (${oracoes.length + gabinetes.length})` },
        { key: 'pessoas', label: `Aniversários & Pessoas (${aniversariantes.length + visitantes.length})` },
        { key: 'celulas', label: `RCAs (${celulas.length})` },
        { key: 'escalas', label: `Escalas (${escalas.length})` },
      ]
    : [
        { key: 'avisos', label: `Avisos & Agenda (${avisos.length + eventos.length})` },
        { key: 'cantina', label: `Cantina (${cantinaPedidos.length})` },
        { key: 'loja', label: `Lojinha & Bazar (${lojaPedidos.length})` },
        { key: 'celulas', label: `RCAs (${celulas.length})` },
        { key: 'escalas', label: `Escalas (${escalas.length})` },
      ];

  return (
    <ScreenContainer maxWidth={layout.maxWidthAdmin}>
      <View style={styles.adminHero}>
        <View style={{ flex: 1 }}>
          <Badge label="Painel Administrativo IBPMCR v2.0" tone="gold" />
          <Text style={styles.heroTitle}>Gestão Pastoral &amp; Secretaria</Text>
          <Text style={styles.heroSub}>
            Logado como {perfil?.nome_completo} • Alterações aqui refletem em tempo real no site e no app.
          </Text>
        </View>
        <Button label="Atualizar Tudo" icon="refresh" variant="white" onPress={carregarTudo} />
      </View>

      <View style={styles.tabsWrap}>
        {tabs.map((t) => {
          const active = tab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              onPress={() => setTab(t.key)}
              style={[styles.tabPill, active && styles.tabPillActive]}
            >
              <Text style={[styles.tabPillText, active && styles.tabPillTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ABA CANTINA (NOVA v2.0) */}
      {tab === 'cantina' ? (
        <View style={styles.twoCol}>
          <Card style={styles.colCard}>
            <Text style={styles.cardTitle}>Controle da Cantina de Hoje</Text>
            <TouchableOpacity
              onPress={() => setCfgCantinaAberta(!cfgCantinaAberta)}
              style={styles.checkRow}
            >
              <AppIcon
                name={cfgCantinaAberta ? 'checkbox' : 'square-outline'}
                size={20}
                color={colors.heartRed}
              />
              <Text style={styles.itemTitle}>Cantina Aberta Hoje (mostra banner na Home)</Text>
            </TouchableOpacity>
            <TextInput
              style={styles.input}
              placeholder="Departamento beneficiado (Ex: Depto. Infantil)"
              value={cfgCantinaDepto}
              onChangeText={setCfgCantinaDepto}
            />
            <Button label="Salvar Status da Cantina" variant="primary" onPress={salvarStatusCantina} />

            <Text style={[styles.cardTitle, { marginTop: spacing.md }]}>Adicionar Sabor ao Cardápio</Text>
            <View style={styles.rowInline}>
              <TextInput
                style={[styles.input, { flex: 2 }]}
                placeholder="Ex: Combo Pastel de Carne + Refri"
                value={novoItemNome}
                onChangeText={setNovoItemNome}
              />
              <TextInput
                style={[styles.input, { flex: 1, minWidth: 70 }]}
                placeholder="8.00"
                value={novoItemPreco}
                onChangeText={setNovoItemPreco}
              />
            </View>
            <Button label="Adicionar Item" icon="add-circle-outline" variant="navy" onPress={adicionarItemCantina} />

            <View style={styles.listGap}>
              {cantinaItens.map((it) => (
                <View key={it.id} style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{it.nome}</Text>
                    <Text style={styles.sub}>
                      R$ {Number(it.preco).toFixed(2)} • {it.esgotado ? 'ESGOTADO' : 'Disponível'}
                    </Text>
                  </View>
                  <Button
                    label={it.esgotado ? 'Reativar' : 'Esgotado'}
                    variant={it.esgotado ? 'navy' : 'outline'}
                    onPress={() => alternarEsgotado(it.id, it.esgotado)}
                    style={{ minHeight: 34, paddingVertical: 4, paddingHorizontal: 10 }}
                  />
                </View>
              ))}
            </View>
          </Card>

          <Card style={styles.colCard}>
            <View style={styles.rowInline}>
              <Text style={styles.cardTitle}>Fila de Pedidos Expressos</Text>
              <Badge label={`Caixa: R$ ${totalCaixaCantina.toFixed(2)}`} tone="green" />
            </View>
            <View style={styles.listGap}>
              {cantinaPedidos.length === 0 ? (
                <Text style={styles.sub}>Nenhum pedido reservado ainda neste culto.</Text>
              ) : (
                cantinaPedidos.map((p) => (
                  <View key={p.id} style={styles.itemRow}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={styles.itemTitle}>
                        {p.codigo_senha} — {p.nome_cliente} (R$ {Number(p.total).toFixed(2)})
                      </Text>
                      <Text style={styles.sub}>
                        {p.itens_resumo} • {p.forma_pagamento} • Status: {p.status}
                      </Text>
                    </View>
                    {p.status !== 'entregue' ? (
                      <Button
                        label={p.status === 'reservado' ? 'Pago' : 'Entregue'}
                        variant="navy"
                        onPress={() =>
                          atualizarPedidoCantina(p.id, p.status === 'reservado' ? 'pago' : 'entregue')
                        }
                        style={{ minHeight: 34, paddingVertical: 4, paddingHorizontal: 10 }}
                      />
                    ) : (
                      <Badge label="Entregue" tone="green" />
                    )}
                  </View>
                ))
              )}
            </View>
          </Card>
        </View>
      ) : null}

      {tab === 'loja' ? (
        <View style={styles.twoCol}>
          <Card style={styles.colCard}>
            <Text style={styles.cardTitle}>Cadastrar Item — Lojinha, EBD &amp; Bazar</Text>
            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
              {([
                { id: 'camisa', label: '👕 Camisa' },
                { id: 'ebd', label: '📚 EBD / Livro' },
                { id: 'bazar', label: '💛 Bazar Solidário' },
              ] as const).map((c) => (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => {
                    setLojaCat(c.id);
                    if (c.id === 'bazar') setLojaUnica(true);
                  }}
                  style={[styles.tabPill, lojaCat === c.id && styles.tabPillActive]}
                >
                  <Text style={[styles.tabPillText, lojaCat === c.id && styles.tabPillTextActive]}>{c.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={styles.input}
              placeholder="Nome (Ex: Camisa 18 Anos / Jaqueta Jeans M)"
              value={lojaNome}
              onChangeText={setLojaNome}
            />
            <View style={{ flexDirection: 'row', gap: spacing.xs }}>
              <TextInput
                style={[styles.input, { width: 110 }]}
                placeholder="Preço (55.00)"
                value={lojaPreco}
                onChangeText={setLojaPreco}
              />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Tamanhos (P,M,G,GG ou vazio)"
                value={lojaTamanhos}
                onChangeText={setLojaTamanhos}
              />
            </View>
            <TextInput
              style={styles.input}
              placeholder="Destino da renda (Ex: Missões Piauí / Salinha Kids)"
              value={lojaDestino}
              onChangeText={setLojaDestino}
            />
            <TextInput
              style={styles.input}
              placeholder="URL da foto (opcional — para peça do Bazar)"
              value={lojaFoto}
              onChangeText={setLojaFoto}
            />
            <TouchableOpacity onPress={() => setLojaUnica(!lojaUnica)} style={styles.checkRow}>
              <AppIcon name={lojaUnica ? 'checkbox' : 'square-outline'} size={20} color={colors.navy} />
              <Text style={styles.sub}>Peça Única (ideal para Bazar Beneficente)</Text>
            </TouchableOpacity>
            <Button label="Publicar na Lojinha" icon="add-circle-outline" variant="primary" onPress={adicionarItemLoja} />

            <View style={styles.listGap}>
              {lojaItens.map((it) => (
                <View key={it.id} style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{it.nome}</Text>
                    <Text style={styles.sub}>
                      R$ {Number(it.preco).toFixed(2)} • {it.categoria.toUpperCase()} • {it.esgotado ? 'VENDIDO / ESGOTADO' : 'Disponível'}
                    </Text>
                  </View>
                  <Button
                    label={it.esgotado ? 'Reativar' : 'Vendido'}
                    variant={it.esgotado ? 'navy' : 'outline'}
                    onPress={() => alternarVendidoLoja(it.id, it.esgotado)}
                    style={{ minHeight: 34, paddingVertical: 4, paddingHorizontal: 10 }}
                  />
                  <TouchableOpacity onPress={() => excluirItem('loja_itens', it.id)} style={styles.delBtn}>
                    <AppIcon name="trash-outline" size={18} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </Card>

          <Card style={styles.colCard}>
            <View style={styles.rowInline}>
              <Text style={styles.cardTitle}>Encomendas &amp; Reservas do Bazar</Text>
              <Badge label={`Total: R$ ${totalCaixaLoja.toFixed(2)}`} tone="green" />
            </View>
            <View style={styles.listGap}>
              {lojaPedidos.length === 0 ? (
                <Text style={styles.sub}>Nenhuma encomenda ou reserva da lojinha ainda.</Text>
              ) : (
                lojaPedidos.map((p) => (
                  <View key={p.id} style={styles.itemRow}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={styles.itemTitle}>
                        {p.codigo_pedido} — {p.nome_cliente} (R$ {Number(p.total).toFixed(2)})
                      </Text>
                      <Text style={styles.sub}>
                        {p.itens_resumo} {p.whatsapp ? `• Zap: ${p.whatsapp}` : ''} • Status: {p.status}
                      </Text>
                    </View>
                    {p.status !== 'entregue' ? (
                      <Button
                        label={p.status === 'reservado' ? 'Pago' : 'Entregue'}
                        variant="navy"
                        onPress={() =>
                          atualizarPedidoLoja(p.id, p.status === 'reservado' ? 'pago' : 'entregue')
                        }
                        style={{ minHeight: 34, paddingVertical: 4, paddingHorizontal: 10 }}
                      />
                    ) : (
                      <Badge label="Entregue" tone="green" />
                    )}
                  </View>
                ))
              )}
            </View>
          </Card>
        </View>
      ) : null}

      {tab === 'avisos' ? (
        <View style={styles.twoCol}>
          <Card style={styles.colCard}>
            <Text style={styles.cardTitle}>Novo Aviso da Semana</Text>
            <TextInput style={styles.input} placeholder="Título do aviso" value={avisoTitulo} onChangeText={setAvisoTitulo} />
            <TextInput
              style={[styles.input, { minHeight: 72 }]}
              placeholder="Descrição completa..."
              multiline
              value={avisoDesc}
              onChangeText={setAvisoDesc}
            />
            <TouchableOpacity onPress={() => setAvisoDestaque(!avisoDestaque)} style={styles.checkRow}>
              <AppIcon name={avisoDestaque ? 'checkbox' : 'square-outline'} size={20} color={colors.navy} />
              <Text style={styles.sub}>Marcar como Destaque no topo</Text>
            </TouchableOpacity>
            <Button label="Publicar Aviso" icon="add-circle-outline" variant="primary" onPress={criarAviso} />
            <View style={styles.listGap}>
              {avisos.map((a) => (
                <View key={a.id} style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{a.titulo}</Text>
                    <Text style={styles.sub}>{a.descricao}</Text>
                  </View>
                  <TouchableOpacity onPress={() => excluirItem('avisos', a.id)} style={styles.delBtn}>
                    <AppIcon name="trash-outline" size={18} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </Card>

          <Card style={styles.colCard}>
            <Text style={styles.cardTitle}>Novo Evento na Agenda</Text>
            <TextInput style={styles.input} placeholder="Título (Ex: Batismo no Centro de Comunhão)" value={evTitulo} onChangeText={setEvTitulo} />
            <TextInput style={styles.input} placeholder="Data e hora (Ex: Domingo • 09:00)" value={evData} onChangeText={setEvData} />
            <TextInput style={styles.input} placeholder="Descrição (opcional)" value={evDesc} onChangeText={setEvDesc} />
            <Button label="Adicionar Evento" icon="add-circle-outline" variant="navy" onPress={criarEvento} />
            <View style={styles.listGap}>
              {eventos.map((ev) => (
                <View key={ev.id} style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{ev.titulo}</Text>
                    <Text style={styles.sub}>{ev.data_hora}</Text>
                  </View>
                  <TouchableOpacity onPress={() => excluirItem('eventos', ev.id)} style={styles.delBtn}>
                    <AppIcon name="trash-outline" size={18} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </Card>
        </View>
      ) : null}

      {tab === 'devocional' ? (
        <Card>
          <Text style={styles.cardTitle}>Culto Ao Vivo, Alerta Urgente &amp; Devocional</Text>
          <TouchableOpacity onPress={() => setCfgAoVivo(!cfgAoVivo)} style={styles.checkRow}>
            <AppIcon name={cfgAoVivo ? 'checkbox' : 'square-outline'} size={20} color={colors.heartRed} />
            <Text style={styles.itemTitle}>Culto está AO VIVO agora (ativa selo ao vivo)</Text>
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            placeholder="Alerta Urgente no topo (Ex: Chuva forte — Culto às 18h30 / deixe vazio para ocultar)"
            value={cfgAlertaUrgente}
            onChangeText={setCfgAlertaUrgente}
          />
          <TextInput style={styles.input} placeholder="Título do culto destaque" value={cfgTituloCulto} onChangeText={setCfgTituloCulto} />
          <TextInput style={styles.input} placeholder="Link do YouTube" value={cfgLinkYoutube} onChangeText={setCfgLinkYoutube} />
          <TextInput style={[styles.input, { minHeight: 72 }]} placeholder="Texto do Versículo do Dia" multiline value={cfgVersiculoTexto} onChangeText={setCfgVersiculoTexto} />
          <TextInput style={styles.input} placeholder="Referência Bíblica" value={cfgVersiculoRef} onChangeText={setCfgVersiculoRef} />
          <TextInput style={[styles.input, { minHeight: 72 }]} placeholder="Reflexão pastoral do dia" multiline value={cfgReflexao} onChangeText={setCfgReflexao} />
          <Button label="Salvar Configurações" icon="checkmark-done" variant="primary" onPress={salvarConfiguracoes} />
        </Card>
      ) : null}

      {tab === 'oracao' ? (
        <View style={styles.twoCol}>
          <Card style={styles.colCard}>
            <Text style={styles.cardTitle}>Pedidos de Oração (Mural + Refúgio Silencioso)</Text>
            <View style={styles.listGap}>
              {oracoes.map((o) => (
                <View
                  key={o.id}
                  style={[styles.itemRow, o.privado && { borderColor: colors.heartRed, backgroundColor: '#FFF5F5' }]}
                >
                  <View style={{ flex: 1, gap: 4 }}>
                    <View style={styles.rowInline}>
                      <Text style={styles.itemTitle}>{o.autor}</Text>
                      <Badge
                        label={o.privado ? 'SIGILO PASTORAL' : `Mural (${o.orando_count} orando)`}
                        tone={o.privado ? 'red' : 'blue'}
                      />
                    </View>
                    <Text style={styles.sub}>{o.pedido}</Text>
                  </View>
                  <TouchableOpacity onPress={() => excluirItem('pedidos_oracao', o.id)} style={styles.delBtn}>
                    <AppIcon name="trash-outline" size={18} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </Card>

          <Card style={styles.colCard}>
            <Text style={styles.cardTitle}>Agendamentos de Gabinete Pastoral</Text>
            <View style={styles.listGap}>
              {gabinetes.length === 0 ? (
                <Text style={styles.sub}>Nenhum pedido de gabinete pendente.</Text>
              ) : (
                gabinetes.map((g) => (
                  <View key={g.id} style={styles.itemRow}>
                    <View style={{ flex: 1, gap: 3 }}>
                      <Text style={styles.itemTitle}>{g.nome}</Text>
                      <Text style={styles.sub}>{g.assunto}</Text>
                      <Text style={styles.sub}>Preferência: {g.preferencia_horario || 'A combinar'}</Text>
                    </View>
                    {g.whatsapp ? (
                      <Button
                        label="Chamar"
                        icon="logo-whatsapp"
                        variant="whatsapp"
                        onPress={() =>
                          Linking.openURL(
                            buildWhatsAppUrl(
                              g.whatsapp,
                              `Paz do Senhor, ${g.nome}! Recebemos seu pedido de Gabinete Pastoral na IBPMCR. Vamos combinar um horário para conversar.`
                            )
                          )
                        }
                        style={{ minHeight: 34, paddingVertical: 4, paddingHorizontal: 10 }}
                      />
                    ) : null}
                  </View>
                ))
              )}
            </View>
          </Card>
        </View>
      ) : null}

      {tab === 'pessoas' ? (
        <View style={styles.twoCol}>
          <Card style={styles.colCard}>
            <Text style={styles.cardTitle}>Aniversariantes Cadastrados (Vida &amp; Casamento)</Text>
            <Text style={styles.sub}>
              Lista pronta para o Pr. Anderson chamar e orar no altar aos domingos sem esquecer ninguém!
            </Text>
            <View style={styles.listGap}>
              {aniversariantes.length === 0 ? (
                <Text style={styles.sub}>
                  Quando os membros preencherem nascimento/casamento na aba Membro, aparecerão aqui.
                </Text>
              ) : (
                aniversariantes.map((p) => (
                  <View key={p.id} style={styles.itemRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>{p.nome_completo}</Text>
                      <Text style={styles.sub}>
                        {p.data_nascimento ? `🎂 Nasc.: ${p.data_nascimento}` : ''}{' '}
                        {p.data_casamento ? `• 💍 Casamento: ${p.data_casamento}` : ''}
                      </Text>
                    </View>
                  </View>
                ))
              )}
            </View>
          </Card>

          <Card style={styles.colCard}>
            <Text style={styles.cardTitle}>Visitantes ("Sou Novo")</Text>
            <View style={styles.listGap}>
              {visitantes.length === 0 ? (
                <Text style={styles.sub}>Nenhum visitante cadastrado ainda.</Text>
              ) : (
                visitantes.map((v) => (
                  <View key={v.id} style={styles.itemRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>{v.nome}</Text>
                      <Text style={styles.sub}>
                        WhatsApp: {v.whatsapp} {v.como_conheceu ? `• ${v.como_conheceu}` : ''}
                      </Text>
                    </View>
                    <Button
                      label="Acolher"
                      icon="logo-whatsapp"
                      variant="whatsapp"
                      onPress={() =>
                        Linking.openURL(
                          buildWhatsAppUrl(
                            v.whatsapp,
                            `Olá ${v.nome}! Paz do Senhor! Somos da equipe de acolhimento da IBPM Carvalho Ramos. Que alegria receber seu contato!`
                          )
                        )
                      }
                      style={{ minHeight: 36, paddingVertical: 6, paddingHorizontal: 12 }}
                    />
                  </View>
                ))
              )}
            </View>

            <View style={[styles.rowInline, { justifyContent: 'space-between', marginTop: spacing.md }]}>
              <Text style={styles.cardTitle}>Inscrições ({inscEventos.length})</Text>
              <Button
                label="Copiar Lista"
                icon="copy-outline"
                variant="outline"
                onPress={copiarListaInscritos}
                style={{ minHeight: 34, paddingVertical: 4, paddingHorizontal: 10 }}
              />
            </View>
            <View style={styles.listGap}>
              {inscEventos.map((ie) => (
                <View key={ie.id} style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{ie.nome_membro}</Text>
                    <Text style={styles.sub}>{ie.telefone || 'Sem telefone'}</Text>
                  </View>
                </View>
              ))}
            </View>
          </Card>
        </View>
      ) : null}

      {tab === 'celulas' ? (
        <Card>
          <Text style={styles.cardTitle}>Cadastrar Nova RCA (Reunião de Corações Ardentes)</Text>
          <View style={styles.twoCol}>
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Nome da RCA" value={celNome} onChangeText={setCelNome} />
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Dia e Hora (Ex: Segunda • 19:30)" value={celDia} onChangeText={setCelDia} />
          </View>
          <View style={styles.twoCol}>
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Bairro / Condomínio" value={celBairro} onChangeText={setCelBairro} />
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Nome do Líder" value={celLider} onChangeText={setCelLider} />
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="WhatsApp do Líder" value={celZap} onChangeText={setCelZap} />
          </View>
          <Button label="Salvar RCA" icon="add-circle-outline" variant="navy" onPress={criarCelula} />
          <View style={styles.listGap}>
            {celulas.map((c) => (
              <View key={c.id} style={styles.itemRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{c.nome}</Text>
                  <Text style={styles.sub}>
                    {c.dia_horario} • {c.bairro} • Líder: {c.lider}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => excluirItem('celulas', c.id)} style={styles.delBtn}>
                  <AppIcon name="trash-outline" size={18} color={colors.danger} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </Card>
      ) : null}

      {tab === 'escalas' ? (
        <Card>
          <Text style={styles.cardTitle}>Escalas de Voluntários &amp; Centro de Comunhão</Text>
          <View style={styles.twoCol}>
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Culto / Evento ou Centro de Comunhão" value={escCulto} onChangeText={setEscCulto} />
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Data e Hora" value={escData} onChangeText={setEscData} />
          </View>
          <View style={styles.twoCol}>
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Ministério (Louvor, Mídia, LIBRAS, Cantina...)" value={escMin} onChangeText={setEscMin} />
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Voluntário ou Departamento" value={escVol} onChangeText={setEscVol} />
          </View>
          <Button label="Adicionar à Escala" icon="add-circle-outline" variant="primary" onPress={criarEscala} />
          <View style={styles.listGap}>
            {escalas.map((esc) => (
              <View key={esc.id} style={styles.itemRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>
                    {esc.ministerio} — {esc.voluntario_nome}
                  </Text>
                  <Text style={styles.sub}>
                    {esc.titulo_culto} ({esc.data_hora}) • Status: {esc.status}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => excluirItem('escalas', esc.id)} style={styles.delBtn}>
                  <AppIcon name="trash-outline" size={18} color={colors.danger} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </Card>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  adminHero: {
    backgroundColor: colors.navyDark,
    borderRadius: radius.xl,
    padding: spacing.xl,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  heroTitle: { ...typography.h1, color: colors.textInverse, marginTop: 4 },
  heroSub: { ...typography.caption, color: colors.textInverseSoft, marginTop: 2 },
  tabsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tabPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  tabPillActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  tabPillText: { fontSize: 13, fontWeight: '700', color: colors.textSecondary },
  tabPillTextActive: { color: colors.textInverse },
  twoCol: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  colCard: { flex: 1, minWidth: 300 },
  cardTitle: { ...typography.h3, color: colors.textPrimary },
  sub: { ...typography.caption, color: colors.textSecondary },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 14,
    color: colors.textPrimary,
    minHeight: 42,
  },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  listGap: { gap: spacing.sm, marginTop: spacing.sm },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  rowInline: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  itemTitle: { ...typography.bodyBold, color: colors.textPrimary },
  delBtn: { padding: 6 },
});
