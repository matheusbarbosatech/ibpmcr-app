import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  Platform,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/AuthContext';
import { CHURCH_INFO, gerarPixCopiaECola, getPixQrCodeUrl } from '../../lib/churchConfig';
import { AppIcon, ScreenContainer, Card, Badge, Button, useToast } from '../../components/ui';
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
  const { user, perfil, isAdmin, isLeaderOrAdmin, signOut } = useAuth();
  const { showToast } = useToast();

  const [feedback, setFeedback] = useState('');
  const [enviandoFeedback, setEnviandoFeedback] = useState(false);
  const [escalas, setEscalas] = useState<EscalaItem[]>([]);

  const pixCopiaECola = useMemo(() => gerarPixCopiaECola(), []);
  const qrCodeUrl = useMemo(() => getPixQrCodeUrl(pixCopiaECola), [pixCopiaECola]);
  const memberQrUrl = useMemo(
    () =>
      user
        ? getPixQrCodeUrl(`IBPMCR-MEMBRO:${user.id}:${perfil?.nome_completo || user.email}`)
        : '',
    [user, perfil]
  );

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
    if (ok) showToast('Chave PIX (21 96431-4263) copiada!', 'success');
    else showToast(`Chave PIX: ${CHURCH_INFO.pix.chaveExibicao}`, 'info');
  }

  async function copiarPixBrCode() {
    const ok = await copyText(pixCopiaECola);
    if (ok) showToast('PIX Copia-e-Cola copiado! Cole no app do seu banco.', 'success');
    else showToast('Use o QR Code ou a chave telefone 21 96431-4263.', 'info');
  }

  async function copiarCnpj() {
    const ok = await copyText(CHURCH_INFO.cnpj);
    if (ok) showToast(`CNPJ ${CHURCH_INFO.cnpj} copiado!`, 'success');
    else showToast(`CNPJ: ${CHURCH_INFO.cnpj}`, 'info');
  }

  async function enviarFeedback() {
    if (!feedback.trim()) {
      showToast('Escreva sua sugestão antes de enviar.', 'error');
      return;
    }
    setEnviandoFeedback(true);
    const { error } = await supabase
      .from('feedbacks_app')
      .insert({ mensagem: feedback.trim() });
    setEnviandoFeedback(false);

    if (error) {
      showToast(`Erro ao enviar: ${error.message}`, 'error');
    } else {
      setFeedback('');
      showToast('Obrigado! Sua sugestão foi enviada para a equipe.', 'success');
    }
  }

  async function handleLogout() {
    await signOut();
    showToast('Você saiu da sua conta.', 'info');
  }

  const roleLabel =
    perfil?.role === 'admin'
      ? 'PASTOR / ADMIN'
      : perfil?.role === 'lider'
        ? 'LÍDER DE MINISTÉRIO'
        : 'MEMBRO OFICIAL';

  return (
    <ScreenContainer>
      {/* BANNER OFICIAL DE CONTRIBUIÇÃO (PIX BRADESCO) */}
      <View style={styles.pixHero}>
        <View style={styles.pixHeaderRow}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.pixOverline}>DÍZIMOS &amp; OFERTAS</Text>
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
              INSTITUIÇÃO BANCÁRIA
            </Text>
            <Text style={styles.pixBankValue}>{CHURCH_INFO.pix.banco}</Text>
          </View>

          <View style={styles.qrBox}>
            <Image
              source={{ uri: qrCodeUrl }}
              style={styles.qrImg}
              accessibilityLabel="QR Code PIX IBPM Carvalho Ramos"
            />
            <Text style={styles.qrCaption}>{CHURCH_INFO.pix.banco}</Text>
          </View>
        </View>

        <View style={styles.pixButtonsRow}>
          <Button
            label="Copiar Chave PIX"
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
      </View>

      {/* CARTEIRINHA DIGITAL DO MEMBRO + AUTH */}
      {user ? (
        <View style={styles.memberCard}>
          <View style={styles.memberTopRow}>
            <Image source={require('../../assets/icon.png')} style={styles.memberLogo} />
            <View style={{ flex: 1 }}>
              <Text style={styles.memberBadge}>
                {roleLabel} • IBPM CARVALHO RAMOS
              </Text>
              <Text style={styles.memberName}>
                {perfil?.nome_completo || user.email}
              </Text>
              <Text style={styles.memberSub}>
                Ministério: {perfil?.ministerio || 'Congregação'} • Desde{' '}
                {perfil?.membro_desde || '2026'}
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
                label={isAdmin ? 'Painel Admin (Pastor/Secretaria)' : 'Painel de Liderança'}
                icon="settings-outline"
                variant="primary"
                onPress={() => router.push('/admin')}
                style={{ flex: 1 }}
              />
            ) : null}
            <Button
              label="Sair"
              icon="log-out-outline"
              variant="white"
              onPress={handleLogout}
            />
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
                Entre ou crie sua conta para liberar sua carteirinha nominal com QR Code e escalas de voluntários.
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

      {/* ESCALAS DE VOLUNTÁRIOS (Visível para membros logados) */}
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
  pixOverline: {
    color: colors.flameGold,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  pixTitle: {
    ...typography.display,
    color: colors.textInverse,
  },
  pixLogo: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
  },
  pixVerse: {
    ...typography.caption,
    color: colors.textInverseSoft,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  pixVerseRef: {
    color: colors.flameGold,
    fontWeight: '700',
    fontStyle: 'normal',
  },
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
  pixDetailsCol: {
    flex: 1,
    minWidth: 190,
  },
  pixFieldLabel: {
    color: colors.flameGold,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  copyInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  pixKeyValue: {
    color: colors.textInverse,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  pixCnpjValue: {
    color: colors.textInverse,
    fontSize: 15,
    fontWeight: '700',
  },
  pixBankValue: {
    color: colors.textInverseSoft,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  qrBox: {
    backgroundColor: colors.surface,
    padding: spacing.sm,
    borderRadius: radius.md,
    alignItems: 'center',
    gap: 4,
  },
  qrImg: {
    width: 132,
    height: 132,
    borderRadius: 6,
  },
  qrCaption: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.navyDark,
  },
  pixButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  memberCard: {
    backgroundColor: colors.navy,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(201, 150, 59, 0.25)',
  },
  memberTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  memberLogo: {
    width: 42,
    height: 42,
    borderRadius: radius.sm,
  },
  memberBadge: {
    color: colors.flameGold,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  memberName: {
    color: colors.textInverse,
    fontSize: 17,
    fontWeight: '800',
  },
  memberSub: {
    color: colors.textInverseSoft,
    fontSize: 12,
    marginTop: 2,
  },
  memberQrWrap: {
    backgroundColor: colors.surface,
    padding: 4,
    borderRadius: 8,
  },
  memberQr: {
    width: 56,
    height: 56,
  },
  memberActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  refreshLink: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.cyanGlow,
  },
  escalaBox: {
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  escalaTitle: {
    ...typography.bodyBold,
    color: colors.textPrimary,
    flex: 1,
  },
  escalaActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: 4,
  },
  cardTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  cardSub: {
    ...typography.caption,
    color: colors.textSecondary,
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
