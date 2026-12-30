import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  Platform,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/AuthContext';
import { SCOPE_PROFILES } from '../../lib/adminPermissions';
import {
  DEFAULT_PUSH_PREFS,
  PushPreferences,
  carregarPreferenciasPush,
  salvarPreferenciasPush,
  obterTokenSalvoLocal,
  registrarDispositivoPush,
  dispararNotificacaoTesteLocal,
} from '../../lib/pushNotifications';
import {
  CHURCH_INFO,
  PIX_DESTINOS,
  gerarPixCopiaECola,
  getPixQrCodeUrl,
  buildWhatsAppUrl,
} from '../../lib/churchConfig';
import { OnboardingModal } from '../../components/OnboardingModal';
import {
  AppIcon,
  ScreenContainer,
  Card,
  Badge,
  Button,
  AppModal,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius, typography } from '../../theme/tokens';

interface EscalaItem {
  id: string;
  titulo_culto: string;
  data_hora: string;
  ministerio: string;
  voluntario_nome: string;
  status: 'pendente' | 'confirmado' | 'troca_solicitada';
}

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

export default function PerfilScreen() {
  const router = useRouter();
  const { user, perfil, isAdmin, isSuperAdmin, isLeaderOrAdmin, adminScope, signOut, refreshPerfil } = useAuth();
  const scopeInfo = SCOPE_PROFILES[adminScope];
  const { showToast } = useToast();

  // PIX Discriminado por Projeto + Valor Rápido opcional
  const [destinoId, setDestinoId] = useState(PIX_DESTINOS[0].id);
  const [valorPix, setValorPix] = useState<number | undefined>(undefined);
  const destinoAtual = useMemo(
    () => PIX_DESTINOS.find((d) => d.id === destinoId) || PIX_DESTINOS[0],
    [destinoId]
  );

  const pixCopiaECola = useMemo(
    () => gerarPixCopiaECola(valorPix, destinoAtual.descricao, undefined, destinoAtual.txid),
    [destinoAtual, valorPix]
  );
  const qrCodeUrl = useMemo(() => getPixQrCodeUrl(pixCopiaECola), [pixCopiaECola]);
  const memberQrUrl = useMemo(
    () =>
      user
        ? getPixQrCodeUrl(`IBPMCR-MEMBRO:${user.id}:${perfil?.nome_completo || user.email}`)
        : '',
    [user, perfil]
  );

  // Aniversários do Membro
  const [nasc, setNasc] = useState(perfil?.data_nascimento || '');
  const [casam, setCasam] = useState(perfil?.data_casamento || '');
  const [salvandoDatas, setSalvandoDatas] = useState(false);

  // Escalas, Feedback, Onboarding & Excluir Conta (LGPD / Lojas)
  const [feedback, setFeedback] = useState('');
  const [enviandoFeedback, setEnviandoFeedback] = useState(false);
  const [escalas, setEscalas] = useState<EscalaItem[]>([]);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [excluindoConta, setExcluindoConta] = useState(false);

  // Notificações Push Reais (Expo Push + Lembretes Locais)
  const [pushPrefs, setPushPrefs] = useState<PushPreferences>(DEFAULT_PUSH_PREFS);
  const [pushToken, setPushToken] = useState<string | null>(null);
  const [ativandoPush, setAtivandoPush] = useState(false);
  const [testandoPush, setTestandoPush] = useState(false);

  useEffect(() => {
    carregarPreferenciasPush().then(setPushPrefs);
    obterTokenSalvoLocal().then(setPushToken);
  }, []);

  async function ativarNotificacoesCelular() {
    setAtivandoPush(true);
    const res = await registrarDispositivoPush({
      userId: user?.id || null,
      email: user?.email || null,
      nome: perfil?.nome_completo || null,
      ministerio: perfil?.ministerio || null,
      silent: false,
    });
    setAtivandoPush(false);
    if (res.expoPushToken) setPushToken(res.expoPushToken);
    showToast(res.message, res.ok ? 'success' : 'info');
  }

  async function alternarPrefPush(key: keyof PushPreferences, value: boolean) {
    const next = { ...pushPrefs, [key]: value };
    setPushPrefs(next);
    await salvarPreferenciasPush(next);
  }

  async function testarNotificacaoAgora() {
    setTestandoPush(true);
    const res = await dispararNotificacaoTesteLocal();
    setTestandoPush(false);
    showToast(res.message, res.ok ? 'success' : 'info');
  }

  useEffect(() => {
    if (perfil) {
      setNasc(perfil.data_nascimento || '');
      setCasam(perfil.data_casamento || '');
    }
  }, [perfil]);

  const carregarEscalas = useCallback(async () => {
    if (!user) {
      setEscalas([]);
      return;
    }
    const { data, error } = await supabase
      .from('escalas')
      .select('*')
      .order('criado_em', { ascending: false })
      .limit(10);

    if (!error && data) {
      setEscalas(data as EscalaItem[]);
    }
  }, [user]);

  useEffect(() => {
    carregarEscalas();
  }, [carregarEscalas]);

  async function salvarDatasAniversario() {
    if (!user) return;
    setSalvandoDatas(true);
    const { error } = await supabase
      .from('perfis')
      .update({
        data_nascimento: nasc.trim() || null,
        data_casamento: casam.trim() || null,
      })
      .eq('id', user.id);
    setSalvandoDatas(false);
    if (error) {
      showToast(`Não foi possível salvar: ${error.message}`, 'error');
    } else {
      await refreshPerfil();
      showToast('Datas salvas! Assim a igreja nunca esquece de orar no seu aniversário.', 'success');
    }
  }

  async function atualizarEscala(id: string, status: 'confirmado' | 'troca_solicitada') {
    const { error } = await supabase.from('escalas').update({ status }).eq('id', id);
    if (error) {
      showToast(`Erro ao atualizar escala: ${error.message}`, 'error');
    } else {
      showToast(
        status === 'confirmado' ? 'Presença na escala confirmada!' : 'Pedido de troca registrado!',
        'success'
      );
      carregarEscalas();
    }
  }

  async function copiarChavePix() {
    const ok = await copyText(CHURCH_INFO.pix.chaveExibicao.replace(/\D/g, ''));
    if (ok) showToast(`Chave PIX (21 96431-4263) copiada — ${destinoAtual.label}!`, 'success');
    else showToast(`Chave PIX: ${CHURCH_INFO.pix.chaveExibicao}`, 'info');
  }

  async function copiarPixBrCode() {
    const ok = await copyText(pixCopiaECola);
    if (ok) showToast(`PIX Copia-e-Cola (${destinoAtual.label}) copiado!`, 'success');
    else showToast('Use o QR Code ou a chave telefone 21 96431-4263.', 'info');
  }

  async function copiarCnpj() {
    const ok = await copyText(CHURCH_INFO.cnpj);
    if (ok) showToast(`CNPJ ${CHURCH_INFO.cnpj} copiado!`, 'success');
    else showToast(`CNPJ: ${CHURCH_INFO.cnpj}`, 'info');
  }

  function enviarComprovanteTesouraria() {
    const msg = `🙏 *Comprovante de Contribuição — IBPMCR*\nDestino: *${destinoAtual.label}*\nMembro: ${perfil?.nome_completo || 'Irmão(ã)'}\n\nSegue o comprovante do PIX para controle da tesouraria.`;
    Linking.openURL(buildWhatsAppUrl(CHURCH_INFO.whatsappSecretaria, msg));
  }

  async function enviarFeedback() {
    if (!feedback.trim()) {
      showToast('Escreva sua sugestão antes de enviar.', 'error');
      return;
    }
    setEnviandoFeedback(true);
    const { error } = await supabase.from('feedbacks_app').insert({ mensagem: feedback.trim() });
    setEnviandoFeedback(false);
    if (error) showToast(`Erro ao enviar: ${error.message}`, 'error');
    else {
      setFeedback('');
      showToast('Obrigado! Sua sugestão foi enviada para a equipe.', 'success');
    }
  }

  async function handleLogout() {
    await signOut();
    showToast('Você saiu da sua conta.', 'info');
  }

  async function confirmarExclusaoConta() {
    if (!user) return;
    setExcluindoConta(true);
    const { error } = await supabase.rpc('excluir_minha_conta');
    if (error) {
      await supabase.from('perfis').delete().eq('id', user.id);
    }
    await signOut();
    setExcluindoConta(false);
    setShowDeleteModal(false);
    showToast('Sua conta e dados pessoais foram removidos com sucesso.', 'info');
  }

  const roleLabel = isSuperAdmin
    ? 'SUPERADMIN • ACESSO TOTAL'
    : perfil?.role === 'admin'
      ? 'PASTOR / ADMIN'
      : perfil?.role === 'lider'
        ? `LÍDER • ${scopeInfo.shortLabel.toUpperCase()}`
        : 'MEMBRO OFICIAL';

  return (
    <ScreenContainer>
      <OnboardingModal
        forceVisible={showOnboarding}
        onDismiss={() => setShowOnboarding(false)}
      />

      {/* BANNER OFICIAL DE CONTRIBUIÇÃO COM PIX DISCRIMINADO POR PROJETO */}
      <View style={styles.pixHero}>
        <View style={styles.pixHeaderRow}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.pixOverline}>CONTRIBUIÇÃO IDENTIFICADA • BRADESCO</Text>
            <Text style={styles.pixTitle}>CONTRIBUA</Text>
          </View>
          <Image
            source={require('../../assets/icon.png')}
            style={styles.pixLogo}
            accessibilityLabel="Brasão IBPM Carvalho Ramos"
          />
        </View>

        <Text style={styles.pixVerse}>
          {CHURCH_INFO.pix.versiculoTexto}
          {'\n'}
          <Text style={styles.pixVerseRef}>{CHURCH_INFO.pix.versiculoRef}</Text>
        </Text>

        {/* SELETOR DE DESTINO DA CONTRIBUIÇÃO */}
        <View style={{ gap: 6 }}>
          <Text style={styles.pixFieldLabel}>ESCOLHA O DESTINO (IDENTIFICADO PARA TESOURARIA)</Text>
          <View style={styles.destinosWrap}>
            {PIX_DESTINOS.map((d) => {
              const active = d.id === destinoId;
              return (
                <TouchableOpacity
                  key={d.id}
                  onPress={() => setDestinoId(d.id)}
                  style={[styles.destinoChip, active && styles.destinoChipActive]}
                >
                  <Text style={[styles.destinoChipText, active && styles.destinoChipTextActive]}>
                    {d.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={styles.impactText}>✦ {destinoAtual.impacto}</Text>

          <Text style={[styles.pixFieldLabel, { marginTop: 6 }]}>VALOR RÁPIDO (OPCIONAL)</Text>
          <View style={styles.destinosWrap}>
            {[
              { label: 'Livre', val: undefined },
              { label: 'R$ 20', val: 20 },
              { label: 'R$ 50', val: 50 },
              { label: 'R$ 100', val: 100 },
              { label: 'R$ 200', val: 200 },
            ].map((v) => {
              const active = valorPix === v.val;
              return (
                <TouchableOpacity
                  key={v.label}
                  onPress={() => setValorPix(v.val)}
                  style={[styles.destinoChip, active && styles.destinoChipActive]}
                >
                  <Text style={[styles.destinoChipText, active && styles.destinoChipTextActive]}>
                    {v.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {Platform.OS === 'ios' ? (
          <View style={styles.pixInfoPanel}>
            <View style={{ flex: 1, gap: spacing.sm }}>
              <Text style={styles.pixBankValue}>
                Contribuições voluntárias via site oficial seguro (Banco Bradesco • 0% taxa)
              </Text>
              <Button
                label="Contribuir no Site Oficial (PIX)"
                icon="globe-outline"
                variant="primary"
                onPress={() => Linking.openURL('https://ibpm-carvalho-ramos.vercel.app/#contribuir')}
              />
            </View>
          </View>
        ) : (
          <>
            <View style={styles.pixInfoPanel}>
              <View style={styles.pixDetailsCol}>
                <Text style={styles.pixFieldLabel}>
                  CHAVE PIX ({CHURCH_INFO.pix.tipoChave.toUpperCase()})
                </Text>
                <TouchableOpacity onPress={copiarChavePix} style={styles.copyInline}>
                  <Text style={styles.pixKeyValue}>{CHURCH_INFO.pix.chaveExibicao}</Text>
                  <AppIcon name="copy-outline" size={16} color={colors.flameGold} />
                </TouchableOpacity>

                <Text style={[styles.pixFieldLabel, { marginTop: spacing.sm }]}>CNPJ OFICIAL</Text>
                <TouchableOpacity onPress={copiarCnpj} style={styles.copyInline}>
                  <Text style={styles.pixCnpjValue}>{CHURCH_INFO.cnpj}</Text>
                  <AppIcon name="copy-outline" size={15} color={colors.flameGold} />
                </TouchableOpacity>

                <Text style={[styles.pixFieldLabel, { marginTop: spacing.sm }]}>
                  DESTINO SELECIONADO
                </Text>
                <Text style={styles.pixBankValue}>
                  {destinoAtual.label} • {CHURCH_INFO.pix.banco}
                </Text>
              </View>

              <View style={styles.qrBox}>
                <Image
                  source={{ uri: qrCodeUrl }}
                  style={styles.qrImg}
                  accessibilityLabel="QR Code PIX IBPM Carvalho Ramos"
                />
                <Text style={styles.qrCaption}>{destinoAtual.label}</Text>
              </View>
            </View>

            <View style={styles.pixButtonsRow}>
              <Button
                label="Copiar Chave"
                icon="copy-outline"
                variant="white"
                onPress={copiarChavePix}
                style={{ flex: 1 }}
              />
              <Button
                label="PIX Copia-e-Cola"
                icon="qr-code-outline"
                variant="primary"
                onPress={copiarPixBrCode}
                style={{ flex: 1 }}
              />
            </View>
          </>
        )}

        <Button
          label={`Enviar Comprovante (${destinoAtual.label}) no WhatsApp`}
          icon="logo-whatsapp"
          variant="whatsapp"
          onPress={enviarComprovanteTesouraria}
        />
      </View>

      {/* NOTIFICAÇÕES PUSH NO CELULAR (EXPO PUSH + LEMBRETES DE CULTO) */}
      <Card>
        <View style={styles.rowBetween}>
          <Badge label="Notificações Push" tone={pushToken ? 'green' : 'red'} />
          <Text style={styles.refreshLink}>
            {pushToken ? 'Celular conectado' : Platform.OS === 'web' ? 'App Android/iOS' : 'Lembretes locais'}
          </Text>
        </View>
        <Text style={styles.cardTitle}>Alertas da Igreja no Celular</Text>
        <Text style={styles.cardSub}>
          Receba aviso quando o culto entrar ao vivo, lembretes de Domingo (17h40) e Quarta (19h10), avisos da semana e escalas do seu ministério.
        </Text>

        <View style={{ gap: 6, marginTop: 4 }}>
          {(
            [
              { key: 'pref_culto', label: 'Cultos ao Vivo & Lembretes (Dom / Qua)' },
              { key: 'pref_avisos', label: 'Avisos Importantes & Eventos' },
              { key: 'pref_escalas', label: 'Escalas de Ministérios' },
              { key: 'pref_aniversario', label: 'Aniversariantes & Palavra do Dia' },
            ] as Array<{ key: keyof PushPreferences; label: string }>
          ).map((item) => (
            <View
              key={item.key}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingVertical: 4,
              }}
            >
              <Text style={{ fontSize: 13.5, color: colors.textPrimary, flex: 1, paddingRight: 10 }}>
                {item.label}
              </Text>
              <Switch
                value={!!pushPrefs[item.key]}
                onValueChange={(v) => alternarPrefPush(item.key, v)}
                trackColor={{ false: colors.border, true: '#E8A5A5' }}
                thumbColor={pushPrefs[item.key] ? colors.heartRed : '#FFFFFF'}
              />
            </View>
          ))}
        </View>

        <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap', marginTop: 4 }}>
          <Button
            label={pushToken ? 'Sincronizar Push' : 'Ativar Notificações'}
            icon="notifications-outline"
            variant="primary"
            loading={ativandoPush}
            onPress={ativarNotificacoesCelular}
            style={{ flex: 1, minWidth: 150 }}
          />
          <Button
            label="Testar Alerta"
            icon="paper-plane-outline"
            variant="outline"
            loading={testandoPush}
            onPress={testarNotificacaoAgora}
            style={{ flex: 1, minWidth: 130 }}
          />
        </View>
      </Card>

      {/* ATALHOS DA FAMÍLIA & VOLUNTÁRIO */}
      <Card>
        <Badge label="Minha Caminhada na IBPMCR" tone="gold" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          <Button
            label="Check-in Salinha Kids"
            icon="shield-checkmark-outline"
            variant="outline"
            onPress={() => router.push('/checkin-kids')}
            style={{ flex: 1, minWidth: '46%' }}
          />
          <Button
            label="Escalas de Ministério"
            icon="clipboard-outline"
            variant="outline"
            onPress={() => router.push('/escalas')}
            style={{ flex: 1, minWidth: '46%' }}
          />
          <Button
            label="Modo Culto & Notas"
            icon="flame"
            variant="outline"
            onPress={() => router.push('/modo-culto')}
            style={{ flex: 1, minWidth: '46%' }}
          />
          <Button
            label="Letras do Louvor"
            icon="musical-notes-outline"
            variant="outline"
            onPress={() => router.push('/louvor')}
            style={{ flex: 1, minWidth: '46%' }}
          />
        </View>
      </Card>

      {/* CARTEIRINHA DIGITAL DO MEMBRO + AUTH */}
      {user ? (
        <View style={styles.memberCard}>
          <View style={styles.memberTopRow}>
            <Image source={require('../../assets/icon.png')} style={styles.memberLogo} />
            <View style={{ flex: 1 }}>
              <Text style={styles.memberBadge}>{roleLabel} • IBPM CARVALHO RAMOS</Text>
              <Text style={styles.memberName}>{perfil?.nome_completo || user.email}</Text>
              <Text style={styles.memberSub}>
                Ministério: {perfil?.ministerio || 'Congregação'} • Desde {perfil?.membro_desde || '2026'}
              </Text>
            </View>
            {memberQrUrl ? (
              <View style={styles.memberQrWrap}>
                <Image source={{ uri: memberQrUrl }} style={styles.memberQr} />
              </View>
            ) : null}
          </View>

          <View style={styles.memberActionsRow}>
            {isLeaderOrAdmin ? (
              <Button
                label={
                  isSuperAdmin
                    ? 'Painel SuperAdmin (Acesso Total)'
                    : isAdmin
                      ? 'Painel Pastoral (Acesso Total)'
                      : `Painel — ${scopeInfo.shortLabel}`
                }
                icon="settings-outline"
                variant="primary"
                onPress={() => router.push('/admin')}
                style={{ flex: 1 }}
              />
            ) : null}
            <Button label="Sair" icon="log-out-outline" variant="white" onPress={handleLogout} />
          </View>
        </View>
      ) : (
        <View style={styles.memberCard}>
          <View style={styles.memberTopRow}>
            <Image source={require('../../assets/icon.png')} style={styles.memberLogo} />
            <View style={{ flex: 1 }}>
              <Text style={styles.memberBadge}>ÁREA DO MEMBRO • IBPMCR</Text>
              <Text style={styles.memberName}>Carteirinha Digital &amp; Escalas</Text>
              <Text style={styles.memberSub}>
                Entre ou crie sua conta para liberar carteirinha nominal com QR Code, aniversários no altar e escalas.
              </Text>
            </View>
          </View>
          <Button
            label="Entrar ou Criar Conta de Membro"
            icon="lock-closed-outline"
            variant="white"
            onPress={() => router.push('/login')}
          />
        </View>
      )}

      {/* ANIVERSÁRIOS DO MEMBRO (PARA O PASTOR NUNCA ESQUECER NO ALTAR!) */}
      {user ? (
        <Card>
          <Badge label="Aniversariantes da Semana" tone="gold" />
          <Text style={styles.cardTitle}>Suas Datas Especiais</Text>
          <Text style={styles.cardSub}>
            Informe seu aniversário e (se casado) a data do casamento para o pastor orar pela sua vida no domingo!
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            <TextInput
              style={[styles.inputSmall, { flex: 1, minWidth: 140 }]}
              placeholder="Nascimento (DD/MM/AAAA)"
              placeholderTextColor={colors.textMuted}
              value={nasc}
              onChangeText={setNasc}
            />
            <TextInput
              style={[styles.inputSmall, { flex: 1, minWidth: 140 }]}
              placeholder="Casamento (DD/MM/AAAA)"
              placeholderTextColor={colors.textMuted}
              value={casam}
              onChangeText={setCasam}
            />
          </View>
          <Button
            label="Salvar Minhas Datas"
            icon="gift-outline"
            variant="navy"
            loading={salvandoDatas}
            onPress={salvarDatasAniversario}
          />
        </Card>
      ) : null}

      {/* ESCALAS DE VOLUNTÁRIOS */}
      {user ? (
        <Card>
          <View style={styles.rowBetween}>
            <Badge label="Voluntariado" tone="gold" />
            <TouchableOpacity onPress={carregarEscalas}>
              <Text style={styles.refreshLink}>Atualizar</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.cardTitle}>Escalas da Igreja</Text>
          {escalas.length === 0 ? (
            <Text style={styles.cardSub}>
              Nenhuma escala publicada no momento. Assim que a liderança publicar as escalas no Painel Admin, elas aparecerão aqui.
            </Text>
          ) : (
            <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
              {escalas.map((esc) => (
                <View key={esc.id} style={styles.escalaBox}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.escalaTitle}>
                      {esc.ministerio} — {esc.titulo_culto}
                    </Text>
                    <Badge
                      label={
                        esc.status === 'confirmado'
                          ? 'Confirmado'
                          : esc.status === 'troca_solicitada'
                            ? 'Troca'
                            : 'Pendente'
                      }
                      tone={
                        esc.status === 'confirmado'
                          ? 'green'
                          : esc.status === 'troca_solicitada'
                            ? 'red'
                            : 'gold'
                      }
                    />
                  </View>
                  <Text style={styles.cardSub}>
                    {esc.data_hora} • Voluntário: {esc.voluntario_nome}
                  </Text>
                  {esc.status === 'pendente' ? (
                    <View style={styles.escalaActions}>
                      <Button
                        label="Confirmar"
                        icon="checkmark-circle-outline"
                        variant="navy"
                        onPress={() => atualizarEscala(esc.id, 'confirmado')}
                        style={{ flex: 1, minHeight: 38, paddingVertical: 8 }}
                      />
                      <Button
                        label="Pedir Troca"
                        variant="outline"
                        onPress={() => atualizarEscala(esc.id, 'troca_solicitada')}
                        style={{ minHeight: 38, paddingVertical: 8 }}
                      />
                    </View>
                  ) : null}
                </View>
              ))}
            </View>
          )}
        </Card>
      ) : null}

      {/* FEEDBACK DE MELHORIA */}
      <Card>
        <Badge label="Construindo juntos" tone="blue" />
        <Text style={styles.cardTitle}>Sugerir Melhoria no App</Text>
        <Text style={styles.cardSub}>
          Tem alguma ideia para o aplicativo da nossa igreja? Envie diretamente para a equipe.
        </Text>
        <TextInput
          style={styles.input}
          placeholder="O que podemos melhorar para a igreja?"
          placeholderTextColor={colors.textMuted}
          multiline
          textAlignVertical="top"
          value={feedback}
          onChangeText={setFeedback}
        />
        <Button
          label="Enviar Sugestão"
          icon="send"
          variant="navy"
          loading={enviandoFeedback}
          onPress={enviarFeedback}
        />
      </Card>

      {/* AJUDA, GUIA DE USO, LGPD & EXCLUSÃO DE CONTA (OBRIGATÓRIO NAS LOJAS) */}
      <Card>
        <Badge label="Guia de Uso, Privacidade & LGPD" tone="blue" />
        <Text style={styles.cardTitle}>Guia do App &amp; Configurações (v3.5)</Text>
        <Text style={styles.cardSub}>
          Reabra o passo a passo completo do aplicativo sempre que quiser mostrar para novos irmãos ou relembrar onde fica cada função.
        </Text>
        <View style={{ gap: spacing.sm }}>
          <Button
            label="Abrir Guia de Uso do App (Passo a Passo)"
            icon="help-circle-outline"
            variant="primary"
            onPress={() => setShowOnboarding(true)}
          />
          <Button
            label="Política de Privacidade & Termos (LGPD)"
            icon="document-text-outline"
            variant="outline"
            onPress={() => router.push('/privacidade')}
          />
          {user ? (
            <Button
              label="Excluir Minha Conta e Dados"
              icon="trash-outline"
              variant="outline"
              onPress={() => setShowDeleteModal(true)}
            />
          ) : null}
        </View>
      </Card>

      {/* SOBRE A IGREJA, HORÁRIOS & ENDEREÇO (PADRÃO PIB CURITIBA: NO PERFIL, SEM POLUIR A HOME) */}
      <Card>
        <Badge label={`Sobre a Igreja • Desde ${CHURCH_INFO.historia.fundacao}`} tone="blue" />
        <Text style={styles.cardTitle}>{CHURCH_INFO.nomeCompleto}</Text>
        <Text style={styles.cardSub}>
          {CHURCH_INFO.endereco} — {CHURCH_INFO.cidadeUf}
          {'\n'}
          Domingo 09h (EBD) e 18h (Celebração) • Quarta 08h e 19h30 • RCA Segunda 19h30.
        </Text>
        <View style={styles.memberActionsRow}>
          <Button
            label="Abrir no Maps"
            icon="location"
            variant="navy"
            onPress={() => Linking.openURL(CHURCH_INFO.googleMapsUrl)}
            style={{ flex: 1 }}
          />
          <Button
            label="WhatsApp"
            icon="logo-whatsapp"
            variant="whatsapp"
            onPress={() =>
              Linking.openURL(
                buildWhatsAppUrl(
                  CHURCH_INFO.whatsappSecretaria,
                  'Olá! Vim pelo aplicativo da IBPM Carvalho Ramos e gostaria de mais informações.'
                )
              )
            }
          />
        </View>
      </Card>

      <AppModal
        visible={showDeleteModal}
        title="Excluir Conta Permanentemente?"
        onClose={() => setShowDeleteModal(false)}
      >
        <Text style={styles.cardSub}>
          Esta ação remove sua conta, carteirinha digital e dados pessoais do banco de dados da IBPM Carvalho Ramos em conformidade com a LGPD. Não poderá ser desfeita.
        </Text>
        <Button
          label="Sim, Excluir Minha Conta Agora"
          icon="trash-outline"
          variant="primary"
          loading={excluindoConta}
          onPress={confirmarExclusaoConta}
        />
      </AppModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  pixHero: {
    backgroundColor: colors.navyDark,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.navyLight,
  },
  pixHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  pixOverline: { color: colors.flameGold, fontSize: 11, fontWeight: '700', letterSpacing: 1.2 },
  pixTitle: { ...typography.display, color: colors.textInverse },
  pixLogo: { width: 48, height: 48, borderRadius: radius.md },
  pixVerse: { ...typography.caption, color: colors.textInverseSoft, fontStyle: 'italic', lineHeight: 20 },
  pixVerseRef: { color: colors.flameGold, fontWeight: '700', fontStyle: 'normal' },
  destinosWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  destinoChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  destinoChipActive: { backgroundColor: colors.heartRed, borderColor: colors.heartRed },
  destinoChipText: { fontSize: 12, fontWeight: '700', color: colors.textInverseSoft },
  destinoChipTextActive: { color: colors.textInverse },
  impactText: { fontSize: 12, color: colors.flameGold, lineHeight: 18 },
  pixInfoPanel: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(201, 150, 59, 0.28)',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pixDetailsCol: { flex: 1, minWidth: 190 },
  pixFieldLabel: { color: colors.flameGold, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  copyInline: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  pixKeyValue: { color: colors.textInverse, fontSize: 20, fontWeight: '800', letterSpacing: 0.3 },
  pixCnpjValue: { color: colors.textInverse, fontSize: 15, fontWeight: '700' },
  pixBankValue: { color: colors.textInverseSoft, fontSize: 13, fontWeight: '600', marginTop: 2 },
  qrBox: {
    backgroundColor: colors.surface,
    padding: spacing.sm,
    borderRadius: radius.md,
    alignItems: 'center',
    gap: 4,
  },
  qrImg: { width: 132, height: 132, borderRadius: 6 },
  qrCaption: { fontSize: 11, fontWeight: '800', color: colors.navyDark },
  pixButtonsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  memberCard: {
    backgroundColor: colors.navy,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(201, 150, 59, 0.25)',
  },
  memberTopRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  memberLogo: { width: 42, height: 42, borderRadius: radius.sm },
  memberBadge: { color: colors.flameGold, fontSize: 11, fontWeight: '800', letterSpacing: 0.6 },
  memberName: { color: colors.textInverse, fontSize: 17, fontWeight: '800' },
  memberSub: { color: colors.textInverseSoft, fontSize: 12, marginTop: 2 },
  memberQrWrap: { backgroundColor: colors.surface, padding: 4, borderRadius: 8 },
  memberQr: { width: 56, height: 56 },
  memberActionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  refreshLink: { fontSize: 12, fontWeight: '700', color: colors.heartRed },
  escalaBox: {
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  escalaTitle: { ...typography.bodyBold, color: colors.textPrimary, flex: 1 },
  escalaActions: { flexDirection: 'row', gap: spacing.sm, marginTop: 4 },
  cardTitle: { ...typography.h3, color: colors.textPrimary },
  cardSub: { ...typography.caption, color: colors.textSecondary, lineHeight: 19 },
  inputSmall: {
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
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    padding: spacing.md,
    minHeight: 76,
    fontSize: 14,
    color: colors.textPrimary,
  },
});
