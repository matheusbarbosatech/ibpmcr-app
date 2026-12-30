import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { AppIcon, AppIconName } from './AppIcon';
import { colors, spacing } from '../../theme/tokens';

export interface UnderlineTabItem<T extends string = string> {
  key: T;
  label: string;
  icon?: AppIconName;
}

interface UnderlineTabsProps<T extends string> {
  items: ReadonlyArray<UnderlineTabItem<T>>;
  activeKey: T;
  onChange: (key: T) => void;
  scrollable?: boolean;
  /** Usa bordas arredondadas sutis quando embutido dentro de um feed (ex.: Início) */
  embedded?: boolean;
}

/**
 * Padrão Único de Navegação (Opção A — Google Material Design 3 Primary Tabs / YouTube):
 * - Barra branca limpa com indicador carmesim arredondado de 3px na base da aba ativa.
 * - Altura tocável >= 48dp (WCAG 2.2 / Material 3 / Apple HIG).
 * - Scroll horizontal suave automático a partir de 4 abas (nunca trunca palavras nem quebra em 2 linhas).
 */
export function UnderlineTabs<T extends string>({
  items,
  activeKey,
  onChange,
  scrollable,
  embedded = false,
}: UnderlineTabsProps<T>) {
  // A partir de 4 abas ativa scroll horizontal suave automaticamente (acaba com cortes tipo "Testem...")
  const useScroll = scrollable ?? items.length >= 4;

  const renderItem = (item: UnderlineTabItem<T>) => {
    const active = item.key === activeKey;
    return (
      <TouchableOpacity
        key={item.key}
        onPress={() => onChange(item.key)}
        activeOpacity={0.72}
        style={[
          styles.tabItem,
          !useScroll && { flex: 1 },
        ]}
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
      >
        <View style={styles.tabInner}>
          {item.icon ? (
            <AppIcon
              name={item.icon}
              size={16}
              color={active ? colors.heartRed : colors.textMuted}
            />
          ) : null}
          <Text
            style={[styles.tabText, active && styles.tabTextActive]}
            numberOfLines={1}
          >
            {item.label}
          </Text>
        </View>
        {active ? <View style={styles.activeIndicator} /> : null}
      </TouchableOpacity>
    );
  };

  if (useScroll) {
    return (
      <View style={[styles.bar, embedded && styles.barEmbedded]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {items.map(renderItem)}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={[styles.bar, styles.fixedRow, embedded && styles.barEmbedded]}>
      {items.map(renderItem)}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  barEmbedded: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginHorizontal: -spacing.lg,
  },
  fixedRow: {
    flexDirection: 'row',
  },
  scrollContent: {
    paddingHorizontal: spacing.sm,
    gap: 2,
  },
  tabItem: {
    minHeight: 48,
    paddingHorizontal: 15,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  tabInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tabText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.textMuted,
  },
  tabTextActive: {
    fontWeight: '800',
    color: colors.heartRed,
  },
  activeIndicator: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 0,
    height: 3,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    backgroundColor: colors.heartRed,
  },
});
