import { useEffect, useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { supabase } from '../../lib/supabase';
import {
  AppIcon,
  ScreenContainer,
  Card,
  Badge,
  Button,
  SkeletonCard,
  EmptyState,
  ErrorState,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius, typography } from '../../theme/tokens';

interface PedidoOracao {
  id: string;
  autor: string;
  pedido: string;
  orando_count: number;
  criado_em?: string;
}

const CATEGORIAS = ['Família', 'Saúde', 'Emprego', 'Gratidão', 'Espiritual'];

export default function OracaoScreen() {
  const { showToast } = useToast();
  const [pedidos, setPedidos] = useState<PedidoOracao[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [autor, setAutor] = useState('');
  const [categoria, setCategoria] = useState('Família');
  const [texto, setTexto] = useState('');
  const [privado, setPrivado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [oradosIds, setOradosIds] = useState<Record<string, boolean>>({});

  const carregar = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('pedidos_oracao')
      .select('*')
      .eq('privado', false)
      .order('criado_em', { ascending: false });

    if (err) setError(err.message);
    else setPedidos(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function enviar() {
    if (!texto.trim()) {
      showToast('Escreva seu pedido de oração antes de enviar.', 'error');
      return;
    }

    setEnviando(true);
    const autorFinal = autor.trim() || 'Irmão(ã) da IBPMCR';
    const pedidoFormatado = `[${categoria}] ${texto.trim()}`;

    const { error: err } = await supabase.from('pedidos_oracao').insert({
      autor: autorFinal,
      pedido: pedidoFormatado,
      privado,
    });
    setEnviando(false);

    if (err) {
      showToast(`Erro ao enviar: ${err.message}`, 'error');
    } else {
      setTexto('');
      showToast(
        privado
          ? 'Pedido enviado em sigilo para a equipe pastoral!'
          : 'Pedido publicado no mural de intercessão!',
        'success'
      );
      if (!privado) carregar();
    }
  }

  async function orar(id: string, atual: number) {
    if (oradosIds[id]) {
      showToast('Você já registrou sua oração por este pedido!', 'info');
      return;
    }

    // Atualização otimista na UI
    setOradosIds((prev) => ({ ...prev, [id]: true }));
    setPedidos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, orando_count: p.orando_count + 1 } : p))
    );

    // Tenta função RPC segura primeiro; se ainda não migrada, faz fallback para update
    const { error: rpcErr } = await supabase.rpc('incrementar_oracao', { pedido_id: id });
    if (rpcErr) {
      await supabase
        .from('pedidos_oracao')
        .update({ orando_count: atual + 1 })
        .eq('id', id);
    }

    showToast('Obrigado por interceder!', 'success');
  }

  return (
    <ScreenContainer>
      <Card>
        <Badge label="Intercessão IBPMCR" tone="red" />
        <Text style={styles.title}>Enviar Pedido de Oração</Text>

        <View style={styles.chipsRow}>
          {CATEGORIAS.map((cat) => {
            const active = categoria === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setCategoria(cat)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TextInput
          style={styles.inputSingle}
          placeholder="Seu nome (opcional — deixe em branco para anônimo)"
          placeholderTextColor={colors.textMuted}
          value={autor}
          onChangeText={setAutor}
        />

        <TextInput
          style={styles.inputMulti}
          placeholder="Compartilhe seu pedido ou motivo de gratidão..."
          placeholderTextColor={colors.textMuted}
          multiline
          textAlignVertical="top"
          value={texto}
          onChangeText={setTexto}
        />

        <TouchableOpacity
          onPress={() => setPrivado(!privado)}
          style={styles.checkRow}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: privado }}
        >
          <AppIcon
            name={privado ? 'checkbox' : 'square-outline'}
            size={20}
            color={privado ? colors.navy : colors.textMuted}
          />
          <Text style={styles.checkLabel}>
            Enviar em sigilo apenas para os pastores (não aparece no mural público)
          </Text>
        </TouchableOpacity>

        <Button
          label="Enviar Pedido de Oração"
          icon="send"
          variant="primary"
          loading={enviando}
          onPress={enviar}
        />
      </Card>

      <Text style={styles.sectionTitle}>Mural da Comunidade</Text>

      {loading ? (
        <>
          <SkeletonCard lines={2} />
          <SkeletonCard lines={2} />
        </>
      ) : error ? (
        <ErrorState message={error} onRetry={carregar} />
      ) : pedidos.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title="Nenhum pedido no mural ainda"
          description="Seja o primeiro a compartilhar um pedido de oração ou agradecimento."
        />
      ) : (
        <View style={{ gap: spacing.md }}>
          {pedidos.map((p) => {
            const jaOrei = !!oradosIds[p.id];
            return (
              <Card key={p.id}>
                <View style={styles.authorRow}>
                  <View style={styles.avatar}>
                    <AppIcon name="person" size={14} color={colors.navy} />
                  </View>
                  <Text style={styles.authorName}>{p.autor}</Text>
                </View>
                <Text style={styles.pedidoText}>{p.pedido}</Text>
                <Button
                  label={
                    jaOrei
                      ? `Você está orando (${p.orando_count})`
                      : `Estou orando (${p.orando_count})`
                  }
                  icon={jaOrei ? 'heart' : 'heart-outline'}
                  variant={jaOrei ? 'navy' : 'outline'}
                  onPress={() => orar(p.id, p.orando_count)}
                  style={{ marginTop: spacing.xs }}
                />
              </Card>
            );
          })}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.h2, color: colors.textPrimary },
  sectionTitle: { ...typography.h2, color: colors.textPrimary, marginTop: spacing.xs },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  chipText: { fontSize: 12, fontWeight: '700', color: colors.textSecondary },
  chipTextActive: { color: colors.textInverse },
  inputSingle: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 14,
    color: colors.textPrimary,
  },
  inputMulti: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    padding: spacing.md,
    minHeight: 86,
    fontSize: 14,
    color: colors.textPrimary,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  checkLabel: { ...typography.caption, color: colors.textSecondary, flex: 1 },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: colors.cyanSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorName: { ...typography.bodyBold, color: colors.textPrimary },
  pedidoText: { ...typography.body, color: colors.textSecondary },
});
