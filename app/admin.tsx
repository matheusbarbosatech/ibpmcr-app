import { useEffect, useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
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

type AdminTab = 'avisos' | 'devocional' | 'oracao' | 'pessoas' | 'celulas' | 'escalas';

export default function AdminScreen() {
  const router = useRouter();
  const { user, perfil, isAdmin, isLeaderOrAdmin, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AdminTab>('avisos');

  // Dados carregados
  const [avisos, setAvisos] = useState<any[]>([]);
  const [eventos, setEventos] = useState<any[]>([]);
  const [oracoes, setOracoes] = useState<any[]>([]);
  const [visitantes, setVisitantes] = useState<any[]>([]);
  const [inscEventos, setInscEventos] = useState<any[]>([]);
  const [celulas, setCelulas] = useState<any[]>([]);
  const [escalas, setEscalas] = useState<any[]>([]);
  const [kids, setKids] = useState<any[]>([]);

  // Configurações editáveis (Culto Ao Vivo + Devocional Diário)
  const [cfgAoVivo, setCfgAoVivo] = useState(false);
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

  const [celNome, setCelNome] = useState('');
  const [celDia, setCelDia] = useState('');
  const [celBairro, setCelBairro] = useState('Carvalho Ramos');
  const [celLider, setCelLider] = useState('');
  const [celZap, setCelZap] = useState('');

  const [escCulto, setEscCulto] = useState('Culto da Família');
  const [escData, setEscData] = useState('Domingo • 18:00');
  const [escMin, setEscMin] = useState('Louvor');
  const [escVol, setEscVol] = useState('');

  const carregarTudo = useCallback(async () => {
    if (!isLeaderOrAdmin) return;
    const [a, e, o, v, ie, c, esc, cfg] = await Promise.all([
      supabase.from('avisos').select('*').order('criado_em', { ascending: false }),
      supabase.from('eventos').select('*').order('criado_em', { ascending: false }),
      isAdmin
        ? supabase.from('pedidos_oracao').select('*').order('criado_em', { ascending: false })
        : Promise.resolve({ data: [] }),
      isAdmin
        ? supabase.from('visitantes').select('*').order('criado_em', { ascending: false })
        : Promise.resolve({ data: [] }),
      isAdmin
        ? supabase.from('inscricoes_eventos').select('*').order('criado_em', { ascending: false })
        : Promise.resolve({ data: [] }),
      supabase.from('celulas').select('*').order('criado_em', { ascending: false }),
      supabase.from('escalas').select('*').order('criado_em', { ascending: false }),
      supabase.from('configuracoes_igreja').select('*').eq('id', 1).maybeSingle(),
    ]);

    if (a.data) setAvisos(a.data);
    if (e.data) setEventos(e.data);
    if (o.data) setOracoes(o.data);
    if (v.data) setVisitantes(v.data);
    if (ie.data) setInscEventos(ie.data);
    if (c.data) setCelulas(c.data);
    if (esc.data) setEscalas(esc.data);
    if (cfg.data) {
      setCfgAoVivo(!!cfg.data.culto_ao_vivo);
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
          description="Faça login com sua conta de administrador da IBPM Carvalho Ramos para gerenciar avisos, eventos e pedidos de oração sigilosos."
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

  async function criarCelula() {
    if (!celNome.trim() || !celDia.trim() || !celLider.trim()) {
      showToast('Preencha nome, dia/horário e líder da célula.', 'error');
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
      setCelDia('');
      setCelLider('');
      setCelZap('');
      showToast('Célula cadastrada!', 'success');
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
    const { error } = await supabase
      .from('configuracoes_igreja')
      .upsert({
        id: 1,
        culto_ao_vivo: cfgAoVivo,
        titulo_culto_destaque: cfgTituloCulto.trim(),
        link_youtube_ao_vivo: cfgLinkYoutube.trim(),
        youtube_video_id: cfgLinkYoutube.trim(),
        versiculo_dia_texto: cfgVersiculoTexto.trim(),
        versiculo_dia_ref: cfgVersiculoRef.trim(),
        devocional_reflexao: cfgReflexao.trim(),
        atualizado_em: new Date().toISOString(),
      });
    if (error) showToast(error.message, 'error');
    else showToast('Culto Ao Vivo & Devocional atualizados no app!', 'success');
  }

  async function liberarCriancaKids(id: string) {
    const { error } = await supabase
      .from('checkin_kids')
      .update({ status: 'retirado' })
      .eq('id', id);
    if (error) showToast(error.message, 'error');
    else {
      showToast('Saída da criança liberada com segurança!', 'success');
      carregarTudo();
    }
  }

  const tabs: Array<{ key: AdminTab; label: string }> = isAdmin
    ? [
        { key: 'avisos', label: `Avisos & Agenda (${avisos.length + eventos.length})` },
        { key: 'devocional', label: 'Culto & Devocional' },
        { key: 'oracao', label: `Orações (${oracoes.length})` },
        { key: 'pessoas', label: `Visitantes & Inscritos (${visitantes.length + inscEventos.length})` },
        { key: 'celulas', label: `Células (${celulas.length})` },
        { key: 'escalas', label: `Escalas (${escalas.length})` },
      ]
    : [
        { key: 'avisos', label: `Avisos & Agenda (${avisos.length + eventos.length})` },
        { key: 'celulas', label: `Células (${celulas.length})` },
        { key: 'escalas', label: `Escalas (${escalas.length})` },
      ];

  return (
    <ScreenContainer maxWidth={layout.maxWidthAdmin}>
      <View style={styles.adminHero}>
        <View style={{ flex: 1 }}>
          <Badge label="Painel Administrativo IBPMCR" tone="gold" />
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
              <Text style={[styles.tabPillText, active && styles.tabPillTextActive]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {tab === 'avisos' ? (
        <View style={styles.twoCol}>
          <Card style={styles.colCard}>
            <Text style={styles.cardTitle}>Novo Aviso da Semana</Text>
            <TextInput
              style={styles.input}
              placeholder="Título do aviso"
              value={avisoTitulo}
              onChangeText={setAvisoTitulo}
            />
            <TextInput
              style={[styles.input, { minHeight: 72 }]}
              placeholder="Descrição completa..."
              multiline
              value={avisoDesc}
              onChangeText={setAvisoDesc}
            />
            <TouchableOpacity
              onPress={() => setAvisoDestaque(!avisoDestaque)}
              style={styles.checkRow}
            >
              <AppIcon
                name={avisoDestaque ? 'checkbox' : 'square-outline'}
                size={20}
                color={colors.navy}
              />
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
              placeholder="Título (Ex: Batismo nas Águas)"
              value={evTitulo}
              onChangeText={setEvTitulo}
            />
            <TextInput
              style={styles.input}
              placeholder="Data e hora (Ex: Sábado • 19:00)"
              value={evData}
              onChangeText={setEvData}
            />
            <TextInput
              style={styles.input}
              placeholder="Descrição (opcional)"
              value={evDesc}
              onChangeText={setEvDesc}
            />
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
          <Text style={styles.cardTitle}>Culto Ao Vivo &amp; Devocional Diário</Text>
          <Text style={styles.sub}>
            Altere o link do YouTube (cole o link do vídeo ou live para aparecer embutido no player) e a Palavra do Dia exibida na tela inicial.
          </Text>

          <TouchableOpacity onPress={() => setCfgAoVivo(!cfgAoVivo)} style={styles.checkRow}>
            <AppIcon
              name={cfgAoVivo ? 'checkbox' : 'square-outline'}
              size={20}
              color={colors.heartRed}
            />
            <Text style={styles.itemTitle}>Culto está AO VIVO agora (ativa selo ao vivo)</Text>
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            placeholder="Título do culto destaque (Ex: Quarta Profética)"
            value={cfgTituloCulto}
            onChangeText={setCfgTituloCulto}
          />
          <TextInput
            style={styles.input}
            placeholder="Link do YouTube (Ex: https://www.youtube.com/watch?v=...)"
            value={cfgLinkYoutube}
            onChangeText={setCfgLinkYoutube}
          />
          <TextInput
            style={[styles.input, { minHeight: 72 }]}
            placeholder="Texto do Versículo do Dia"
            multiline
            value={cfgVersiculoTexto}
            onChangeText={setCfgVersiculoTexto}
          />
          <TextInput
            style={styles.input}
            placeholder="Referência Bíblica (Ex: Lucas 24:32)"
            value={cfgVersiculoRef}
            onChangeText={setCfgVersiculoRef}
          />
          <TextInput
            style={[styles.input, { minHeight: 72 }]}
            placeholder="Breve reflexão pastoral do dia"
            multiline
            value={cfgReflexao}
            onChangeText={setCfgReflexao}
          />
          <Button
            label="Salvar Culto & Devocional"
            icon="checkmark-done"
            variant="primary"
            onPress={salvarConfiguracoes}
          />
        </Card>
      ) : null}

      {tab === 'oracao' ? (
        <Card>
          <Text style={styles.cardTitle}>Pedidos de Oração (Públicos + Sigilo Pastoral)</Text>
          <Text style={styles.sub}>
            Pedidos marcados em vermelho são confidenciais e visíveis apenas aqui no Painel Pastoral.
          </Text>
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
      ) : null}

      {tab === 'pessoas' ? (
        <View style={styles.twoCol}>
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
          </Card>

          <Card style={styles.colCard}>
            <Text style={styles.cardTitle}>Inscrições em Eventos</Text>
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

      {tab === 'celulas' ? (
        <Card>
          <Text style={styles.cardTitle}>Cadastrar Nova Célula</Text>
          <View style={styles.twoCol}>
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Nome da Célula" value={celNome} onChangeText={setCelNome} />
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Dia e Hora (Ex: Quinta • 20:00)" value={celDia} onChangeText={setCelDia} />
          </View>
          <View style={styles.twoCol}>
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Bairro" value={celBairro} onChangeText={setCelBairro} />
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Nome do Líder" value={celLider} onChangeText={setCelLider} />
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="WhatsApp do Líder (opcional)" value={celZap} onChangeText={setCelZap} />
          </View>
          <Button label="Salvar Célula" icon="add-circle-outline" variant="navy" onPress={criarCelula} />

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
          <Text style={styles.cardTitle}>Publicar Escala de Voluntário</Text>
          <View style={styles.twoCol}>
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Culto" value={escCulto} onChangeText={setEscCulto} />
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Data e Hora" value={escData} onChangeText={setEscData} />
          </View>
          <View style={styles.twoCol}>
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Ministério (Louvor, Mídia, Kids...)" value={escMin} onChangeText={setEscMin} />
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Nome do Voluntário" value={escVol} onChangeText={setEscVol} />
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
