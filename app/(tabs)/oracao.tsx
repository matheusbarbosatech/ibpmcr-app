import { useEffect, useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, Linking, StyleSheet } from 'react-native';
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
  useToast,
} from '../../components/ui';
import { colors, spacing, radius, typography, fonts } from '../../theme/tokens';

interface PedidoOracao {
  id: string;
  autor: string;
  pedido: string;
  orando_count: number;
  criado_em?: string;
}

type OracaoTab = 'refugio' | 'mural' | 'testemunhos' | 'gabinete';

const CATEGORIAS = ['Urgente / Saúde', 'Família', 'Emprego', 'Gratidão', 'Espiritual'];

const BOTOES_REFUGIO = [
  'Estou cansado(a) e não sei explicar o que sinto.',
  'O peito está pesado hoje, só peço uma oração em silêncio.',
  'Me sinto invisível ou sozinho(a) mesmo no meio de muita gente.',
  'Ansiedade ou insônia — precisando de paz para conseguir descansar.',
  'Luta silenciosa na família, saúde ou finanças.',
];

export default function OracaoScreen() {
  const { showToast } = useToast();
  const [subTab, setSubTab] = useState<OracaoTab>('refugio');

  // Refúgio Silencioso
  const [refugioEnviado, setRefugioEnviado] = useState<string | null>(null);
  const [enviandoRefugio, setEnviandoRefugio] = useState(false);
  const [modoNoturno, setModoNoturno] = useState(false);

  // Mural
  const [pedidos, setPedidos] = useState<PedidoOracao[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [autor, setAutor] = useState('');
  const [categoria, setCategoria] = useState('Família');
  const [texto, setTexto] = useState('');
  const [privado, setPrivado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [oradosIds, setOradosIds] = useState<Record<string, boolean>>({});

  // Testemunhos
  const [testemunhos, setTestemunhos] = useState<any[]>([
    {
      id: 't-seed-1',
      titulo: 'Cura e Livramento em Família',
      descricao:
        'Agradecemos ao Senhor pelas curas, respostas de oração e milagres vividos em nossa igreja ao longo de 2026.',
      autor: 'Comunidade IBPMCR',
    },
  ]);
  const [testTitulo, setTestTitulo] = useState('');
  const [testTexto, setTestTexto] = useState('');
  const [testAutor, setTestAutor] = useState('');

  // Gabinete Pastoral
  const [gabNome, setGabNome] = useState('');
  const [gabZap, setGabZap] = useState('');
  const [gabAssunto, setGabAssunto] = useState('');
  const [gabHorario, setGabHorario] = useState('Após o culto de Quarta ou Domingo');
  const [enviandoGab, setEnviandoGab] = useState(false);

  const carregar = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [resOracao, resTest] = await Promise.all([
      supabase
        .from('pedidos_oracao')
        .select('*')
        .eq('privado', false)
        .order('criado_em', { ascending: false }),
      supabase
        .from('comunidade_itens')
        .select('*')
        .eq('tipo', 'testemunho')
        .eq('ativo', true)
        .order('criado_em', { ascending: false }),
    ]);

    if (resOracao.error) setError(resOracao.error.message);
    else setPedidos(resOracao.data || []);

    if (!resTest.error && resTest.data && resTest.data.length > 0) {
      setTestemunhos(resTest.data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function acionarRefugio(frase: string) {
    setEnviandoRefugio(true);
    await supabase.from('pedidos_oracao').insert({
      autor: 'Anônimo (Refúgio Silencioso)',
      pedido: `[Refúgio Silencioso] ${frase}`,
      privado: true,
    });
    setEnviandoRefugio(false);
    setRefugioEnviado(frase);
    showToast('Seu pedido chegou em sigilo ao coração da liderança. Você não está sozinho(a).', 'success');
  }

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
    setOradosIds((prev) => ({ ...prev, [id]: true }));
    setPedidos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, orando_count: p.orando_count + 1 } : p))
    );
    const { error: rpcErr } = await supabase.rpc('incrementar_oracao', { pedido_id: id });
    if (rpcErr) {
      await supabase.from('pedidos_oracao').update({ orando_count: atual + 1 }).eq('id', id);
    }
    showToast('Obrigado por interceder!', 'success');
  }

  async function publicarTestemunho() {
    if (!testTitulo.trim() || !testTexto.trim()) {
      showToast('Preencha o título e conte brevemente o que Deus fez.', 'error');
      return;
    }
    await supabase.from('comunidade_itens').insert({
      tipo: 'testemunho',
      titulo: testTitulo.trim(),
      descricao: testTexto.trim(),
      autor: testAutor.trim() || 'Irmão(ã) da IBPMCR',
      categoria: 'Milagre',
    });
    setTestemunhos((prev) => [
      {
        id: String(Date.now()),
        titulo: testTitulo.trim(),
        descricao: testTexto.trim(),
        autor: testAutor.trim() || 'Irmão(ã) da IBPMCR',
      },
      ...prev,
    ]);
    setTestTitulo('');
    setTestTexto('');
    setTestAutor('');
    showToast('Testemunho publicado! Glória a Deus pela sua vitória.', 'success');
  }

  async function agendarGabinete() {
    if (!gabNome.trim() || !gabZap.trim() || !gabAssunto.trim()) {
      showToast('Informe seu nome, WhatsApp e o assunto para o pastor te retornar em sigilo.', 'error');
      return;
    }
    setEnviandoGab(true);
    await supabase.from('gabinete_pedidos').insert({
      nome: gabNome.trim(),
      whatsapp: gabZap.trim(),
      assunto: gabAssunto.trim(),
      preferencia_horario: gabHorario.trim(),
    });
    setEnviandoGab(false);
    setGabNome('');
    setGabZap('');
    setGabAssunto('');
    showToast('Pedido de Gabinete enviado em sigilo absoluto para o Pr. Anderson!', 'success');
  }

  return (
    <ScreenContainer>
      {/* ABAS INTERNAS */}
      <View style={styles.subTabsRow}>
        {(
          [
            { k: 'refugio', l: 'Refúgio 1-Toque' },
            { k: 'mural', l: 'Mural de Clamor' },
            { k: 'testemunhos', l: 'Testemunhos' },
            { k: 'gabinete', l: 'Gabinete' },
          ] as Array<{ k: OracaoTab; l: string }>
        ).map((t) => {
          const active = subTab === t.k;
          return (
            <TouchableOpacity
              key={t.k}
              onPress={() => setSubTab(t.k)}
              style={[styles.subTabPill, active && styles.subTabPillActive]}
            >
              <Text style={[styles.subTabText, active && styles.subTabTextActive]}>{t.l}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* 1. REFÚGIO SILENCIOSO (ACOLHIMENTO ANÔNIMO 1-CLIQUE) */}
      {subTab === 'refugio' ? (
        <View style={{ gap: spacing.md }}>
          <View style={styles.refugioHero}>
            <Badge label="REFÚGIO SILENCIOSO • 100% ANÔNIMO" tone="gold" />
            <Text style={styles.refugioTitle}>Como está o seu coração hoje?</Text>
            <Text style={styles.refugioSub}>
              Sem precisar subir ao altar ou digitar textos longos: toque em uma frase abaixo e nossa liderança pastoral levantará uma oração em sigilo pela sua vida.
            </Text>
          </View>

          {refugioEnviado ? (
            <Card style={styles.comfortCard}>
              <Badge label="Você não está sozinho(a)" tone="green" />
              <Text style={styles.title}>Seu clamor chegou ao coração da liderança</Text>
              <Text style={styles.pedidoText}>
                "{refugioEnviado}"{'\n\n'}
                Uma oração está sendo levantada por você em sigilo. Se sentir paz para conversar com o Pr. Anderson, você pode agendar um Gabinete discreto na aba ao lado.
              </Text>
              <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
                <Button
                  label="Agendar Gabinete"
                  variant="navy"
                  onPress={() => setSubTab('gabinete')}
                />
                <Button
                  label="Enviar outro"
                  variant="outline"
                  onPress={() => setRefugioEnviado(null)}
                />
              </View>
            </Card>
          ) : (
            <View style={{ gap: spacing.sm }}>
              {BOTOES_REFUGIO.map((frase) => (
                <TouchableOpacity
                  key={frase}
                  disabled={enviandoRefugio}
                  onPress={() => acionarRefugio(frase)}
                  style={styles.refugioBtn}
                  accessibilityRole="button"
                >
                  <View style={styles.refugioIcon}>
                    <AppIcon name="heart-outline" size={18} color={colors.heartRed} />
                  </View>
                  <Text style={styles.refugioBtnText}>{frase}</Text>
                  <AppIcon name="arrow-forward" size={16} color={colors.textMuted} />
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* MODO DEVOCIONAL NOTURNO ("Larga o telefone e dobra o joelho") */}
          <Card style={modoNoturno ? styles.nightCard : undefined}>
            <View style={styles.rowBetween}>
              <Badge label="Devocional Noturno" tone={modoNoturno ? 'gold' : 'blue'} />
              <TouchableOpacity onPress={() => setModoNoturno(!modoNoturno)}>
                <Text style={[styles.toggleNight, modoNoturno && { color: colors.flameGold }]}>
                  {modoNoturno ? 'Voltar ao claro' : 'Ativar modo descanso'}
                </Text>
              </TouchableOpacity>
            </View>
            <Text style={[styles.title, modoNoturno && { color: colors.textInverse }]}>
              Insônia ou mente acelerada de madrugada?
            </Text>
            <Text style={[styles.pedidoText, modoNoturno && { color: colors.textInverseSoft }]}>
              "Em paz também me deitarei e dormirei, porque só tu, Senhor, me fazes habitar em segurança." (Salmos 4:8). Respire fundo, entregue o amanhã nas mãos de Deus, deixe o celular de lado e descanse.
            </Text>
          </Card>

          {/* APOIO DE FÉ + SAÚDE MENTAL & PROTEÇÃO */}
          <Card style={styles.careCard}>
            <Text style={styles.careTitle}>Fé, Cuidado Emocional &amp; Proteção</Text>
            <Text style={styles.careSub}>
              Na IBPMCR cremos em milagres e também valorizamos o cuidado médico e psicológico. Se estiver em crise aguda, ligue grátis para o CVV (188). Em casos de violência doméstica ou abuso, denuncie no 180 ou fale em sigilo com a equipe pastoral.
            </Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
              <Button
                label="Ligar CVV (188)"
                variant="outline"
                onPress={() => Linking.openURL('tel:188')}
              />
              <Button
                label="Central 180"
                variant="outline"
                onPress={() => Linking.openURL('tel:180')}
              />
            </View>
          </Card>
        </View>
      ) : null}

      {/* 2. MURAL DE CLAMOR */}
      {subTab === 'mural' ? (
        <View style={{ gap: spacing.md }}>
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
              placeholder="Compartilhe seu pedido, enfermo ou motivo de gratidão..."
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
                const isUrgente = p.pedido.toLowerCase().includes('urgente') || p.pedido.toLowerCase().includes('saúde');
                return (
                  <Card key={p.id} style={isUrgente ? { borderColor: colors.heartRed } : undefined}>
                    <View style={styles.rowBetween}>
                      <View style={styles.authorRow}>
                        <View style={styles.avatar}>
                          <AppIcon name="person" size={14} color={colors.navy} />
                        </View>
                        <Text style={styles.authorName}>{p.autor}</Text>
                      </View>
                      {isUrgente ? <Badge label="Clamor / Saúde" tone="red" /> : null}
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
        </View>
      ) : null}

      {/* 3. MURAL DE TESTEMUNHOS */}
      {subTab === 'testemunhos' ? (
        <View style={{ gap: spacing.md }}>
          <Card>
            <Badge label="Respostas de Oração" tone="gold" />
            <Text style={styles.title}>Compartilhar Testemunho</Text>
            <TextInput
              style={styles.inputSingle}
              placeholder="Título (Ex: Porta de emprego aberta, Cura...)"
              placeholderTextColor={colors.textMuted}
              value={testTitulo}
              onChangeText={setTestTitulo}
            />
            <TextInput
              style={styles.inputMulti}
              placeholder="Conte brevemente o que Deus fez para edificar a fé dos irmãos..."
              placeholderTextColor={colors.textMuted}
              multiline
              textAlignVertical="top"
              value={testTexto}
              onChangeText={setTestTexto}
            />
            <TextInput
              style={styles.inputSingle}
              placeholder="Seu nome (opcional)"
              placeholderTextColor={colors.textMuted}
              value={testAutor}
              onChangeText={setTestAutor}
            />
            <Button
              label="Publicar Testemunho"
              icon="star-outline"
              variant="primary"
              onPress={publicarTestemunho}
            />
          </Card>

          {testemunhos.map((t) => (
            <Card key={t.id}>
              <Badge label="Glória a Deus" tone="green" />
              <Text style={styles.title}>{t.titulo}</Text>
              <Text style={styles.pedidoText}>{t.descricao}</Text>
              <Text style={styles.checkLabel}>Por {t.autor || 'Irmão(ã) IBPMCR'}</Text>
            </Card>
          ))}
        </View>
      ) : null}

      {/* 4. AGENDAMENTO DE GABINETE PASTORAL */}
      {subTab === 'gabinete' ? (
        <Card>
          <Badge label="Sigilo Absoluto • Aconselhamento" tone="red" />
          <Text style={styles.title}>Agendar Gabinete Pastoral</Text>
          <Text style={styles.pedidoText}>
            Precisa conversar em particular com o Pr. Anderson ou a equipe pastoral sobre sua vida, família ou caminhada espiritual? Deixe seu pedido aqui em sigilo sem precisar abordar ninguém na saída do culto.
          </Text>

          <TextInput
            style={styles.inputSingle}
            placeholder="Seu nome *"
            placeholderTextColor={colors.textMuted}
            value={gabNome}
            onChangeText={setGabNome}
          />
          <TextInput
            style={styles.inputSingle}
            placeholder="Seu WhatsApp para retorno discreto *"
            placeholderTextColor={colors.textMuted}
            keyboardType="phone-pad"
            value={gabZap}
            onChangeText={setGabZap}
          />
          <TextInput
            style={styles.inputSingle}
            placeholder="Melhor dia/horário (Ex: Quarta após o culto)"
            placeholderTextColor={colors.textMuted}
            value={gabHorario}
            onChangeText={setGabHorario}
          />
          <TextInput
            style={styles.inputMulti}
            placeholder="Resumo do assunto (opcionalmente breve) *"
            placeholderTextColor={colors.textMuted}
            multiline
            textAlignVertical="top"
            value={gabAssunto}
            onChangeText={setGabAssunto}
          />

          <Button
            label="Solicitar Gabinete em Sigilo"
            icon="lock-closed-outline"
            variant="primary"
            loading={enviandoGab}
            onPress={agendarGabinete}
          />

          <Button
            label="Ou falar direto com a Intercessão (WhatsApp)"
            icon="logo-whatsapp"
            variant="whatsapp"
            onPress={() =>
              Linking.openURL(
                buildWhatsAppUrl(
                  CHURCH_INFO.whatsappIntercessao,
                  'Olá! Gostaria de agendar um momento de aconselhamento/gabinete na IBPMCR.'
                )
              )
            }
          />
        </Card>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  subTabsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  subTabPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  subTabPillActive: { backgroundColor: colors.navyDark, borderColor: colors.navyDark },
  subTabText: { fontSize: 12, fontWeight: '700', color: colors.textSecondary },
  subTabTextActive: { color: colors.textInverse },
  refugioHero: {
    backgroundColor: colors.navyDark,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  refugioTitle: { ...typography.display, fontFamily: fonts.serif, color: colors.textInverse },
  refugioSub: { ...typography.body, color: colors.textInverseSoft },
  refugioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  refugioIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FDF2F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  refugioBtnText: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.textPrimary, lineHeight: 20 },
  comfortCard: { borderColor: colors.success, backgroundColor: '#F6FBF8' },
  nightCard: { backgroundColor: '#14110F', borderColor: '#2E2622' },
  toggleNight: { fontSize: 12, fontWeight: '700', color: colors.navy },
  careCard: { backgroundColor: colors.surfaceAlt },
  careTitle: { ...typography.bodyBold, color: colors.textPrimary },
  careSub: { ...typography.caption, color: colors.textSecondary, lineHeight: 19 },
  title: { ...typography.h2, color: colors.textPrimary },
  sectionTitle: { ...typography.h2, color: colors.textPrimary, marginTop: spacing.xs },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.navy, borderColor: colors.navy },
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
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xs },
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
