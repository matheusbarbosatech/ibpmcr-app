import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import { CHURCH_INFO, buildWhatsAppUrl } from '../lib/churchConfig';
import { AppIcon, ScreenContainer, Card, Badge, Button, AppModal, useToast } from '../components/ui';
import { colors, spacing, radius, typography, fonts } from '../theme/tokens';

const ESCALAS_LOCAL_KEY = 'ibpmcr_escalas_status_v1';

interface EscalaRow {
  id: string;
  titulo_culto: string;
  data_hora: string;
  ministerio: string;
  voluntario_nome: string;
  status: 'pendente' | 'confirmado' | 'troca_solicitada';
  isSeed?: boolean;
}

const SEED_ESCALAS: EscalaRow[] = [
  {
    id: 'seed-e1',
    titulo_culto: 'Domingo de Celebração',
    data_hora: 'Domingo • 17h30 (Chegada)',
    ministerio: 'Salinha Kids',
    voluntario_nome: 'Equipe Ministério Infantil',
    status: 'pendente',
    isSeed: true,
  },
  {
    id: 'seed-e2',
    titulo_culto: 'Domingo de Celebração',
    data_hora: 'Domingo • 17h15 (Passagem de Som)',
    ministerio: 'Louvor',
    voluntario_nome: 'Equipe de Adoração IBPMCR',
    status: 'confirmado',
    isSeed: true,
  },
  {
    id: 'seed-e3',
    titulo_culto: 'Domingo de Celebração',
    data_hora: 'Domingo • 17h30 (Transmissão @ibpmcr)',
    ministerio: 'Mídia & Projeção',
    voluntario_nome: 'Equipe de Mídia, Som e Transmissão',
    status: 'pendente',
    isSeed: true,
  },
  {
    id: 'seed-e4',
    titulo_culto: 'Quarta Profética',
    data_hora: 'Quarta • 19h00 (Acolhimento na Porta)',
    ministerio: 'Recepção',
    voluntario_nome: 'Equipe Diaconato & Recepção',
    status: 'pendente',
    isSeed: true,
  },
  {
    id: 'seed-e5',
    titulo_culto: 'Domingo de Celebração',
    data_hora: 'Domingo • 17h30 (Preparo dos Combos)',
    ministerio: 'Cantina',
    voluntario_nome: 'Departamento Escalado da Semana',
    status: 'confirmado',
    isSeed: true,
  },
];

const MINISTERIOS = ['Todos', 'Salinha Kids', 'Louvor', 'Mídia & Projeção', 'Recepção', 'Cantina'];

