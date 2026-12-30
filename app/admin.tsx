import { useEffect, useState, useCallback, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Linking, Platform, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';
import { CHURCH_INFO, buildWhatsAppUrl } from '../lib/churchConfig';
import { enviarPushEmMassa, PushSegment } from '../lib/pushNotifications';
import {
  OrigemFechamento,
  montarResumoFechamento,
  enviarFechamentoWhatsApp,
  exportarPdfFechamento,
  registrarFechamentoSupabase,
} from '../lib/tesourariaReport';
import {
  AdminScope,
  AdminTab,
  MINISTRY_PRESETS,
  SCOPE_PROFILES,
  SIMULATOR_SCOPES,
  resolveAdminScope,
} from '../lib/adminPermissions';
import {
  AppIcon,
  AppIconName,
  ScreenContainer,
  Card,
  Badge,
  Button,
  EmptyState,
  useToast,
} from '../components/ui';
import { UnderlineTabs } from '../components/ui/UnderlineTabs';
import { colors, spacing, radius, typography, layout } from '../theme/tokens';

const VISITANTE_ETAPAS = ['novo', 'contato_feito', 'em_rca', 'integrado'] as const;
const VISITANTE_LABEL: Record<string, string> = {
  novo: 'Novo (48h)',
  contato_feito: 'Contato Feito',
  em_rca: 'Convidado RCA',
  integrado: 'Integrado',
};

const GABINETE_ETAPAS = ['pendente', 'agendado', 'atendido'] as const;
const ORACAO_ETAPAS = ['novo', 'em_intercessao', 'respondido'] as const;

export default function AdminScreen() {
  const router = useRouter();
  const {
    user,
    perfil,
    isAdmin,
    isSuperAdmin,
    isLeaderOrAdmin,
    adminScope,
    loading: authLoading,
  } = useAuth();
  const { showToast } = useToast();

  // Simulador exclusivo do SuperAdmin (Matheus)
  const [simulatedScope, setSimulatedScope] = useState<AdminScope | null>(null);
  const effectiveScope: AdminScope = isSuperAdmin && simulatedScope ? simulatedScope : adminScope;
  const scopeProfile = SCOPE_PROFILES[effectiveScope];
  const isSimulating = isSuperAdmin && simulatedScope !== null && simulatedScope !== 'superadmin';

  const [tab, setTab] = useState<AdminTab>('overview');

  // Dados em tempo real do Supabase
  const [avisos, setAvisos] = useState<any[]>([]);
  const [eventos, setEventos] = useState<any[]>([]);
  const [oracoes, setOracoes] = useState<any[]>([]);
  const [gabinetes, setGabinetes] = useState<any[]>([]);
  const [visitantes, setVisitantes] = useState<any[]>([]);
  const [inscEventos, setInscEventos] = useState<any[]>([]);
  const [perfisLista, setPerfisLista] = useState<any[]>([]);
  const [celulas, setCelulas] = useState<any[]>([]);
  const [escalas, setEscalas] = useState<any[]>([]);
  const [cantinaItens, setCantinaItens] = useState<any[]>([]);
  const [cantinaPedidos, setCantinaPedidos] = useState<any[]>([]);
  const [lojaItens, setLojaItens] = useState<any[]>([]);
  const [lojaPedidos, setLojaPedidos] = useState<any[]>([]);
  const [checkinsKids, setCheckinsKids] = useState<any[]>([]);
  const [louvoresLista, setLouvoresLista] = useState<any[]>([]);
  const [pushTokensCount, setPushTokensCount] = useState(0);
  const [pushHistorico, setPushHistorico] = useState<any[]>([]);
  const [fechamentosLista, setFechamentosLista] = useState<any[]>([]);

  // Formulário Notificações Push (Expo Push)
  const [pushTitulo, setPushTitulo] = useState('');
  const [pushMensagem, setPushMensagem] = useState('');
  const [pushSegmento, setPushSegmento] = useState<PushSegment>('todos');
  const [pushRota, setPushRota] = useState('/inicio');
  const [enviandoPush, setEnviandoPush] = useState(false);

  // Fechamento de Caixa em 1 Clique (Cantina / Lojinha / Consolidado)
  const [fechamentoObs, setFechamentoObs] = useState('');
  const [gerandoPdf, setGerandoPdf] = useState(false);
  const [salvandoFechamento, setSalvandoFechamento] = useState(false);

  // Formulário Louvores (Letras Completas da Igreja)
  const [lvEditId, setLvEditId] = useState<string | null>(null);
  const [lvTitulo, setLvTitulo] = useState('');
  const [lvArtista, setLvArtista] = useState('');
  const [lvVideo, setLvVideo] = useState('');
  const [lvCat, setLvCat] = useState('Cultos 2026');
  const [lvVersiculo, setLvVersiculo] = useState('');
  const [lvLetra, setLvLetra] = useState('');
  const [savingLouvor, setSavingLouvor] = useState(false);

  // Filtros rápidos
  const [filtroOracao, setFiltroOracao] = useState<'todos' | 'sigilo' | 'mural'>('todos');
  const [filtroEquipe, setFiltroEquipe] = useState('');
  const [filtroEscalaMin, setFiltroEscalaMin] = useState('Todos');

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
  const [escMin, setEscMin] = useState('Louvor & Mídia');
  const [escVol, setEscVol] = useState('');

  // Check-in rápido na Recepção da Salinha Kids
  const [kidNome, setKidNome] = useState('');
  const [kidTurma, setKidTurma] = useState('Maternal (3 a 5 anos)');
  const [kidResp, setKidResp] = useState('');
  const [kidZap, setKidZap] = useState('');
  const [kidAlergia, setKidAlergia] = useState('');

  // Garante que ao trocar de perfil simulado a aba ativa sempre seja permitida
  useEffect(() => {
    if (scopeProfile.allowedTabs.length > 0 && !scopeProfile.allowedTabs.includes(tab)) {
      setTab(scopeProfile.allowedTabs[0]);
    }
    setEscMin(scopeProfile.defaultMinisterioEscala);
  }, [effectiveScope, scopeProfile, tab]);

  const realProfile = SCOPE_PROFILES[adminScope];

  const carregarTudo = useCallback(async () => {
    if (!isLeaderOrAdmin) return;
    const canReadSensitive = isAdmin || isSuperAdmin;
    const canReadVisitors = realProfile.canManageVisitors || canReadSensitive;
    const canReadBirthdaysOrTeam = realProfile.canManageBirthdays || realProfile.canManageTeam || canReadSensitive;
    const canReadKids = realProfile.canManageKids || canReadSensitive;

    const [
      a,
      e,
      o,
      gab,
      v,
      ie,
      perfisRes,
      c,
      esc,
      cfg,
      cItens,
      cPeds,
      lItens,
      lPeds,
      kidsRes,
      lvRes,
      ptRes,
      phRes,
      fcRes,
    ] = await Promise.all([
      supabase.from('avisos').select('*').order('criado_em', { ascending: false }),
      supabase.from('eventos').select('*').order('criado_em', { ascending: false }),
      canReadSensitive
        ? supabase.from('pedidos_oracao').select('*').order('criado_em', { ascending: false })
        : Promise.resolve({ data: [] }),
      canReadSensitive
        ? supabase.from('gabinete_pedidos').select('*').order('criado_em', { ascending: false })
        : Promise.resolve({ data: [] }),
      canReadVisitors
        ? supabase.from('visitantes').select('*').order('criado_em', { ascending: false })
        : Promise.resolve({ data: [] }),
      canReadVisitors
        ? supabase.from('inscricoes_eventos').select('*').order('criado_em', { ascending: false })
        : Promise.resolve({ data: [] }),
      canReadBirthdaysOrTeam
        ? supabase
            .from('perfis')
            .select('id, nome_completo, telefone, role, ministerio, membro_desde, data_nascimento, data_casamento')
            .order('nome_completo', { ascending: true })
        : Promise.resolve({ data: [] }),
      supabase.from('celulas').select('*').order('criado_em', { ascending: false }),
      supabase.from('escalas').select('*').order('criado_em', { ascending: false }),
      supabase.from('configuracoes_igreja').select('*').eq('id', 1).maybeSingle(),
      supabase.from('cantina_itens').select('*').order('ordem', { ascending: true }),
      supabase.from('cantina_pedidos').select('*').order('criado_em', { ascending: false }).limit(50),
      supabase.from('loja_itens').select('*').order('ordem', { ascending: true }),
      supabase.from('loja_pedidos').select('*').order('criado_em', { ascending: false }).limit(50),
      canReadKids
        ? supabase.from('checkin_kids').select('*').order('criado_em', { ascending: false }).limit(40)
        : Promise.resolve({ data: [] }),
      supabase.from('louvores').select('*').order('ordem', { ascending: true }).order('criado_em', { ascending: false }),
      supabase.from('push_tokens').select('id', { count: 'exact', head: true }).eq('ativo', true),
      supabase.from('push_historico').select('*').order('created_at', { ascending: false }).limit(20),
      supabase.from('fechamentos_caixa').select('*').order('created_at', { ascending: false }).limit(15),
    ]);

    if (a.data) setAvisos(a.data);
    if (e.data) setEventos(e.data);
    if (o.data) setOracoes(o.data);
    if (gab.data) setGabinetes(gab.data);
    if (v.data) setVisitantes(v.data);
    if (ie.data) setInscEventos(ie.data);
    if (perfisRes.data) setPerfisLista(perfisRes.data);
    if (c.data) setCelulas(c.data);
    if (esc.data) setEscalas(esc.data);
    if (cItens.data) setCantinaItens(cItens.data);
    if (cPeds.data) setCantinaPedidos(cPeds.data);
    if (lItens.data) setLojaItens(lItens.data);
    if (lPeds.data) setLojaPedidos(lPeds.data);
    if (kidsRes.data) setCheckinsKids(kidsRes.data);
    if (lvRes.data) setLouvoresLista(lvRes.data);
    if (typeof ptRes.count === 'number') setPushTokensCount(ptRes.count);
    if (phRes.data) setPushHistorico(phRes.data);
    if (fcRes.data) setFechamentosLista(fcRes.data);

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
  }, [isAdmin, isSuperAdmin, isLeaderOrAdmin, realProfile]);

  useEffect(() => {
    carregarTudo();
  }, [carregarTudo]);

  const aniversariantes = useMemo(
    () => perfisLista.filter((p: any) => p.data_nascimento || p.data_casamento),
    [perfisLista]
  );

  const totalCaixaCantina = useMemo(
    () =>
      cantinaPedidos
        .filter((p) => p.status !== 'cancelado')
        .reduce((acc, p) => acc + Number(p.total || 0), 0),
    [cantinaPedidos]
  );

  const totalCaixaLoja = useMemo(
    () =>
      lojaPedidos
        .filter((p) => p.status !== 'cancelado')
        .reduce((acc, p) => acc + Number(p.total || 0), 0),
    [lojaPedidos]
  );

  const visitantesNovos = useMemo(
    () => visitantes.filter((v) => (v.status_acolhimento || 'novo') === 'novo').length,
    [visitantes]
  );

  const oracoesSigilosas = useMemo(() => oracoes.filter((o) => o.privado), [oracoes]);
  const kidsPresentes = useMemo(() => checkinsKids.filter((k) => k.status === 'presente'), [checkinsKids]);
  const kidsComAlergia = useMemo(
    () =>
      kidsPresentes.filter(
        (k) => k.alergias && !String(k.alergias).toLowerCase().includes('nenhuma')
      ).length,
    [kidsPresentes]
  );

  const oracoesFiltradas = useMemo(() => {
    if (filtroOracao === 'sigilo') return oracoes.filter((o) => o.privado);
    if (filtroOracao === 'mural') return oracoes.filter((o) => !o.privado);
    return oracoes;
  }, [oracoes, filtroOracao]);

  const equipeFiltrada = useMemo(() => {
    const q = filtroEquipe.trim().toLowerCase();
    if (!q) return perfisLista;
    return perfisLista.filter(
      (p) =>
        (p.nome_completo || '').toLowerCase().includes(q) ||
        (p.ministerio || '').toLowerCase().includes(q) ||
        (p.role || '').toLowerCase().includes(q)
    );
  }, [perfisLista, filtroEquipe]);

  const escalasFiltradas = useMemo(() => {
    if (filtroEscalaMin === 'Todos') return escalas;
    return escalas.filter((e) => (e.ministerio || '').toLowerCase().includes(filtroEscalaMin.toLowerCase()));
  }, [escalas, filtroEscalaMin]);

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
          title="Acesso Restrito — Central de Gestão IBPMCR"
          description="Faça login com sua conta de Pastor, Secretaria ou Líder de Ministério para acessar os módulos autorizados da sua equipe."
          actionLabel="Fazer Login"
          onAction={() => router.replace('/login?next=/admin' as any)}
        />
      </ScreenContainer>
    );
  }

  // Barra exclusiva do SuperAdmin (100% responsiva no celular, sem cortar texto na borda!)
  const renderSuperAdminSimulator = () => {
    if (!isSuperAdmin) return null;
    return (
      <View style={styles.simBar}>
        <View style={styles.simHeaderRow}>
          <View style={styles.simTitleCol}>
            <Badge label="MODO SUPERADMIN" tone="gold" />
            <Text style={styles.simTitle}>Simular visão por cargo ou ministério:</Text>
          </View>
          {isSimulating ? (
            <TouchableOpacity onPress={() => setSimulatedScope(null)} style={styles.simResetBtn}>
              <Text style={styles.simResetText}>Voltar ao Acesso Total</Text>
            </TouchableOpacity>
          ) : null}
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.simChipsScroll}
        >
          {SIMULATOR_SCOPES.map((sc) => {
            const sp = SCOPE_PROFILES[sc];
            const active = effectiveScope === sc;
            return (
              <TouchableOpacity
                key={sc}
                onPress={() => {
                  setSimulatedScope(sc === 'superadmin' ? null : sc);
                  showToast(`Visualizando painel como: ${sp.label}`, 'info');
                }}
                style={[styles.simChip, active && styles.simChipActive]}
              >
                <Text style={[styles.simChipText, active && styles.simChipTextActive]}>
                  {sp.shortLabel}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  if (!isLeaderOrAdmin || effectiveScope === 'membro') {
    return (
      <ScreenContainer maxWidth={isSuperAdmin ? layout.maxWidthAdmin : 560}>
        {renderSuperAdminSimulator()}
        <EmptyState
          icon="shield-checkmark-outline"
          title="Acesso exclusivo para Pastores e Líderes"
          description={
            isSimulating
              ? 'Simulação ativa: Membro Comum da Congregação. Contas comuns são bloqueadas aqui e nunca visualizam dados administrativos, financeiros ou orações sigilosas.'
              : `Você entrou como ${perfil?.nome_completo || user.email} (${perfil?.role || 'membro'}). Apenas contas autorizadas pelo Pastorado podem gerenciar módulos da igreja.`
          }
          actionLabel={isSimulating ? 'Voltar para Visão SuperAdmin' : 'Voltar para o App'}
          onAction={() => (isSimulating ? setSimulatedScope(null) : router.replace('/inicio'))}
        />
      </ScreenContainer>
    );
  }

  async function copiarTexto(txt: string, msgOk: string) {
    try {
      await Clipboard.setStringAsync(txt);
    } catch {
      if (Platform.OS === 'web' && navigator?.clipboard) {
        await navigator.clipboard.writeText(txt).catch(() => {});
      }
    }
    showToast(msgOk, 'success');
  }

  async function copiarListaInscritos() {
    if (inscEventos.length === 0) {
      showToast('Nenhuma inscrição registrada para copiar.', 'info');
      return;
    }
    const txt =
      `📋 *Lista de Inscritos — IBPM Carvalho Ramos (${inscEventos.length})*\n\n` +
      inscEventos.map((ie, idx) => `${idx + 1}. ${ie.nome_membro} — ${ie.telefone || 'sem tel'}`).join('\n');
    await copiarTexto(txt, 'Lista formatada copiada! Cole no WhatsApp da Federação/Sede.');
  }

  async function copiarListaAniversariantes() {
    if (aniversariantes.length === 0) {
      showToast('Nenhum aniversariante cadastrado ainda.', 'info');
      return;
    }
    const txt =
      `🎂 *Aniversariantes IBPMCR (Oração no Altar)*\n\n` +
      aniversariantes
        .map(
          (p) =>
            `• ${p.nome_completo}${p.data_nascimento ? ` — Nasc: ${p.data_nascimento}` : ''}${
              p.data_casamento ? ` | Casamento: ${p.data_casamento}` : ''
            }`
        )
        .join('\n');
    await copiarTexto(txt, 'Lista de aniversariantes copiada para levar ao púlpito!');
  }

  async function alternarCultoAoVivoRapido() {
    const proximo = !cfgAoVivo;
    setCfgAoVivo(proximo);
    const { error } = await supabase.from('configuracoes_igreja').upsert({
      id: 1,
      culto_ao_vivo: proximo,
      atualizado_em: new Date().toISOString(),
    });
    if (error) showToast(error.message, 'error');
    else showToast(proximo ? '🔴 Selo AO VIVO ativado no site e no app!' : 'Selo AO VIVO encerrado.', 'success');
  }

  async function alternarCantinaRapido() {
    const proximo = !cfgCantinaAberta;
    setCfgCantinaAberta(proximo);
    const { error } = await supabase.from('configuracoes_igreja').upsert({
      id: 1,
      cantina_aberta: proximo,
      cantina_departamento: cfgCantinaDepto.trim() || 'Departamento Infantil',
      atualizado_em: new Date().toISOString(),
    });
    if (error) showToast(error.message, 'error');
    else showToast(proximo ? '🍽️ Cantina aberta na tela inicial!' : 'Cantina pausada/fechada.', 'info');
  }

  async function avancarEtapaVisitante(v: any) {
    const atual = v.status_acolhimento || 'novo';
    const idx = VISITANTE_ETAPAS.indexOf(atual as any);
    const proximo = VISITANTE_ETAPAS[(idx + 1) % VISITANTE_ETAPAS.length];
    const { error } = await supabase
      .from('visitantes')
      .update({ status_acolhimento: proximo, acompanhado: proximo !== 'novo' })
      .eq('id', v.id);
    if (error) showToast(error.message, 'error');
    else {
      showToast(`${v.nome} movido para: ${VISITANTE_LABEL[proximo]}`, 'success');
      carregarTudo();
    }
  }

  async function avancarEtapaGabinete(g: any) {
    const atual = g.status || 'pendente';
    const idx = GABINETE_ETAPAS.indexOf(atual as any);
    const proximo = GABINETE_ETAPAS[(idx + 1) % GABINETE_ETAPAS.length];
    const { error } = await supabase.from('gabinete_pedidos').update({ status: proximo }).eq('id', g.id);
    if (error) showToast(error.message, 'error');
    else {
      showToast(`Gabinete de ${g.nome}: ${proximo.toUpperCase()}`, 'success');
      carregarTudo();
    }
  }

  async function avancarEtapaOracao(o: any) {
    const atual = o.status_pastoral || 'novo';
    const idx = ORACAO_ETAPAS.indexOf(atual as any);
    const proximo = ORACAO_ETAPAS[(idx + 1) % ORACAO_ETAPAS.length];
    const { error } = await supabase
      .from('pedidos_oracao')
      .update({ status_pastoral: proximo })
      .eq('id', o.id);
    if (error) showToast(error.message, 'error');
    else {
      showToast(`Pedido atualizado: ${proximo.replace('_', ' ')}`, 'success');
      carregarTudo();
    }
  }

  async function atualizarCargoMembro(
    membroId: string,
    nome: string,
    role: 'admin' | 'lider' | 'membro',
    ministerio: string
  ) {
    const { error } = await supabase
      .from('perfis')
      .update({ role, ministerio })
      .eq('id', membroId);
    if (error) showToast(`Erro ao alterar permissão: ${error.message}`, 'error');
    else {
      showToast(`Permissão de ${nome} atualizada para ${ministerio}!`, 'success');
      carregarTudo();
    }
  }

  async function registrarCheckinKidsRecepcao() {
    if (!kidNome.trim() || !kidResp.trim()) {
      showToast('Preencha o nome da criança e do responsável.', 'error');
      return;
    }
    const codigo = `CR-${Math.floor(1000 + Math.random() * 9000)}`;
    const { error } = await supabase.from('checkin_kids').insert({
      codigo_seguranca: codigo,
      nome_crianca: kidNome.trim(),
      turma: kidTurma.trim() || 'Salinha Kids',
      responsavel_nome: kidResp.trim(),
      responsavel_whatsapp: kidZap.trim() || 'Não informado',
      alergias: kidAlergia.trim() || 'Nenhuma alergia',
      status: 'presente',
    });
    if (error) showToast(error.message, 'error');
    else {
      setKidNome('');
      setKidResp('');
      setKidZap('');
      setKidAlergia('');
      showToast(`Check-in confirmado! Código de segurança: ${codigo}`, 'success');
      carregarTudo();
    }
  }

  async function darBaixaKid(id: string, atual: string) {
    const proximo = atual === 'presente' ? 'retirado' : 'presente';
    const { error } = await supabase.from('checkin_kids').update({ status: proximo }).eq('id', id);
    if (error) showToast(error.message, 'error');
    else {
      showToast(proximo === 'retirado' ? 'Retirada segura confirmada!' : 'Criança reativada na sala.', 'success');
      carregarTudo();
    }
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

  function extrairYoutubeIdAdmin(raw: string): string {
    const s = (raw || '').trim();
    if (!s) return '';
    if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
    const m = s.match(/(?:v=|youtu\.be\/|embed\/|live\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : s;
  }

  async function salvarLouvor() {
    if (!lvTitulo.trim() || !lvLetra.trim()) {
      showToast('Preencha pelo menos o título do louvor e a letra completa.', 'error');
      return;
    }
    setSavingLouvor(true);
    const payload = {
      titulo: lvTitulo.trim(),
      artista: lvArtista.trim() || 'Ministério de Louvor IBPMCR',
      video_id: extrairYoutubeIdAdmin(lvVideo),
      categoria: lvCat,
      versiculo: lvVersiculo.trim(),
      letra_completa: lvLetra.trim(),
      ativo: true,
    };

    const { error } = lvEditId
      ? await supabase.from('louvores').update(payload).eq('id', lvEditId)
      : await supabase.from('louvores').insert(payload);

    setSavingLouvor(false);
    if (error) {
      if (error.message.includes('does not exist') || error.code === '42P01') {
        showToast('Rode o arquivo supabase_v3_7_louvores.sql no SQL Editor do Supabase para ativar a tabela louvores.', 'error');
      } else {
        showToast(`Erro ao salvar louvor: ${error.message}`, 'error');
      }
      return;
    }
    showToast(lvEditId ? 'Louvor atualizado ao vivo no app!' : 'Novo louvor publicado ao vivo no app!', 'success');
    setLvEditId(null);
    setLvTitulo('');
    setLvArtista('');
    setLvVideo('');
    setLvVersiculo('');
    setLvLetra('');
    carregarTudo();
  }

  async function excluirLouvor(id: string) {
    const { error } = await supabase.from('louvores').delete().eq('id', id);
    if (error) showToast(`Erro ao excluir: ${error.message}`, 'error');
    else {
      showToast('Louvor removido do repertório.', 'info');
      carregarTudo();
    }
  }

  // ---- NOTIFICAÇÕES PUSH REAIS (EXPO PUSH) ----
  async function dispararPushAdmin(override?: {
    titulo: string;
    mensagem: string;
    segmento: PushSegment;
    rota: string;
  }) {
    const titulo = (override?.titulo ?? pushTitulo).trim();
    const mensagem = (override?.mensagem ?? pushMensagem).trim();
    const segmento = override?.segmento ?? pushSegmento;
    const rota = override?.rota ?? pushRota;

    if (!titulo || !mensagem) {
      showToast('Preencha título e mensagem do alerta Push.', 'error');
      return;
    }

    setEnviandoPush(true);
    const res = await enviarPushEmMassa({
      titulo,
      mensagem,
      segmento,
      rota,
      autorNome: perfil?.nome_completo || user?.email || 'Pastorado IBPMCR',
    });
    setEnviandoPush(false);
    showToast(res.message, res.ok ? 'success' : 'error');
    if (res.ok && !override) {
      setPushTitulo('');
      setPushMensagem('');
    }
    carregarTudo();
  }

  // ---- FECHAMENTO DA CANTINA / LOJINHA EM 1 CLIQUE (PDF + WHATSAPP TESOURARIA) ----
  function construirResumoCaixa(origem: OrigemFechamento) {
    return montarResumoFechamento({
      origem,
      pedidosCantina: cantinaPedidos,
      pedidosLoja: lojaPedidos,
      destinoRenda:
        origem === 'loja'
          ? lojaDestino || 'Obra da Igreja / Lojinha & Bazar'
          : origem === 'consolidado'
            ? `${cfgCantinaDepto || 'Cantina'} + Lojinha/Bazar`
            : cfgCantinaDepto || 'Departamento Infantil',
      responsavel: perfil?.nome_completo || user?.email || 'Equipe IBPMCR',
      observacoes: fechamentoObs,
    });
  }

  async function executarFechamentoWhatsApp(origem: OrigemFechamento) {
    const resumo = construirResumoCaixa(origem);
    await enviarFechamentoWhatsApp(resumo);
    showToast('Resumo de fechamento aberto no WhatsApp para o Tesoureiro!', 'success');
  }

  async function executarFechamentoPdf(origem: OrigemFechamento) {
    setGerandoPdf(true);
    const resumo = construirResumoCaixa(origem);
    const res = await exportarPdfFechamento(resumo);
    setGerandoPdf(false);
    showToast(res.message, res.ok ? 'success' : 'error');
  }

  async function executarSalvarFechamento(origem: OrigemFechamento) {
    setSalvandoFechamento(true);
    const resumo = construirResumoCaixa(origem);
    const res = await registrarFechamentoSupabase(resumo);
    setSalvandoFechamento(false);
    if (!res.ok) {
      showToast(
        `Execute o SQL supabase_v3_8_push_tesouraria.sql no Supabase (${res.error || 'tabela ausente'}).`,
        'error'
      );
      return;
    }
    showToast('Fechamento registrado no histórico oficial da tesouraria!', 'success');
    setFechamentoObs('');
    carregarTudo();
  }

  const allTabDefs: Record<AdminTab, { label: string; icon: AppIconName }> = {
    overview: { label: 'Visão Geral', icon: 'stats-chart-outline' },
    culto: { label: cfgAoVivo ? 'Culto (Ao Vivo)' : 'Culto & Live', icon: 'videocam-outline' },
    push: { label: `Notificações (${pushTokensCount})`, icon: 'notifications-outline' },
    louvores: { label: `Louvores (${louvoresLista.length})`, icon: 'musical-notes-outline' },
    oracao: { label: `Orações (${oracoes.length + gabinetes.length})`, icon: 'lock-closed-outline' },
    pessoas: { label: `Pessoas (${visitantes.length + aniversariantes.length})`, icon: 'people-outline' },
    avisos: { label: `Avisos (${avisos.length + eventos.length})`, icon: 'megaphone-outline' },
    cantina: { label: `Cantina (${cantinaPedidos.length})`, icon: 'fast-food-outline' },
    loja: { label: `Lojinha (${lojaPedidos.length})`, icon: 'storefront-outline' },
    kids: { label: `Kids (${kidsPresentes.length})`, icon: 'happy-outline' },
    celulas: { label: `RCAs (${celulas.length})`, icon: 'heart-outline' },
    escalas: { label: `Escalas (${escalas.length})`, icon: 'clipboard-outline' },
    equipe: { label: `Equipe (${perfisLista.length})`, icon: 'shield-checkmark-outline' },
  };

  const tabs = scopeProfile.allowedTabs.map((key) => ({
    key,
    label: allTabDefs[key].label,
    icon: allTabDefs[key].icon,
  }));

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* PADRÃO ÚNICO OPÇÃO A: UNDERLINE TABS HORIZONTAL DESLIZÁVEL NO TOPO (LIBERA ~250PX NO CELULAR!) */}
      <UnderlineTabs<AdminTab>
        items={tabs}
        activeKey={tab}
        onChange={setTab}
        scrollable
      />

      <ScreenContainer maxWidth={layout.maxWidthAdmin}>
        {/* BARRA EXCLUSIVA SUPERADMIN: SIMULADOR DE VISÃO POR CARGO/MINISTÉRIO */}
        {renderSuperAdminSimulator()}

        {/* HERO DE COMANDO PERSONALIZADO POR CARGO */}
        <View style={styles.adminHero}>
          <View style={styles.adminHeroTextCol}>
            <View style={styles.rowInline}>
              <Badge label={scopeProfile.label} tone={scopeProfile.badgeTone} />
              {isSimulating ? <Badge label="SIMULAÇÃO ATIVA" tone="red" /> : null}
            </View>
            <Text style={styles.heroTitle}>Central de Gestão IBPMCR</Text>
            <Text style={styles.heroSub}>
              {isSimulating
                ? `Simulando como ${scopeProfile.label} (sua conta real: ${perfil?.nome_completo})`
                : `Logado como ${perfil?.nome_completo} • ${scopeProfile.roleSummary}`}
            </Text>
          </View>
          <View style={styles.adminHeroActions}>
            <Button label="Atualizar" icon="refresh" variant="white" onPress={carregarTudo} />
            <Button
              label="Ir ao App"
              icon="home-outline"
              variant="primary"
              onPress={() => router.push('/inicio')}
            />
          </View>
        </View>

      {/* =====================================================================
          ABA 1 — VISÃO GERAL (COCKPIT DE COMANDO PERSONALIZADO POR CARGO)
         ===================================================================== */}
      {tab === 'overview' ? (
        <View style={{ gap: spacing.lg }}>
          {/* KPIs ADAPTADOS AO MINISTÉRIO */}
          <View style={styles.kpiGrid}>
            {scopeProfile.canManageVisitors ? (
              <TouchableOpacity style={styles.kpiCard} onPress={() => setTab('pessoas')}>
                <Text style={styles.kpiOverline}>ACOLHIMENTO 48H</Text>
                <Text style={[styles.kpiValue, visitantesNovos > 0 && { color: colors.heartRed }]}>
                  {visitantesNovos}
                </Text>
                <Text style={styles.sub}>
                  {visitantesNovos === 1 ? 'visitante aguardando contato' : 'visitantes aguardando contato'}
                </Text>
              </TouchableOpacity>
            ) : null}

            {scopeProfile.canViewConfidentialPrayer ? (
              <TouchableOpacity style={styles.kpiCard} onPress={() => setTab('oracao')}>
                <Text style={styles.kpiOverline}>SIGILO PASTORAL</Text>
                <Text style={[styles.kpiValue, { color: colors.heartRed }]}>
                  {oracoesSigilosas.length + gabinetes.filter((g) => g.status !== 'atendido').length}
                </Text>
                <Text style={styles.sub}>
                  {oracoesSigilosas.length} orações sigilosas • {gabinetes.length} gabinetes
                </Text>
              </TouchableOpacity>
            ) : null}

            {scopeProfile.canManageKids ? (
              <TouchableOpacity style={styles.kpiCard} onPress={() => setTab('kids')}>
                <Text style={styles.kpiOverline}>SALINHA KIDS AGORA</Text>
                <Text style={styles.kpiValue}>{kidsPresentes.length}</Text>
                <Text style={[styles.sub, kidsComAlergia > 0 && { color: colors.heartRed, fontWeight: '700' }]}>
                  {kidsComAlergia > 0 ? `⚠️ ${kidsComAlergia} alerta(s) de alergia` : 'Check-in seguro ativo'}
                </Text>
              </TouchableOpacity>
            ) : null}

            {scopeProfile.canToggleCantina || scopeProfile.canManageStore ? (
              <TouchableOpacity
                style={styles.kpiCard}
                onPress={() => setTab(scopeProfile.canToggleCantina ? 'cantina' : 'loja')}
              >
                <Text style={styles.kpiOverline}>CAIXA CANTINA + LOJINHA</Text>
                <Text style={[styles.kpiValue, { color: '#15803D' }]}>
                  R$ {(totalCaixaCantina + totalCaixaLoja).toFixed(2)}
                </Text>
                <Text style={styles.sub}>
                  {cantinaPedidos.length} cantina • {lojaPedidos.length} lojinha/bazar
                </Text>
              </TouchableOpacity>
            ) : null}

            {scopeProfile.canManageBirthdays ? (
              <TouchableOpacity style={styles.kpiCard} onPress={() => setTab('pessoas')}>
                <Text style={styles.kpiOverline}>ANIVERSÁRIOS NO ALTAR</Text>
                <Text style={styles.kpiValue}>{aniversariantes.length}</Text>
                <Text style={styles.sub}>membros com datas cadastradas</Text>
              </TouchableOpacity>
            ) : null}

            {scopeProfile.canToggleLive ? (
              <TouchableOpacity style={styles.kpiCard} onPress={() => setTab('culto')}>
                <Text style={styles.kpiOverline}>TRANSMISSÃO AO VIVO</Text>
                <Text style={[styles.kpiValue, { color: cfgAoVivo ? colors.heartRed : colors.navy }]}>
                  {cfgAoVivo ? 'AO VIVO' : 'OFFLINE'}
                </Text>
                <Text style={styles.sub}>{cfgTituloCulto}</Text>
              </TouchableOpacity>
            ) : null}

            {scopeProfile.allowedTabs.includes('celulas') ? (
              <TouchableOpacity style={styles.kpiCard} onPress={() => setTab('celulas')}>
                <Text style={styles.kpiOverline}>RCAs ATIVAS</Text>
                <Text style={styles.kpiValue}>{celulas.length}</Text>
                <Text style={styles.sub}>grupos nos bairros</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.twoCol}>
            {/* AÇÕES RÁPIDAS DE DOMINGO (30 SEGUNDOS) */}
            <Card style={styles.colCard}>
              <Badge label="Operação Rápida (1 Toque)" tone="gold" />
              <Text style={styles.cardTitle}>Ações de Domingo do Seu Ministério</Text>
              <Text style={styles.sub}>
                Padrão de excelência (Planning Center / Life.Church): tarefas de culto em 1 toque sem abrir formulários complexos.
              </Text>
              <View style={styles.quickActionsCol}>
                {scopeProfile.canToggleLive ? (
                  <Button
                    label={cfgAoVivo ? 'Encerrar Selo AO VIVO agora' : 'Ativar Selo AO VIVO (YouTube)'}
                    icon={cfgAoVivo ? 'close' : 'videocam-outline'}
                    variant={cfgAoVivo ? 'outline' : 'primary'}
                    onPress={alternarCultoAoVivoRapido}
                  />
                ) : null}
                {scopeProfile.canToggleCantina ? (
                  <Button
                    label={cfgCantinaAberta ? 'Fechar Cantina na Home' : 'Abrir Cantina na Home'}
                    icon="restaurant-outline"
                    variant={cfgCantinaAberta ? 'outline' : 'navy'}
                    onPress={alternarCantinaRapido}
                  />
                ) : null}
                {scopeProfile.canManageKids ? (
                  <View style={styles.rowInline}>
                    <Button
                      label="Recepção QR Kids"
                      icon="qr-code-outline"
                      variant="navy"
                      onPress={() => router.push('/checkin-kids')}
                      style={{ flex: 1 }}
                    />
                    <Button
                      label="Modo Professora"
                      icon="school-outline"
                      variant="outline"
                      onPress={() => router.push('/jogos')}
                      style={{ flex: 1 }}
                    />
                  </View>
                ) : null}
                {scopeProfile.canToggleLive ? (
                  <View style={styles.rowInline}>
                    <Button
                      label="Modo Culto"
                      icon="flame"
                      variant="outline"
                      onPress={() => router.push('/modo-culto')}
                      style={{ flex: 1 }}
                    />
                    <Button
                      label="Letras do Louvor"
                      icon="musical-notes-outline"
                      variant="outline"
                      onPress={() => router.push('/louvor')}
                      style={{ flex: 1 }}
                    />
                  </View>
                ) : null}
                {scopeProfile.canManageTeam ? (
                  <Button
                    label="Gerenciar Equipe & Permissões"
                    icon="people-outline"
                    variant="navy"
                    onPress={() => setTab('equipe')}
                  />
                ) : null}
                {scopeProfile.canManageStore ? (
                  <Button
                    label="Ver Vitrine da Lojinha & Bazar"
                    icon="bag-handle-outline"
                    variant="outline"
                    onPress={() => router.push('/loja')}
                  />
                ) : null}
              </View>
            </Card>

            {/* GOVERNANÇA, ESCOPO & LGPD */}
            <Card style={styles.colCard}>
              <Badge label="Governança & LGPD (Menor Privilégio)" tone={scopeProfile.badgeTone} />
              <Text style={styles.cardTitle}>Escopo de Acesso — {scopeProfile.shortLabel}</Text>
              <Text style={styles.sub}>{scopeProfile.lgpdNote}</Text>
              <View style={styles.scopeChecklist}>
                <Text style={styles.itemTitle}>Módulos liberados nesta conta:</Text>
                <View style={styles.chipsList}>
                  {tabs.map((t) => (
                    <Badge key={t.key} label={t.label} tone="blue" />
                  ))}
                </View>
                <View style={styles.shieldBox}>
                  <AppIcon
                    name={scopeProfile.canViewConfidentialPrayer ? 'shield-checkmark-outline' : 'lock-closed-outline'}
                    size={18}
                    color={scopeProfile.canViewConfidentialPrayer ? '#15803D' : colors.heartRed}
                  />
                  <Text style={[styles.sub, { flex: 1 }]}>
                    {scopeProfile.canViewConfidentialPrayer
                      ? 'Sigilo Pastoral (Refúgio Silencioso & Gabinete) e Gestão de Equipe estão LIBERADOS para este perfil.'
                      : 'Sigilo Pastoral (Refúgio Silencioso & Gabinete) e Gestão de Equipe estão BLINDADOS no banco de dados (acesso restrito aos Pastores).'}
                  </Text>
                </View>
              </View>
            </Card>
          </View>
        </View>
      ) : null}

      {/* =====================================================================
          ABA SALINHA KIDS (PADRÃO PLANNING CENTER CHECK-INS)
         ===================================================================== */}
      {tab === 'kids' && scopeProfile.canManageKids ? (
        <View style={styles.twoCol}>
          <Card style={styles.colCard}>
            <Badge label="Recepção Salinha Kids" tone="gold" />
            <Text style={styles.cardTitle}>Check-in Seguro na Porta da Salinha</Text>
            <Text style={styles.sub}>
              Gera código único (CR-XXXX) e destaca alergias em vermelho para todas as professoras.
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Nome e idade da criança (Ex: Laura • 4 anos)"
              value={kidNome}
              onChangeText={setKidNome}
            />
            <TextInput
              style={styles.input}
              placeholder="Turma (Ex: Maternal 3-5 anos / Primários 6-10)"
              value={kidTurma}
              onChangeText={setKidTurma}
            />
            <View style={styles.rowInline}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Nome do Responsável"
                value={kidResp}
                onChangeText={setKidResp}
              />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="WhatsApp (21...)"
                value={kidZap}
                onChangeText={setKidZap}
              />
            </View>
            <TextInput
              style={styles.input}
              placeholder="Alergias ou cuidados (Ex: Intolerância à lactose / Nenhuma)"
              value={kidAlergia}
              onChangeText={setKidAlergia}
            />
            <Button
              label="Registrar Entrada & Gerar Código"
              icon="shield-checkmark-outline"
              variant="primary"
              onPress={registrarCheckinKidsRecepcao}
            />
            <View style={styles.rowInline}>
              <Button
                label="Abrir Tela QR Pais"
                icon="qr-code-outline"
                variant="outline"
                onPress={() => router.push('/checkin-kids')}
                style={{ flex: 1 }}
              />
              <Button
                label="Modo Professora (Jogos)"
                icon="game-controller-outline"
                variant="navy"
                onPress={() => router.push('/jogos')}
                style={{ flex: 1 }}
              />
            </View>
          </Card>

          <Card style={styles.colCard}>
            <View style={styles.rowInline}>
              <Text style={styles.cardTitle}>Crianças na Salinha ({kidsPresentes.length} presentes)</Text>
              {kidsComAlergia > 0 ? <Badge label={`⚠️ ${kidsComAlergia} Alergia(s)`} tone="red" /> : null}
            </View>
            <View style={styles.listGap}>
              {checkinsKids.length === 0 ? (
                <Text style={styles.sub}>Nenhum check-in registrado neste culto ainda.</Text>
              ) : (
                checkinsKids.map((k) => {
                  const temAlergia =
                    k.alergias && !String(k.alergias).toLowerCase().includes('nenhuma');
                  return (
                    <View
                      key={k.id}
                      style={[
                        styles.itemRow,
                        temAlergia && k.status === 'presente' && { borderColor: colors.heartRed, backgroundColor: '#FFF5F5' },
                      ]}
                    >
                      <View style={{ flex: 1, gap: 3 }}>
                        <View style={styles.rowInline}>
                          <Badge label={k.codigo_seguranca} tone={k.status === 'presente' ? 'gold' : 'green'} />
                          <Text style={styles.itemTitle}>{k.nome_crianca}</Text>
                        </View>
                        <Text style={styles.sub}>
                          {k.turma} • Resp.: {k.responsavel_nome} ({k.responsavel_whatsapp})
                        </Text>
                        {temAlergia ? (
                          <Text style={[styles.sub, { color: colors.heartRed, fontWeight: '700' }]}>
                            ⚠️ ALERGIA / CUIDADO: {k.alergias}
                          </Text>
                        ) : null}
                      </View>
                      <Button
                        label={k.status === 'presente' ? 'Dar Baixa' : 'Retirado'}
                        variant={k.status === 'presente' ? 'navy' : 'outline'}
                        onPress={() => darBaixaKid(k.id, k.status)}
                        style={{ minHeight: 34, paddingVertical: 4, paddingHorizontal: 10 }}
                      />
                    </View>
                  );
                })
              )}
            </View>
          </Card>
        </View>
      ) : null}

      {/* =====================================================================
          ABA CANTINA
         ===================================================================== */}
      {tab === 'cantina' && scopeProfile.canToggleCantina ? (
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

            {/* FECHAMENTO EM 1 CLIQUE — TESOURARIA (PDF + WHATSAPP) */}
            <View
              style={{
                marginTop: spacing.md,
                paddingTop: spacing.md,
                borderTopWidth: 1,
                borderTopColor: colors.border,
                gap: spacing.sm,
              }}
            >
              <View style={styles.rowInline}>
                <Badge label="Prestação de Contas • 1 Clique" tone="gold" />
                <Text style={styles.sub}>
                  Consolidado: R$ {(totalCaixaCantina + totalCaixaLoja).toFixed(2)}
                </Text>
              </View>
              <Text style={styles.cardTitle}>Fechamento pro Tesoureiro (PDF &amp; WhatsApp)</Text>
              <Text style={styles.sub}>
                Gera o relatório pronto com quantidade por combo, total em PIX/Dinheiro, destino da renda ({cfgCantinaDepto}) e campos de assinatura.
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Observação do fechamento (opcional — ex: Culto Domingo Noite)"
                value={fechamentoObs}
                onChangeText={setFechamentoObs}
              />
              <View style={styles.rowInline}>
                <Button
                  label="WhatsApp Tesoureiro (Cantina)"
                  icon="logo-whatsapp"
                  variant="whatsapp"
                  onPress={() => executarFechamentoWhatsApp('cantina')}
                  style={{ flex: 1, minWidth: 160 }}
                />
                <Button
                  label="Gerar PDF (Cantina)"
                  icon="document-text-outline"
                  variant="navy"
                  loading={gerandoPdf}
                  onPress={() => executarFechamentoPdf('cantina')}
                  style={{ flex: 1, minWidth: 150 }}
                />
              </View>
              <View style={styles.rowInline}>
                <Button
                  label="PDF Consolidado (Cantina + Lojinha)"
                  icon="layers-outline"
                  variant="outline"
                  loading={gerandoPdf}
                  onPress={() => executarFechamentoPdf('consolidado')}
                  style={{ flex: 1, minWidth: 170 }}
                />
                <Button
                  label="Salvar no Histórico"
                  icon="checkmark-done-outline"
                  variant="primary"
                  loading={salvandoFechamento}
                  onPress={() => executarSalvarFechamento('cantina')}
                  style={{ flex: 1, minWidth: 145 }}
                />
              </View>

              {fechamentosLista.length > 0 ? (
                <View style={{ gap: 6, marginTop: 4 }}>
                  <Text style={[styles.sub, { fontWeight: '700', color: colors.textPrimary }]}>
                    Últimos Fechamentos Registrados ({fechamentosLista.length})
                  </Text>
                  {fechamentosLista.slice(0, 4).map((fc) => (
                    <View key={fc.id} style={styles.itemRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.itemTitle}>
                          {String(fc.origem || 'cantina').toUpperCase()} • R$ {Number(fc.total_valor || 0).toFixed(2)}
                        </Text>
                        <Text style={styles.sub}>
                          {fc.data_referencia} • {fc.qtd_pedidos} pedido(s) • {fc.destino_renda}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          </Card>
        </View>
      ) : null}

      {/* =====================================================================
          ABA LOJINHA, EBD & BAZAR SOLIDÁRIO
         ===================================================================== */}
      {tab === 'loja' && scopeProfile.canManageStore ? (
        <View style={styles.twoCol}>
          <Card style={styles.colCard}>
            <Text style={styles.cardTitle}>Cadastrar Item — Lojinha, EBD &amp; Bazar</Text>
            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
              {(
                [
                  { id: 'camisa', label: '👕 Camisa' },
                  { id: 'ebd', label: '📚 EBD / Livro' },
                  { id: 'bazar', label: '💛 Bazar Solidário' },
                ] as const
              ).map((c) => (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => {
                    setLojaCat(c.id);
                    if (c.id === 'bazar') setLojaUnica(true);
                  }}
                  style={[styles.tabPill, lojaCat === c.id && styles.tabPillActive]}
                >
                  <Text style={[styles.tabPillText, lojaCat === c.id && styles.tabPillTextActive]}>
                    {c.label}
                  </Text>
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
                      R$ {Number(it.preco).toFixed(2)} • {String(it.categoria || '').toUpperCase()} •{' '}
                      {it.esgotado ? 'VENDIDO / ESGOTADO' : 'Disponível'}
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

            {/* FECHAMENTO DA LOJINHA & BAZAR EM 1 CLIQUE */}
            <View
              style={{
                marginTop: spacing.md,
                paddingTop: spacing.md,
                borderTopWidth: 1,
                borderTopColor: colors.border,
                gap: spacing.sm,
              }}
            >
              <Badge label="Fechamento Lojinha & Bazar • 1 Clique" tone="gold" />
              <Text style={styles.cardTitle}>Enviar Prestação de Contas ao Tesoureiro</Text>
              <View style={styles.rowInline}>
                <Button
                  label="WhatsApp Tesoureiro (Lojinha)"
                  icon="logo-whatsapp"
                  variant="whatsapp"
                  onPress={() => executarFechamentoWhatsApp('loja')}
                  style={{ flex: 1, minWidth: 165 }}
                />
                <Button
                  label="Gerar PDF (Lojinha)"
                  icon="document-text-outline"
                  variant="navy"
                  loading={gerandoPdf}
                  onPress={() => executarFechamentoPdf('loja')}
                  style={{ flex: 1, minWidth: 145 }}
                />
              </View>
              <View style={styles.rowInline}>
                <Button
                  label="WhatsApp Consolidado (Cantina + Lojinha)"
                  icon="share-social-outline"
                  variant="outline"
                  onPress={() => executarFechamentoWhatsApp('consolidado')}
                  style={{ flex: 1, minWidth: 175 }}
                />
                <Button
                  label="Registrar Fechamento"
                  icon="checkmark-done-outline"
                  variant="primary"
                  loading={salvandoFechamento}
                  onPress={() => executarSalvarFechamento('loja')}
                  style={{ flex: 1, minWidth: 145 }}
                />
              </View>
            </View>
          </Card>
        </View>
      ) : null}

      {/* =====================================================================
          ABA AVISOS & AGENDA
         ===================================================================== */}
      {tab === 'avisos' && scopeProfile.canManageAvisos ? (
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
            <TextInput
              style={styles.input}
              placeholder="Título (Ex: Batismo no Centro de Comunhão)"
              value={evTitulo}
              onChangeText={setEvTitulo}
            />
            <TextInput
              style={styles.input}
              placeholder="Data e hora (Ex: Domingo • 09:00)"
              value={evData}
              onChangeText={setEvData}
            />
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

      {/* =====================================================================
          ABA CULTO AO VIVO, ALERTA URGENTE & DEVOCIONAL
         ===================================================================== */}
      {tab === 'culto' && scopeProfile.canToggleLive ? (
        <Card>
          <Badge label="Operação Culto & Transmissão" tone="red" />
          <Text style={styles.cardTitle}>Culto Ao Vivo, Alerta Urgente &amp; Devocional</Text>
          <TouchableOpacity onPress={() => setCfgAoVivo(!cfgAoVivo)} style={styles.checkRow}>
            <AppIcon name={cfgAoVivo ? 'checkbox' : 'square-outline'} size={20} color={colors.heartRed} />
            <Text style={styles.itemTitle}>Culto está AO VIVO agora (ativa selo vermelho no site e no app)</Text>
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            placeholder="Alerta Urgente no topo (Ex: Chuva forte — Culto às 18h30 / deixe vazio para ocultar)"
            value={cfgAlertaUrgente}
            onChangeText={setCfgAlertaUrgente}
          />
          <TextInput style={styles.input} placeholder="Título do culto destaque" value={cfgTituloCulto} onChangeText={setCfgTituloCulto} />
          <TextInput style={styles.input} placeholder="Link do YouTube (@ibpmcr ou link da live)" value={cfgLinkYoutube} onChangeText={setCfgLinkYoutube} />
          <TextInput
            style={[styles.input, { minHeight: 72 }]}
            placeholder="Texto do Versículo do Dia"
            multiline
            value={cfgVersiculoTexto}
            onChangeText={setCfgVersiculoTexto}
          />
          <TextInput style={styles.input} placeholder="Referência Bíblica" value={cfgVersiculoRef} onChangeText={setCfgVersiculoRef} />
          <TextInput
            style={[styles.input, { minHeight: 72 }]}
            placeholder="Reflexão pastoral do dia"
            multiline
            value={cfgReflexao}
            onChangeText={setCfgReflexao}
          />
          <View style={styles.rowInline}>
            <Button
              label="Salvar Configurações do Culto"
              icon="checkmark-done"
              variant="primary"
              onPress={salvarConfiguracoes}
              style={{ flex: 1, minWidth: 180 }}
            />
            {scopeProfile.canSendPush ? (
              <Button
                label="Notificar Igreja via Push (AO VIVO)"
                icon="notifications-outline"
                variant="navy"
                loading={enviandoPush}
                onPress={() =>
                  dispararPushAdmin({
                    titulo: `${cfgTituloCulto || 'Culto IBPMCR'} está AO VIVO!`,
                    mensagem: 'Toque agora para acompanhar a transmissão, ler a Bíblia e adorar conosco.',
                    segmento: 'culto',
                    rota: '/videos',
                  })
                }
                style={{ flex: 1, minWidth: 180 }}
              />
            ) : null}
          </View>
        </Card>
      ) : null}

      {/* =====================================================================
          ABA NOTIFICAÇÕES PUSH REAIS NO CELULAR (EXPO PUSH)
         ===================================================================== */}
      {tab === 'push' && scopeProfile.canSendPush ? (
        <View style={styles.twoCol}>
          <Card style={styles.colCard}>
            <View style={styles.rowInline}>
              <Badge label="Expo Push • Celular dos Membros" tone="red" />
              <Badge label={`${pushTokensCount} aparelho(s) ativo(s)`} tone="green" />
            </View>
            <Text style={styles.cardTitle}>Disparar Notificação Push</Text>
            <Text style={styles.sub}>
              Envie alertas diretos para a tela bloqueada dos celulares da igreja. Toque em um modelo pronto abaixo ou escreva uma mensagem livre.
            </Text>

            {/* 4 Presets Pastorais em 1 Clique */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {(
                [
                  {
                    label: 'Culto AO VIVO',
                    titulo: 'IBPMCR está AO VIVO agora!',
                    mensagem: 'Começou o culto na IBPM Carvalho Ramos. Toque para assistir com a Bíblia aberta!',
                    segmento: 'culto' as PushSegment,
                    rota: '/videos',
                  },
                  {
                    label: 'Quarta Profética 19h30',
                    titulo: 'Hoje tem Quarta Profética às 19h30',
                    mensagem: 'Venha buscar a presença de Deus conosco em Campo Grande ou acompanhe pelo app.',
                    segmento: 'culto' as PushSegment,
                    rota: '/modo-culto',
                  },
                  {
                    label: 'Escalas Publicadas',
                    titulo: 'Escala de Ministério atualizada',
                    mensagem: 'Confira sua escala no app da IBPMCR e confirme presença em 1 toque.',
                    segmento: 'escalas' as PushSegment,
                    rota: '/escalas',
                  },
                  {
                    label: 'Aniversariantes',
                    titulo: 'Parabéns aos aniversariantes da semana!',
                    mensagem: 'A igreja ora e celebra a sua vida neste domingo no altar. Deus te abençoe!',
                    segmento: 'aniversario' as PushSegment,
                    rota: '/inicio',
                  },
                ]
              ).map((preset) => (
                <TouchableOpacity
                  key={preset.label}
                  onPress={() => {
                    setPushTitulo(preset.titulo);
                    setPushMensagem(preset.mensagem);
                    setPushSegmento(preset.segmento);
                    setPushRota(preset.rota);
                  }}
                  style={styles.tabPill}
                >
                  <Text style={styles.tabPillText}>{preset.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.input}
              placeholder="Título do alerta (ex: Culto de Santa Ceia hoje às 18h)"
              value={pushTitulo}
              onChangeText={setPushTitulo}
            />
            <TextInput
              style={[styles.input, { minHeight: 84, textAlignVertical: 'top' }]}
              placeholder="Mensagem exibida na notificação do celular..."
              value={pushMensagem}
              onChangeText={setPushMensagem}
              multiline
            />

            <Text style={[styles.sub, { fontWeight: '700', color: colors.textPrimary }]}>
              Público-alvo (respeita as preferências do membro):
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {(
                [
                  { id: 'todos', label: 'Toda a Igreja' },
                  { id: 'culto', label: 'Culto ao Vivo' },
                  { id: 'avisos', label: 'Avisos & Eventos' },
                  { id: 'escalas', label: 'Voluntários / Escalas' },
                  { id: 'aniversario', label: 'Aniversariantes' },
                ] as Array<{ id: PushSegment; label: string }>
              ).map((seg) => (
                <TouchableOpacity
                  key={seg.id}
                  onPress={() => setPushSegmento(seg.id)}
                  style={[styles.tabPill, pushSegmento === seg.id && styles.tabPillActive]}
                >
                  <Text style={[styles.tabPillText, pushSegmento === seg.id && styles.tabPillTextActive]}>
                    {seg.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.sub, { fontWeight: '700', color: colors.textPrimary }]}>
              Tela que abre quando o irmão tocar no alerta:
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {[
                { rota: '/inicio', label: 'Início' },
                { rota: '/videos', label: 'Cultos (Live)' },
                { rota: '/modo-culto', label: 'Modo Culto' },
                { rota: '/cantina', label: 'Cantina' },
                { rota: '/escalas', label: 'Escalas' },
                { rota: '/agenda-igreja', label: 'Agenda' },
              ].map((dest) => (
                <TouchableOpacity
                  key={dest.rota}
                  onPress={() => setPushRota(dest.rota)}
                  style={[styles.tabPill, pushRota === dest.rota && styles.tabPillActive]}
                >
                  <Text style={[styles.tabPillText, pushRota === dest.rota && styles.tabPillTextActive]}>
                    {dest.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.rowInline}>
              <Button
                label="Disparar Push no Celular"
                icon="notifications-outline"
                variant="primary"
                loading={enviandoPush}
                onPress={() => dispararPushAdmin()}
                style={{ flex: 1, minWidth: 165 }}
              />
              <Button
                label="Mandar no WhatsApp"
                icon="logo-whatsapp"
                variant="whatsapp"
                onPress={() => {
                  const txt = `*${pushTitulo || 'Aviso IBPM Carvalho Ramos'}*\n\n${pushMensagem || 'Confira as novidades no aplicativo da igreja!'}\n\nhttps://app-ibpmcr.vercel.app${pushRota}`;
                  Linking.openURL(buildWhatsAppUrl(CHURCH_INFO.whatsappSecretaria, txt));
                }}
                style={{ flex: 1, minWidth: 155 }}
              />
            </View>
          </Card>

          <Card style={styles.colCard}>
            <Text style={styles.cardTitle}>
              Histórico de Notificações ({pushHistorico.length})
            </Text>
            <Text style={styles.sub}>
              Cada membro ativa o recebimento na aba Membro → Alertas da Igreja no Celular. Os lembretes semanais de Domingo (17h40) e Quarta (19h10) funcionam automaticamente no aparelho.
            </Text>
            <View style={styles.listGap}>
              {pushHistorico.length === 0 ? (
                <EmptyState
                  icon="notifications-outline"
                  title="Nenhum disparo registrado ainda"
                  description="Use um modelo pronto ao lado ou escreva um aviso para notificar os celulares cadastrados."
                />
              ) : (
                pushHistorico.map((h) => (
                  <View key={h.id} style={styles.itemRow}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={styles.itemTitle}>{h.titulo}</Text>
                      <Text style={styles.sub}>{h.mensagem}</Text>
                      <Text style={[styles.sub, { fontSize: 11.5 }]}>
                        Segmento: {h.segmento} • Entregues: {h.total_enviados}/{h.total_destinatarios} • Por {h.autor_nome}
                      </Text>
                    </View>
                  </View>
                ))
              )}
            </View>
          </Card>
        </View>
      ) : null}

      {/* =====================================================================
          ABA ORAÇÕES SIGILOSAS & GABINETE PASTORAL (EXCLUSIVO PASTORADO)
         ===================================================================== */}
      {tab === 'oracao' && scopeProfile.canViewConfidentialPrayer ? (
        <View style={styles.twoCol}>
          <Card style={styles.colCard}>
            <View style={styles.rowInline}>
              <Text style={styles.cardTitle}>Pedidos de Oração</Text>
              <Badge label="🔒 Sigilo Pastoral Ativo" tone="red" />
            </View>
            <View style={styles.rowInline}>
              {(
                [
                  { id: 'todos', label: `Todos (${oracoes.length})` },
                  { id: 'sigilo', label: `🔒 Sigilosos (${oracoesSigilosas.length})` },
                  { id: 'mural', label: `Mural (${oracoes.length - oracoesSigilosas.length})` },
                ] as const
              ).map((f) => (
                <TouchableOpacity
                  key={f.id}
                  onPress={() => setFiltroOracao(f.id)}
                  style={[styles.tabPill, filtroOracao === f.id && styles.tabPillActive]}
                >
                  <Text style={[styles.tabPillText, filtroOracao === f.id && styles.tabPillTextActive]}>
                    {f.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.listGap}>
              {oracoesFiltradas.map((o) => {
                const st = o.status_pastoral || 'novo';
                return (
                  <View
                    key={o.id}
                    style={[
                      styles.itemRow,
                      o.privado && { borderColor: colors.heartRed, backgroundColor: '#FFF5F5' },
                    ]}
                  >
                    <View style={{ flex: 1, gap: 4 }}>
                      <View style={styles.rowInline}>
                        <Text style={styles.itemTitle}>{o.autor}</Text>
                        <Badge
                          label={o.privado ? 'SIGILO PASTORAL' : `Mural (${o.orando_count} orando)`}
                          tone={o.privado ? 'red' : 'blue'}
                        />
                        <Badge
                          label={st === 'respondido' ? 'Respondido' : st === 'em_intercessao' ? 'Orando' : 'Novo'}
                          tone={st === 'respondido' ? 'green' : 'gold'}
                        />
                      </View>
                      <Text style={styles.sub}>{o.pedido}</Text>
                    </View>
                    <View style={{ gap: 6, alignItems: 'flex-end' }}>
                      <Button
                        label={st === 'novo' ? 'Interceder' : st === 'em_intercessao' ? 'Respondido' : 'Reabrir'}
                        variant="outline"
                        onPress={() => avancarEtapaOracao(o)}
                        style={{ minHeight: 30, paddingVertical: 3, paddingHorizontal: 8 }}
                      />
                      <TouchableOpacity onPress={() => excluirItem('pedidos_oracao', o.id)} style={styles.delBtn}>
                        <AppIcon name="trash-outline" size={16} color={colors.danger} />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </View>
          </Card>

          <Card style={styles.colCard}>
            <Text style={styles.cardTitle}>Agendamentos de Gabinete Pastoral</Text>
            <Text style={styles.sub}>
              Toque no status para avançar o acompanhamento (Pendente → Agendado → Atendido).
            </Text>
            <View style={styles.listGap}>
              {gabinetes.length === 0 ? (
                <Text style={styles.sub}>Nenhum pedido de gabinete pendente.</Text>
              ) : (
                gabinetes.map((g) => (
                  <View key={g.id} style={styles.itemRow}>
                    <View style={{ flex: 1, gap: 4 }}>
                      <View style={styles.rowInline}>
                        <Text style={styles.itemTitle}>{g.nome}</Text>
                        <Badge
                          label={(g.status || 'pendente').toUpperCase()}
                          tone={g.status === 'atendido' ? 'green' : g.status === 'agendado' ? 'blue' : 'gold'}
                        />
                      </View>
                      <Text style={styles.sub}>{g.assunto}</Text>
                      <Text style={styles.sub}>Preferência: {g.preferencia_horario || 'A combinar'}</Text>
                    </View>
                    <View style={{ gap: 6, alignItems: 'flex-end' }}>
                      <Button
                        label="Avançar"
                        variant="outline"
                        onPress={() => avancarEtapaGabinete(g)}
                        style={{ minHeight: 30, paddingVertical: 3, paddingHorizontal: 10 }}
                      />
                      {g.whatsapp ? (
                        <Button
                          label="WhatsApp"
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
                          style={{ minHeight: 30, paddingVertical: 3, paddingHorizontal: 10 }}
                        />
                      ) : null}
                    </View>
                  </View>
                ))
              )}
            </View>
          </Card>
        </View>
      ) : null}

      {/* =====================================================================
          ABA ACOLHIMENTO (48H), ANIVERSARIANTES & INSCRIÇÕES
         ===================================================================== */}
      {tab === 'pessoas' && scopeProfile.canManageVisitors ? (
        <View style={styles.twoCol}>
          <Card style={styles.colCard}>
            <Badge label="Jornada de Assimilação (SLA 48h)" tone="gold" />
            <Text style={styles.cardTitle}>Visitantes ("Sou Novo")</Text>
            <Text style={styles.sub}>
              Padrão Rock RMS / Elevation: acolha todo visitante em até 48h e avance o status até integrá-lo numa RCA!
            </Text>
            <View style={styles.listGap}>
              {visitantes.length === 0 ? (
                <Text style={styles.sub}>Nenhum visitante cadastrado ainda.</Text>
              ) : (
                visitantes.map((v) => {
                  const etapa = v.status_acolhimento || (v.acompanhado ? 'contato_feito' : 'novo');
                  return (
                    <View key={v.id} style={styles.itemRow}>
                      <View style={{ flex: 1, gap: 4 }}>
                        <View style={styles.rowInline}>
                          <Text style={styles.itemTitle}>{v.nome}</Text>
                          <Badge
                            label={VISITANTE_LABEL[etapa] || etapa}
                            tone={etapa === 'integrado' ? 'green' : etapa === 'novo' ? 'red' : 'blue'}
                          />
                        </View>
                        <Text style={styles.sub}>
                          WhatsApp: {v.whatsapp} {v.como_conheceu ? `• ${v.como_conheceu}` : ''}
                        </Text>
                      </View>
                      <View style={{ gap: 6, alignItems: 'flex-end' }}>
                        <Button
                          label="Avançar"
                          variant="outline"
                          onPress={() => avancarEtapaVisitante(v)}
                          style={{ minHeight: 30, paddingVertical: 3, paddingHorizontal: 10 }}
                        />
                        <Button
                          label="Acolher"
                          icon="logo-whatsapp"
                          variant="whatsapp"
                          onPress={() =>
                            Linking.openURL(
                              buildWhatsAppUrl(
                                v.whatsapp,
                                `Olá ${v.nome}! Paz do Senhor! Somos da equipe de acolhimento da IBPM Carvalho Ramos. Que alegria receber sua visita! Podemos te apresentar uma RCA perto da sua casa?`
                              )
                            )
                          }
                          style={{ minHeight: 30, paddingVertical: 3, paddingHorizontal: 10 }}
                        />
                      </View>
                    </View>
                  );
                })
              )}
            </View>
          </Card>

          <Card style={styles.colCard}>
            {scopeProfile.canManageBirthdays ? (
              <>
                <View style={[styles.rowInline, { justifyContent: 'space-between' }]}>
                  <Text style={styles.cardTitle}>Aniversariantes ({aniversariantes.length})</Text>
                  <Button
                    label="Copiar p/ Altar"
                    icon="copy-outline"
                    variant="outline"
                    onPress={copiarListaAniversariantes}
                    style={{ minHeight: 32, paddingVertical: 4, paddingHorizontal: 10 }}
                  />
                </View>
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
              </>
            ) : null}

            <View style={[styles.rowInline, { justifyContent: 'space-between', marginTop: spacing.md }]}>
              <Text style={styles.cardTitle}>Inscrições em Eventos ({inscEventos.length})</Text>
              <Button
                label="Copiar Lista"
                icon="copy-outline"
                variant="outline"
                onPress={copiarListaInscritos}
                style={{ minHeight: 32, paddingVertical: 4, paddingHorizontal: 10 }}
              />
            </View>
            <View style={styles.listGap}>
              {inscEventos.length === 0 ? (
                <Text style={styles.sub}>Nenhuma inscrição registrada ainda.</Text>
              ) : (
                inscEventos.map((ie) => (
                  <View key={ie.id} style={styles.itemRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>{ie.nome_membro}</Text>
                      <Text style={styles.sub}>{ie.telefone || 'Sem telefone'}</Text>
                    </View>
                  </View>
                ))
              )}
            </View>
          </Card>
        </View>
      ) : null}

      {/* =====================================================================
          ABA RCAs (CÉLULAS)
         ===================================================================== */}
      {tab === 'celulas' && scopeProfile.allowedTabs.includes('celulas') ? (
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

      {/* =====================================================================
          ABA ESCALAS DE VOLUNTÁRIOS
         ===================================================================== */}
      {tab === 'escalas' && scopeProfile.allowedTabs.includes('escalas') ? (
        <Card>
          <Text style={styles.cardTitle}>Escalas de Voluntários &amp; Ministérios</Text>
          <View style={styles.twoCol}>
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Culto / Evento ou Centro de Comunhão" value={escCulto} onChangeText={setEscCulto} />
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Data e Hora" value={escData} onChangeText={setEscData} />
          </View>
          <View style={styles.twoCol}>
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Ministério (Louvor, Mídia, Salinha Kids, Cantina...)" value={escMin} onChangeText={setEscMin} />
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Voluntário ou Departamento" value={escVol} onChangeText={setEscVol} />
          </View>
          <Button label="Adicionar à Escala" icon="add-circle-outline" variant="primary" onPress={criarEscala} />

          <View style={[styles.rowInline, { marginTop: spacing.sm }]}>
            {['Todos', 'Louvor', 'Mídia', 'Kids', 'Recepção', 'Cantina'].map((m) => (
              <TouchableOpacity
                key={m}
                onPress={() => setFiltroEscalaMin(m)}
                style={[styles.tabPill, filtroEscalaMin === m && styles.tabPillActive]}
              >
                <Text style={[styles.tabPillText, filtroEscalaMin === m && styles.tabPillTextActive]}>{m}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.listGap}>
            {escalasFiltradas.map((esc) => (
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

      {/* =====================================================================
          ABA EQUIPE, CARGOS & PERMISSÕES (EXCLUSIVO PASTOR & SUPERADMIN)
         ===================================================================== */}
      {tab === 'equipe' && scopeProfile.canManageTeam ? (
        <Card>
          <Badge label="Governança Pastoral (RBAC por Ministério)" tone="gold" />
          <Text style={styles.cardTitle}>Equipe, Lideranças &amp; Permissões de Acesso</Text>
          <Text style={styles.sub}>
            O Pastor pode promover, trocar o ministério ou revogar o acesso administrativo de qualquer irmão em 1 toque — sem precisar abrir o Supabase.
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Buscar membro ou ministério (Ex: Carla, Cantina, Kids...)"
            value={filtroEquipe}
            onChangeText={setFiltroEquipe}
          />
          <View style={styles.listGap}>
            {equipeFiltrada.map((m) => {
              const mScope = resolveAdminScope(m);
              const mProfile = SCOPE_PROFILES[mScope];
              return (
                <View key={m.id} style={[styles.itemRow, { flexDirection: 'column', alignItems: 'stretch' }]}>
                  <View style={[styles.rowInline, { justifyContent: 'space-between' }]}>
                    <View style={{ flex: 1, minWidth: 200 }}>
                      <Text style={styles.itemTitle}>{m.nome_completo}</Text>
                      <Text style={styles.sub}>
                        Tel: {m.telefone || '—'} • Cargo DB: {m.role} • Ministério: {m.ministerio || 'Congregação'}
                      </Text>
                    </View>
                    <Badge label={`${mProfile.emoji} ${mProfile.shortLabel}`} tone={mProfile.badgeTone} />
                  </View>
                  <View style={styles.chipsList}>
                    {MINISTRY_PRESETS.map((preset) => {
                      const isCurrent =
                        m.role === preset.role &&
                        (m.ministerio || '').toLowerCase() === preset.ministerio.toLowerCase();
                      return (
                        <TouchableOpacity
                          key={preset.label}
                          onPress={() =>
                            atualizarCargoMembro(m.id, m.nome_completo, preset.role, preset.ministerio)
                          }
                          style={[styles.presetBtn, isCurrent && styles.presetBtnActive]}
                        >
                          <Text style={[styles.presetBtnText, isCurrent && styles.presetBtnTextActive]}>
                            {preset.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </View>
        </Card>
      ) : null}

      {/* =====================================================================
          NOVA ABA — LOUVORES & REPERTÓRIO (LETRAS COMPLETAS EDITÁVEIS AO VIVO)
         ===================================================================== */}
      {tab === 'louvores' && scopeProfile.allowedTabs.includes('louvores') ? (
        <View style={styles.twoCol}>
          <Card style={styles.colCard}>
            <Badge label="Ministério de Louvor • Ao Vivo no App" tone="gold" />
            <Text style={styles.cardTitle}>
              {lvEditId ? 'Editar Louvor Cadastrado' : 'Cadastrar Letra Completa'}
            </Text>
            <Text style={styles.sub}>
              Cole a letra completa usada no telão da igreja (separe estrofes com linha em branco; opcionalmente use [VERSO], [REFRÃO], [PONTE]). Aparece na hora em todos os apps!
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Título do louvor (ex: Tua Presença Vale Mais)"
              placeholderTextColor={colors.textMuted}
              value={lvTitulo}
              onChangeText={setLvTitulo}
            />
            <TextInput
              style={styles.input}
              placeholder="Artista / Ministério (ex: Os Bravos • IBPMCR)"
              placeholderTextColor={colors.textMuted}
              value={lvArtista}
              onChangeText={setLvArtista}
            />
            <TextInput
              style={styles.input}
              placeholder="Link ou ID do YouTube (ex: https://youtu.be/PWr-EqPhPL8)"
              placeholderTextColor={colors.textMuted}
              value={lvVideo}
              onChangeText={setLvVideo}
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="Versículo referência (opcional — ex: Salmos 84:10)"
              placeholderTextColor={colors.textMuted}
              value={lvVersiculo}
              onChangeText={setLvVersiculo}
            />

            <View style={styles.chipsList}>
              {['Cultos 2026', 'Adoração', 'Celebração', 'Harpa Cristã'].map((c) => {
                const on = lvCat === c;
                return (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setLvCat(c)}
                    style={[styles.presetBtn, on && styles.presetBtnActive]}
                  >
                    <Text style={[styles.presetBtnText, on && styles.presetBtnTextActive]}>{c}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TextInput
              style={[styles.input, { minHeight: 160, textAlignVertical: 'top' }]}
              placeholder={'[VERSO 1]\nCole aqui a primeira estrofe...\n\n[REFRÃO]\nCole aqui o refrão completo...'}
              placeholderTextColor={colors.textMuted}
              value={lvLetra}
              onChangeText={setLvLetra}
              multiline
            />

            <View style={styles.rowInline}>
              <Button
                label={lvEditId ? 'Salvar Alterações' : 'Publicar Louvor no App'}
                icon="musical-notes-outline"
                variant="primary"
                loading={savingLouvor}
                onPress={salvarLouvor}
                style={{ flex: 1 }}
              />
              {lvEditId ? (
                <Button
                  label="Cancelar"
                  variant="outline"
                  onPress={() => {
                    setLvEditId(null);
                    setLvTitulo('');
                    setLvArtista('');
                    setLvVideo('');
                    setLvVersiculo('');
                    setLvLetra('');
                  }}
                />
              ) : null}
            </View>
          </Card>

          <Card style={styles.colCard}>
            <Text style={styles.cardTitle}>
              Repertório Oficial no Banco ({louvoresLista.length})
            </Text>
            <Text style={styles.sub}>
              Os 8 hinos da Harpa Cristã já vêm 100% integrais no app. Os louvores cadastrados aqui aparecem no topo da aba Louvores com selo "Letra Integral".
            </Text>
            <View style={styles.listGap}>
              {louvoresLista.length === 0 ? (
                <EmptyState
                  icon="musical-notes-outline"
                  title="Nenhum louvor extra no banco ainda"
                  description="Cadastre ao lado a letra completa de qualquer música cantada na IBPMCR — ela sincroniza na hora!"
                />
              ) : (
                louvoresLista.map((lv) => (
                  <View key={lv.id} style={styles.itemRow}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={styles.itemTitle}>{lv.titulo}</Text>
                      <Text style={styles.sub}>
                        {lv.artista} • {lv.categoria} {lv.video_id ? `• YT: ${lv.video_id}` : ''}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => {
                        setLvEditId(lv.id);
                        setLvTitulo(lv.titulo || '');
                        setLvArtista(lv.artista || '');
                        setLvVideo(lv.video_id || '');
                        setLvCat(lv.categoria || 'Cultos 2026');
                        setLvVersiculo(lv.versiculo || '');
                        setLvLetra(lv.letra_completa || '');
                        showToast('Louvor carregado no formulário para edição.', 'info');
                      }}
                      style={styles.delBtn}
                    >
                      <AppIcon name="document-text-outline" size={18} color={colors.navy} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => excluirLouvor(lv.id)} style={styles.delBtn}>
                      <AppIcon name="trash-outline" size={18} color={colors.danger} />
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </View>
          </Card>
        </View>
      ) : null}
    </ScreenContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  simBar: {
    backgroundColor: '#1E1A17',
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.flameGold,
    gap: spacing.sm,
  },
  simHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  simTitleCol: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 5,
    flexShrink: 1,
    width: '100%',
  },
  simTitle: { fontSize: 12.5, fontWeight: '700', color: '#FDE68A', flexShrink: 1 },
  simResetBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radius.full,
    backgroundColor: colors.heartRed,
  },
  simResetText: { fontSize: 11, fontWeight: '800', color: '#FFF' },
  simChipsScroll: { flexDirection: 'row', gap: 6, paddingVertical: 2 },
  simChipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  simChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  simChipActive: {
    backgroundColor: colors.flameGold,
    borderColor: colors.flameGold,
  },
  simChipText: { fontSize: 12, fontWeight: '700', color: '#F5EFE6' },
  simChipTextActive: { color: '#1A1412' },

  adminHero: {
    backgroundColor: colors.navyDark,
    borderRadius: radius.xl,
    padding: spacing.xl,
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: spacing.md,
  },
  adminHeroTextCol: {
    width: '100%',
    gap: 6,
  },
  adminHeroActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  heroTitle: { ...typography.h1, color: colors.textInverse, marginTop: 2 },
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

  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  kpiCard: {
    flex: 1,
    minWidth: 175,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: 4,
  },
  kpiOverline: { fontSize: 10, fontWeight: '800', letterSpacing: 0.7, color: colors.textMuted },
  kpiValue: { fontSize: 26, fontWeight: '900', color: colors.navy },

  quickActionsCol: { gap: spacing.sm, marginTop: spacing.xs },
  scopeChecklist: { gap: spacing.sm, marginTop: spacing.xs },
  chipsList: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  shieldBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
  },

  presetBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  presetBtnActive: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  presetBtnText: { fontSize: 11, fontWeight: '700', color: colors.textSecondary },
  presetBtnTextActive: { color: colors.textInverse },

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
