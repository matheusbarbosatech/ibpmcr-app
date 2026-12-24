import { useState } from 'react';
import { View, Text, TextInput, Linking, StyleSheet } from 'react-native';
import { supabase } from '../lib/supabase';
import { CHURCH_INFO, buildWhatsAppUrl } from '../lib/churchConfig';
import { AppIcon, ScreenContainer, Card, Badge, Button, useToast } from '../components/ui';
import { colors, spacing, radius, typography } from '../theme/tokens';

export default function SouNovoScreen() {
  const { showToast } = useToast();
  const [nome, setNome] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [comoConheceu, setComoConheceu] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviarBoasVindas() {
    if (!nome.trim() || !whatsapp.trim()) {
      showToast('Preencha seu nome e WhatsApp para nossa equipe te acolher.', 'error');
      return;
    }

    setEnviando(true);
    // Tenta salvar na tabela dedicada `visitantes`; se a migration v1.1 ainda não foi rodada, faz fallback em `feedbacks_app`
    const { error: errVisitante } = await supabase.from('visitantes').insert({
      nome: nome.trim(),
      whatsapp: whatsapp.trim(),
      como_conheceu: comoConheceu.trim() || null,
    });

    if (errVisitante) {
      const { error: errFallback } = await supabase.from('feedbacks_app').insert({
        mensagem: `[SOU NOVO] Nome: ${nome.trim()} | WhatsApp: ${whatsapp.trim()} | Como conheceu: ${comoConheceu.trim() || 'Não informado'}`,
      });
      setEnviando(false);
      if (errFallback) {
        showToast(`Erro ao enviar: ${errFallback.message}`, 'error');
        return;
      }
    } else {
      setEnviando(false);
    }

    setNome('');
    setWhatsapp('');
    setComoConheceu('');
    showToast('Seja muito bem-vindo(a)! Nossa equipe entrará em contato.', 'success');
  }

  return (
    <ScreenContainer>
      <View style={styles.hero}>
        <Badge label="Bem-vindo à família" tone="gold" />
        <Text style={styles.heroTitle}>Que alegria ter você conosco!</Text>
        <Text style={styles.heroSub}>
          A {CHURCH_INFO.nomeCompleto} é {CHURCH_INFO.lema.toLowerCase()} Queremos caminhar com você e sua família.
        </Text>
      </View>

      <Card>
        <Text style={styles.sectionTitle}>Nossos Horários</Text>
        {CHURCH_INFO.horariosFixos.map((h) => (
          <View key={h.dia} style={styles.scheduleRow}>
            <View style={styles.scheduleIcon}>
              <AppIcon name="time-outline" size={18} color={colors.navy} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.scheduleTitle}>{h.titulo}</Text>
              <Text style={styles.scheduleSub}>
                {h.dia} às {h.horario}
              </Text>
            </View>
          </View>
        ))}

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Onde Estamos</Text>
        <Text style={styles.bodyText}>
          {CHURCH_INFO.endereco}
          {'\n'}
          {CHURCH_INFO.cidadeUf}
        </Text>
        <View style={styles.btnRow}>
          <Button
            label="Traçar Rota (Maps)"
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
                  'Olá! Sou novo(a) e gostaria de visitar a IBPM Carvalho Ramos!'
                )
              )
            }
          />
        </View>
      </Card>

      <Card>
        <Badge label="Cartão de Boas-Vindas" tone="blue" />
        <Text style={styles.sectionTitle}>Queremos te conhecer</Text>
        <Text style={styles.bodyText}>
          Deixe seu contato abaixo para que nossa equipe de acolhimento dê as boas-vindas e tire qualquer dúvida.
        </Text>

        <View style={styles.field}>
          <Text style={styles.label}>Seu nome completo *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Ana Paula"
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

        <View style={styles.field}>
          <Text style={styles.label}>Como conheceu a IBPMCR? (opcional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Convite de um amigo, YouTube, Instagram..."
            placeholderTextColor={colors.textMuted}
            value={comoConheceu}
            onChangeText={setComoConheceu}
          />
        </View>

        <Button
          label="Enviar Cartão de Boas-Vindas"
          icon="heart"
          variant="primary"
          loading={enviando}
          onPress={enviarBoasVindas}
        />
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.navyDark,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  heroTitle: { ...typography.display, color: colors.textInverse },
  heroSub: { ...typography.body, color: colors.textInverseSoft },
  sectionTitle: { ...typography.h3, color: colors.textPrimary },
  bodyText: { ...typography.body, color: colors.textSecondary },
  scheduleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: 4 },
  scheduleIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.cyanSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleTitle: { ...typography.bodyBold, color: colors.textPrimary },
  scheduleSub: { ...typography.caption, color: colors.textMuted },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  btnRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs },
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
