import { useEffect, useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { FACE_A_FACE_EVENT } from '../../lib/churchConfig';
import { Campanha8DiasCard } from '../../components/Campanha8DiasCard';
import { getEstadoCampanha8Dias } from '../../lib/campanhaAtual';
import {
  AppIcon,
  ScreenContainer,
  Card,
  Badge,
  Button,
  SkeletonCard,
  EmptyState,
  ErrorState,
  AppModal,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius, typography, fonts } from '../../theme/tokens';

interface Evento {
  id: string;
  titulo: string;
  data_hora: string;
  local: string;
  descricao?: string;
}

export default function AgendaScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal de inscrição real
  const [eventoSelecionado, setEventoSelecionado] = useState<Evento | null>(null);
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [enviando, setEnviando] = useState(false);

  const carregarEventos = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('eventos')
      .select('*')
      .order('criado_em', { ascending: true });

    if (err) setError(err.message);
    else {
      const campVisivel = getEstadoCampanha8Dias().visivel;
      const lista = (data || []).filter((ev: Evento) =>
        campVisivel ? true : !/8 dias de novos come/i.test(`${ev.titulo} ${ev.descricao || ''}`)
      );
      setEventos(lista);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    carregarEventos();
  }, [carregarEventos]);

  async function enviarInscricao() {
    if (!eventoSelecionado) return;
    if (!nome.trim()) {
      showToast('Digite seu nome completo para confirmar.', 'error');
      return;
    }

    setEnviando(true);
    const { error: err } = await supabase.from('inscricoes_eventos').insert({
      evento_id: eventoSelecionado.id,
      nome_membro: nome.trim(),
      telefone: telefone.trim() || null,
    });
    setEnviando(false);

    if (err) {
      showToast(`Erro ao inscrever: ${err.message}`, 'error');
    } else {
      const titulo = eventoSelecionado.titulo;
      setEventoSelecionado(null);
      setNome('');
      setTelefone('');
      showToast(`Presença confirmada em "${titulo}"!`, 'success');
    }
  }

  return (
    <ScreenContainer>
      <View style={styles.intro}>
        <Text style={styles.introTitle}>Programação & Cultos</Text>
        <Text style={styles.introSub}>
          Confirme sua presença nos cultos especiais, batismos e conferências da IBPM Carvalho Ramos.
        </Text>
      </View>

      {/* CAMPANHA PROGRAMADA: 8 DIAS DE NOVOS COMEÇOS (AUTO-ENCERRA EM 10/01 23H59) */}
      <Campanha8DiasCard />

      {/* EVENTO ESPECIAL: FACE A FACE */}
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={() => router.push('/face-a-face')}
        style={styles.faceCard}
        accessibilityRole="button"
      >
        <Text style={styles.faceOverline}>EVENTO ESPECIAL • DATA A CONFIRMAR</Text>
        <Text style={styles.faceTitle}>{FACE_A_FACE_EVENT.titulo}</Text>
        <Text style={styles.faceSub}>
          {FACE_A_FACE_EVENT.subtitulo} — Inscrição ({FACE_A_FACE_EVENT.valorTexto}), PIX CNPJ e canais oficiais.
        </Text>
        <View style={styles.faceBtn}>
          <Text style={styles.faceBtnText}>Ver Detalhes e Fazer Inscrição</Text>
          <AppIcon name="arrow-forward" size={15} color={FACE_A_FACE_EVENT.colors.bg} />
        </View>
      </TouchableOpacity>

      {loading ? (
        <>
          <SkeletonCard lines={3} />
          <SkeletonCard lines={3} />
        </>
      ) : error ? (
        <ErrorState message={error} onRetry={carregarEventos} />
      ) : eventos.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title="Nenhum evento agendado"
          description="Em breve publicaremos a agenda atualizada da igreja."
        />
      ) : (
        <View style={{ gap: spacing.md }}>
          {eventos.map((ev) => (
            <Card key={ev.id}>
              <Badge label={ev.data_hora} tone="blue" />
              <Text style={styles.title}>{ev.titulo}</Text>
              <View style={styles.metaRow}>
                <AppIcon name="location-outline" size={15} color={colors.textMuted} />
                <Text style={styles.metaText}>{ev.local}</Text>
              </View>
              {ev.descricao ? <Text style={styles.desc}>{ev.descricao}</Text> : null}
              <Button
                label="Confirmar Presença"
                icon="checkmark-circle-outline"
                variant="navy"
                onPress={() => setEventoSelecionado(ev)}
                style={{ marginTop: spacing.xs }}
              />
            </Card>
          ))}
        </View>
      )}

      <AppModal
        visible={!!eventoSelecionado}
        title={eventoSelecionado ? `Inscrição: ${eventoSelecionado.titulo}` : ''}
        onClose={() => setEventoSelecionado(null)}
      >
        <Text style={styles.modalSub}>
          Preencha seus dados para a secretaria organizar a recepção do evento.
        </Text>
        <View style={styles.field}>
          <Text style={styles.label}>Seu nome completo *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Maria da Silva"
            placeholderTextColor={colors.textMuted}
            value={nome}
            onChangeText={setNome}
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>WhatsApp (opcional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: (21) 99999-9999"
            placeholderTextColor={colors.textMuted}
            keyboardType="phone-pad"
            value={telefone}
            onChangeText={setTelefone}
          />
        </View>
        <Button
          label="Confirmar minha presença"
          icon="checkmark-done"
          variant="primary"
          loading={enviando}
          onPress={enviarInscricao}
        />
      </AppModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  intro: { gap: spacing.xs },
  introTitle: { ...typography.h1, color: colors.textPrimary },
  introSub: { ...typography.body, color: colors.textSecondary },
  title: { ...typography.h2, color: colors.textPrimary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { ...typography.caption, color: colors.textMuted, flex: 1 },
  desc: { ...typography.body, color: colors.textSecondary },
  modalSub: { ...typography.caption, color: colors.textSecondary },
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 15,
    color: colors.textPrimary,
  },
  faceCard: {
    backgroundColor: FACE_A_FACE_EVENT.colors.bg,
    borderWidth: 1,
    borderColor: 'rgba(230, 180, 103, 0.45)',
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  faceOverline: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    color: FACE_A_FACE_EVENT.colors.gold,
  },
  faceTitle: {
    fontFamily: fonts.serif,
    fontSize: 24,
    fontWeight: '700',
    color: FACE_A_FACE_EVENT.colors.gold,
    letterSpacing: 1.5,
  },
  faceSub: {
    fontSize: 13,
    lineHeight: 19,
    color: FACE_A_FACE_EVENT.colors.cream,
  },
  faceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: FACE_A_FACE_EVENT.colors.gold,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    marginTop: spacing.xs,
  },
  faceBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: FACE_A_FACE_EVENT.colors.bg,
  },
});
