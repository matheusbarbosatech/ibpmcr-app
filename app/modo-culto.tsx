import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { supabase } from '../lib/supabase';
import { CHURCH_INFO, buildWhatsAppUrl } from '../lib/churchConfig';
import { AppIcon, ScreenContainer, Card, Badge, Button, useToast } from '../components/ui';
import { colors, spacing, radius, typography, fonts } from '../theme/tokens';

const NOTES_KEY = 'ibpmcr_anotacoes_pregacao_v1';

export default function ModoCultoScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const [notas, setNotas] = useState('');
  const [salvoEm, setSalvoEm] = useState<string | null>(null);
  const [decisaoNome, setDecisaoNome] = useState('');
  const [decisaoZap, setDecisaoZap] = useState('');
  const [showDecisaoForm, setShowDecisaoForm] = useState<'jesus' | 'oracao' | null>(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(NOTES_KEY)
      .then((v) => {
        if (v) setNotas(v);
      })
      .catch(() => {});
  }, []);

  async function salvarNotas() {
    await AsyncStorage.setItem(NOTES_KEY, notas);
    const h = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    setSalvoEm(`Salvo às ${h}`);
    showToast('Anotações do culto salvas!', 'success');
  }

  async function enviarDecisao() {
    if (!decisaoNome.trim()) {
      showToast('Informe seu nome para a equipe pastoral acolher você.', 'error');
      return;
    }
    setEnviando(true);
    const tipoLabel =
      showDecisaoForm === 'jesus'
        ? '[DECISÃO NO CULTO — ACEITEI JESUS]'
        : '[PEDIDO NO MODO CULTO — QUERO ORAÇÃO]';

    await supabase.from('pedidos_oracao').insert({
      autor: decisaoNome.trim(),
      pedido: `${tipoLabel} WhatsApp: ${decisaoZap.trim() || 'não informado'}`,
      privado: true,
    });
    setEnviando(false);
    const msg = `🔥 *${tipoLabel}*\nNome: ${decisaoNome.trim()}\nWhatsApp: ${decisaoZap.trim() || '—'}\nEnviado pelo Modo Culto do App IBPMCR.`;
    setDecisaoNome('');
    setDecisaoZap('');
    setShowDecisaoForm(null);
    showToast('Glória a Deus! Nossa equipe de intercessão recebeu seu registro.', 'success');
    Linking.openURL(buildWhatsAppUrl(CHURCH_INFO.whatsappIntercessao, msg));
  }

  return (
    <ScreenContainer>
      <View style={styles.hero}>
        <View style={styles.livePill}>
          <View style={styles.liveDot} />
          <Text style={styles.livePillText}>MODO CULTO • EXPERIÊNCIA DE DOMINGO</Text>
        </View>
        <Text style={styles.heroTitle}>Tudo que você precisa durante o culto</Text>
        <Text style={styles.heroSub}>
          Acompanhe o louvor, leia a Bíblia, anote a palavra, faça seu pedido na Cantina sem fila e dê seu próximo passo de fé.
        </Text>
      </View>

      {/* 4 ATALHOS IMEDIATOS DO CULTO */}
      <View style={styles.grid}>
        <TouchableOpacity style={styles.tile} onPress={() => router.push('/biblia')}>
          <AppIcon name="book-outline" size={22} color={colors.heartRed} />
          <Text style={styles.tileTitle}>Bíblia Sagrada</Text>
          <Text style={styles.tileSub}>Acompanhe a leitura</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tile} onPress={() => router.push('/louvor')}>
          <AppIcon name="musical-notes-outline" size={22} color={colors.flameText} />
          <Text style={styles.tileTitle}>Letras do Louvor</Text>
          <Text style={styles.tileSub}>Cante junto</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tile} onPress={() => router.push('/cantina')}>
          <AppIcon name="restaurant-outline" size={22} color={colors.success} />
          <Text style={styles.tileTitle}>Cantina Sem Fila</Text>
          <Text style={styles.tileSub}>Reserve para retirar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tile} onPress={() => router.push('/checkin-kids')}>
          <AppIcon name="shield-checkmark-outline" size={22} color={colors.navyDark} />
          <Text style={styles.tileTitle}>Salinha Kids</Text>
          <Text style={styles.tileSub}>Código de retirada</Text>
        </TouchableOpacity>
      </View>

      {/* BLOCO DE ANOTAÇÕES */}
      <Card>
        <View style={styles.rowBetween}>
          <Badge label="Anotações da Pregação" tone="gold" />
          {salvoEm ? <Text style={styles.meta}>{salvoEm}</Text> : null}
        </View>
        <TextInput
          value={notas}
          onChangeText={setNotas}
          placeholder="Escreva aqui o tema, versículos e o que Deus falou ao seu coração hoje..."
          placeholderTextColor={colors.textMuted}
          multiline
          numberOfLines={6}
          style={styles.notesInput}
        />
        <Button label="Salvar Anotações" icon="checkmark-circle-outline" variant="navy" onPress={salvarNotas} />
      </Card>

      {/* MOMENTO DE DECISÃO E ORAÇÃO */}
      <Card style={styles.decisionCard}>
        <Badge label="Próximo Passo de Fé" tone="red" />
        <Text style={styles.cardTitle}>Deus falou com você hoje?</Text>
        <Text style={styles.meta}>
          Toque em uma das opções abaixo para receber acolhimento e oração em sigilo pela equipe pastoral da IBPMCR.
        </Text>
        <View style={styles.btnRow}>
          <Button
            label="Aceitei Jesus!"
            icon="flame"
            variant="primary"
            onPress={() => setShowDecisaoForm('jesus')}
            style={{ flex: 1 }}
          />
          <Button
            label="Quero Oração"
            icon="heart"
            variant="navy"
            onPress={() => setShowDecisaoForm('oracao')}
            style={{ flex: 1 }}
          />
        </View>

        {showDecisaoForm ? (
          <View style={styles.formWrap}>
            <Text style={styles.formHeader}>
              {showDecisaoForm === 'jesus'
                ? '🎉 Que alegria! Deixe seu nome para caminharmos juntos:'
                : '🙏 Nossa equipe vai orar por você agora mesmo:'}
            </Text>
            <TextInput
              value={decisaoNome}
              onChangeText={setDecisaoNome}
              placeholder="Seu nome completo"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
            <TextInput
              value={decisaoZap}
              onChangeText={setDecisaoZap}
              placeholder="Seu WhatsApp (opcional)"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
            <Button
              label="Enviar para Intercessão"
              variant="whatsapp"
              loading={enviando}
              onPress={enviarDecisao}
            />
          </View>
        ) : null}
      </Card>

      {/* DÍZIMO / OFERTA 1-TOQUE */}
      <Card>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Momento de Dízimos & Ofertas</Text>
            <Text style={styles.meta}>PIX oficial IBPMCR com destino discriminado e transparência.</Text>
          </View>
          <Button label="Abrir PIX" icon="qr-code-outline" variant="outline" onPress={() => router.push('/perfil')} />
        </View>
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.navyDark, borderRadius: radius.xl, padding: spacing.lg, gap: spacing.sm },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: colors.heartRed,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#FFFFFF' },
  livePillText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  heroTitle: { fontFamily: fonts.serif, fontSize: 26, fontWeight: '600', color: colors.textInverse },
  heroSub: { fontSize: 13, color: colors.textInverseSoft, lineHeight: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: {
    width: '48.5%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  tileTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary, marginTop: 4 },
  tileSub: { fontSize: 12, color: colors.textSecondary },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  meta: { fontSize: 12, color: colors.textSecondary, lineHeight: 18 },
  notesInput: {
    minHeight: 120,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 14,
    color: colors.textPrimary,
    backgroundColor: colors.bg,
    textAlignVertical: 'top',
  },
  decisionCard: { borderColor: '#E8C8C8', backgroundColor: colors.heartRedSoft },
  cardTitle: { ...typography.h3, color: colors.textPrimary },
  btnRow: { flexDirection: 'row', gap: spacing.sm },
  formWrap: { gap: spacing.sm, marginTop: spacing.xs, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border },
  formHeader: { fontSize: 13, fontWeight: '700', color: colors.heartRedDark },
  input: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
  },
});
