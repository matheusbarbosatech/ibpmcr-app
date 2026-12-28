import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import OracaoScreen from './oracao';
import CelulasScreen from './celulas';
import AgendaScreen from './agenda';
import ComunidadeAcoesScreen from '../comunidade';
import { AppIcon } from '../../components/ui';
import { colors, spacing, radius } from '../../theme/tokens';

type CommSubTab = 'oracao' | 'rcas' | 'agenda' | 'acoes';

/**
 * Hub Unificado de Comunidade Estruturada (Sem clone de WhatsApp vazio!):
 * - Oração & Refúgio ("Estou orando 🙏", Testemunhos, Gabinete Pastoral)
 * - Células (RCAs nos lares + botão direto WhatsApp da RCA)
 * - Agenda & Eventos (Cultos, Face a Face, Inscrições)
 * - Ações & Profissionais (Guia de Profissionais dos Irmãos, Rifas, Missões & Batismo)
 */
export default function ComunidadeHubScreen() {
  const router = useRouter();
  const [subTab, setSubTab] = useState<CommSubTab>('oracao');

  return (
    <View style={styles.root}>
      {/* BARRA SUPERIOR LIMPA DE SUB-ABAS DA COMUNIDADE */}
      <View style={styles.topStrip}>
        <View style={styles.tabsRow}>
          {[
            { id: 'oracao' as const, label: 'Oração 🙏' },
            { id: 'rcas' as const, label: 'RCAs ❤️' },
            { id: 'agenda' as const, label: 'Agenda 📅' },
            { id: 'acoes' as const, label: 'Ações 🤝' },
          ].map((t) => {
            const active = subTab === t.id;
            return (
              <TouchableOpacity
                key={t.id}
                onPress={() => setSubTab(t.id)}
                style={[styles.tabPill, active && styles.tabPillActive]}
                accessibilityRole="button"
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{t.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ATALHOS COMUNIDADE NA PALAVRA + LOJINHA & BAZAR */}
        <View style={{ flexDirection: 'row', gap: 8, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
          <TouchableOpacity
            onPress={() => router.push('/devocional')}
            style={[styles.devoBanner, { flex: 1.4 }]}
            accessibilityRole="button"
          >
            <AppIcon name="book-outline" size={15} color={colors.flameText} />
            <Text style={styles.devoBannerText} numberOfLines={1}>
              Devocional &amp; "Amém" →
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/loja')}
            style={[styles.devoBanner, { flex: 1, backgroundColor: colors.heartRedSoft, borderColor: '#E8BFC0' }]}
            accessibilityRole="button"
          >
            <AppIcon name="bag-handle-outline" size={15} color={colors.heartRed} />
            <Text style={[styles.devoBannerText, { color: colors.heartRed }]} numberOfLines={1}>
              Lojinha &amp; Bazar →
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* CONTEÚDO REAL DA SUB-ABA SELECIONADA */}
      <View style={{ flex: 1 }}>
        {subTab === 'oracao' ? <OracaoScreen /> : null}
        {subTab === 'rcas' ? <CelulasScreen /> : null}
        {subTab === 'agenda' ? <AgendaScreen /> : null}
        {subTab === 'acoes' ? <ComunidadeAcoesScreen /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  topStrip: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: 6,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  tabPill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  tabPillActive: {
    backgroundColor: colors.heartRed,
    borderColor: colors.heartRedDark,
  },
  tabText: { fontSize: 12, fontWeight: '700', color: colors.textSecondary },
  tabTextActive: { color: '#FFFFFF' },
  devoBanner: {
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.flameSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#E6D6B8',
  },
  devoBannerText: { flex: 1, fontSize: 12, fontWeight: '700', color: colors.flameText },
});
