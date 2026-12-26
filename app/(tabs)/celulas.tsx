import { useEffect, useState, useCallback, useMemo } from 'react';
import { View, Text, TextInput, Linking, StyleSheet } from 'react-native';
import { supabase } from '../../lib/supabase';
import { CHURCH_INFO, buildWhatsAppUrl } from '../../lib/churchConfig';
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
import { colors, spacing, radius, typography } from '../../theme/tokens';

interface Celula {
  id: string;
  nome: string;
  dia_horario: string;
  bairro: string;
  lider: string;
  whatsapp_lider?: string | null;
}

export default function CelulasScreen() {
  const { showToast } = useToast();
  const [celulas, setCelulas] = useState<Celula[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busca, setBusca] = useState('');

  // Modal de inscrição
  const [celulaSelecionada, setCelulaSelecionada] = useState<Celula | null>(null);
  const [nome, setNome] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [enviando, setEnviando] = useState(false);

  const carregar = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase.from('celulas').select('*');
    if (err) setError(err.message);
    else setCelulas(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const filtradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    if (!q) return celulas;
    return celulas.filter(
      (c) =>
        c.nome.toLowerCase().includes(q) ||
        c.bairro.toLowerCase().includes(q) ||
        c.dia_horario.toLowerCase().includes(q) ||
        c.lider.toLowerCase().includes(q)
    );
  }, [celulas, busca]);

  async function confirmarParticipacao() {
    if (!celulaSelecionada) return;
    if (!nome.trim() || !whatsapp.trim()) {
      showToast('Preencha seu nome e WhatsApp para o líder entrar em contato.', 'error');
      return;
    }

    setEnviando(true);
    const { error: err } = await supabase.from('inscricoes_celulas').insert({
      celula_id: celulaSelecionada.id,
      nome_membro: nome.trim(),
      whatsapp: whatsapp.trim(),
    });
    setEnviando(false);

    if (err) {
      showToast(`Erro ao enviar solicitação: ${err.message}`, 'error');
    } else {
      const celulaNome = celulaSelecionada.nome;
      setCelulaSelecionada(null);
      setNome('');
      setWhatsapp('');
      showToast(`Solicitação enviada para "${celulaNome}"!`, 'success');
    }
  }

  function abrirWhatsApp(c: Celula) {
    const numero = c.whatsapp_lider || CHURCH_INFO.whatsappSecretaria;
    const msg = `Olá! Vi a *${c.nome}* (${c.dia_horario} - ${c.bairro}) no app da IBPM Carvalho Ramos e gostaria de participar!`;
    Linking.openURL(buildWhatsAppUrl(numero, msg));
  }

  return (
    <ScreenContainer>
      <View style={styles.intro}>
        <Badge label="SEGUNDAS-FEIRAS • 19H30" tone="red" />
        <Text style={styles.introTitle}>RCA — Reunião de Corações Ardentes</Text>
        <Text style={styles.introSub}>
          Encontre uma RCA perto da sua casa em Campo Grande, Carvalho Ramos e região para crescer na Palavra, orar e viver comunhão real nos lares.
        </Text>
      </View>

      <View style={styles.searchWrap}>
        <AppIcon name="search" size={18} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por bairro, condomínio, líder ou nome da RCA..."
          placeholderTextColor={colors.textMuted}
          value={busca}
          onChangeText={setBusca}
        />
      </View>

      {loading ? (
        <>
          <SkeletonCard lines={3} />
          <SkeletonCard lines={3} />
        </>
      ) : error ? (
        <ErrorState message={error} onRetry={carregar} />
      ) : filtradas.length === 0 ? (
        <EmptyState
          icon="people-outline"
          title="Nenhuma célula encontrada"
          description={
            busca
              ? 'Tente buscar por outro bairro ou limpe o filtro.'
              : 'As células da IBPM Carvalho Ramos serão listadas aqui.'
          }
          actionLabel={busca ? 'Limpar busca' : undefined}
          onAction={busca ? () => setBusca('') : undefined}
        />
      ) : (
        <View style={{ gap: spacing.md }}>
          {filtradas.map((c) => (
            <Card key={c.id}>
              <Badge label={c.dia_horario} tone="gold" />
              <Text style={styles.title}>{c.nome}</Text>
              <View style={styles.metaRow}>
                <AppIcon name="location-outline" size={15} color={colors.textMuted} />
                <Text style={styles.metaText}>Bairro: {c.bairro}</Text>
              </View>
              <View style={styles.metaRow}>
                <AppIcon name="person-outline" size={15} color={colors.textMuted} />
                <Text style={styles.metaText}>Líder: {c.lider}</Text>
              </View>
              <View style={styles.actionsRow}>
                <Button
                  label="Quero Participar"
                  icon="checkmark-circle-outline"
                  variant="navy"
                  onPress={() => setCelulaSelecionada(c)}
                  style={{ flex: 1 }}
                />
                <Button
                  label="WhatsApp"
                  icon="logo-whatsapp"
                  variant="whatsapp"
                  onPress={() => abrirWhatsApp(c)}
                />
              </View>
            </Card>
          ))}
        </View>
      )}

      <AppModal
        visible={!!celulaSelecionada}
        title={celulaSelecionada ? `Participar: ${celulaSelecionada.nome}` : ''}
        onClose={() => setCelulaSelecionada(null)}
      >
        <Text style={styles.modalSub}>
          Deixe seu contato para a liderança te enviar o endereço certinho do encontro.
        </Text>
        <View style={styles.field}>
          <Text style={styles.label}>Seu nome *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: João Pedro"
            placeholderTextColor={colors.textMuted}
            value={nome}
            onChangeText={setNome}
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Seu WhatsApp *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: (21) 99999-9999"
            placeholderTextColor={colors.textMuted}
            keyboardType="phone-pad"
            value={whatsapp}
            onChangeText={setWhatsapp}
          />
        </View>
        <Button
          label="Enviar Solicitação"
          icon="send"
          variant="primary"
          loading={enviando}
          onPress={confirmarParticipacao}
        />
      </AppModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  intro: { gap: spacing.xs },
  introTitle: { ...typography.h1, color: colors.textPrimary },
  introSub: { ...typography.body, color: colors.textSecondary },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 46,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    paddingVertical: spacing.sm,
  },
  title: { ...typography.h2, color: colors.textPrimary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { ...typography.caption, color: colors.textSecondary },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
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
});