export default function EscalasScreen() {
  const { showToast } = useToast();
  const [filtro, setFiltro] = useState('Todos');
  const [filtroOpen, setFiltroOpen] = useState(false);
  const [escalas, setEscalas] = useState<EscalaRow[]>(SEED_ESCALAS);

  const carregar = useCallback(async () => {
    const localRaw = await AsyncStorage.getItem(ESCALAS_LOCAL_KEY).catch(() => null);
    const localMap: Record<string, EscalaRow['status']> = localRaw ? JSON.parse(localRaw) : {};

    const { data, error } = await supabase
      .from('escalas')
      .select('*')
      .order('criado_em', { ascending: false })
      .limit(20);

    if (!error && data && data.length > 0) {
      setEscalas(data as EscalaRow[]);
    } else {
      setEscalas(
        SEED_ESCALAS.map((e) => ({
          ...e,
          status: localMap[e.id] || e.status,
        }))
      );
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const filtradas = useMemo(
    () => (filtro === 'Todos' ? escalas : escalas.filter((e) => e.ministerio === filtro)),
    [escalas, filtro]
  );

  async function atualizarStatus(item: EscalaRow, status: 'confirmado' | 'troca_solicitada') {
    setEscalas((prev) => prev.map((e) => (e.id === item.id ? { ...e, status } : e)));

    if (!item.isSeed) {
      await supabase.from('escalas').update({ status }).eq('id', item.id);
    } else {
      const localRaw = await AsyncStorage.getItem(ESCALAS_LOCAL_KEY).catch(() => null);
      const localMap: Record<string, string> = localRaw ? JSON.parse(localRaw) : {};
      localMap[item.id] = status;
      await AsyncStorage.setItem(ESCALAS_LOCAL_KEY, JSON.stringify(localMap));
    }

    showToast(
      status === 'confirmado'
        ? `Presença confirmada em ${item.ministerio}! Deus abençoe seu serviço.`
        : `Pedido de troca registrado em ${item.ministerio}. Avise o líder no WhatsApp!`,
      'success'
    );
  }

  function avisarLider(item: EscalaRow) {
    const msg = `📋 *Escala IBPMCR — ${item.ministerio}*\nCulto: ${item.titulo_culto} (${item.data_hora})\nStatus: ${item.status === 'confirmado' ? 'Confirmado ✅' : 'Solicitando troca 🔄'}`;
    Linking.openURL(buildWhatsAppUrl(CHURCH_INFO.whatsappSecretaria, msg));
  }

  return (
    <ScreenContainer>
      <View style={styles.hero}>
        <Badge label="Voluntários & Ministérios • IBPMCR" tone="gold" />
        <Text style={styles.heroTitle}>Escalas da Semana</Text>
        <Text style={styles.heroSub}>
          Confira seu ministério, confirme presença com 1 toque ou peça troca antecipada para que nenhum culto fique descoberto.
        </Text>
      </View>

      {/* FILTRO COMPACTO EM DROPDOWN (ZERO PAREDE DE 6 BOTÕES SOLTOS!) */}
      <TouchableOpacity
        onPress={() => setFiltroOpen(true)}
        style={styles.dropdownBar}
        accessibilityRole="button"
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <AppIcon name="clipboard-outline" size={16} color={colors.heartRed} />
          <Text style={styles.dropdownText}>Ministério: {filtro}</Text>
        </View>
        <Text style={styles.dropdownAction}>Alterar ▾</Text>
      </TouchableOpacity>

      <AppModal
        visible={filtroOpen}
        title="Filtrar por Ministério"
        onClose={() => setFiltroOpen(false)}
      >
        <View style={{ gap: 6 }}>
          {MINISTERIOS.map((m) => {
            const active = filtro === m;
            return (
              <TouchableOpacity
                key={m}
                onPress={() => {
                  setFiltro(m);
                  setFiltroOpen(false);
                }}
                style={[styles.modalItem, active && styles.modalItemActive]}
              >
                <Text style={[styles.modalItemText, active && { color: '#FFFFFF' }]}>{m}</Text>
                {active ? <AppIcon name="checkmark-circle" size={18} color="#FFFFFF" /> : null}
              </TouchableOpacity>
            );
          })}
        </View>
      </AppModal>

      <View style={{ gap: spacing.md }}>
        {filtradas.map((e) => {
          const badgeTone =
            e.status === 'confirmado'
              ? 'green'
              : e.status === 'troca_solicitada'
                ? 'red'
                : 'gold';
          const badgeLabel =
            e.status === 'confirmado'
              ? 'Confirmado ✅'
              : e.status === 'troca_solicitada'
                ? 'Troca Solicitada 🔄'
                : 'Aguardando Confirmação';
          return (
            <Card key={e.id}>
              <View style={styles.rowBetween}>
                <Badge label={e.ministerio} tone="blue" />
                <Badge label={badgeLabel} tone={badgeTone} />
              </View>
              <Text style={styles.title}>{e.titulo_culto}</Text>
              <Text style={styles.meta}>
                ⏰ {e.data_hora} · 👤 {e.voluntario_nome}
              </Text>
              <View style={styles.btnRow}>
                <Button
                  label="Estarei lá"
                  icon="checkmark-circle-outline"
                  variant="navy"
                  onPress={() => atualizarStatus(e, 'confirmado')}
                  style={{ flex: 1 }}
                />
                <Button
                  label="Pedir Troca"
                  variant="outline"
                  onPress={() => atualizarStatus(e, 'troca_solicitada')}
                />
                <TouchableOpacity onPress={() => avisarLider(e)} style={styles.zapIconBtn}>
                  <AppIcon name="logo-whatsapp" size={18} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </Card>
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
  dropdownBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
  },
  dropdownText: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  dropdownAction: { fontSize: 12.5, fontWeight: '800', color: colors.heartRed },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  modalItemActive: { backgroundColor: colors.heartRed },
  modalItemText: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  title: { ...typography.h3, color: colors.textPrimary },
  meta: { fontSize: 13, color: colors.textSecondary },
  btnRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  zapIconBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.whatsapp,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
