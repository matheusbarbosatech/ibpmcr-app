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
}

/**
 * Barra de navegação minimalista com linha inferior (padrão Material 3 / YouTube / Instagram):
 * Substitui blocos de botões arredondados soltos no meio das telas!
 */
export function UnderlineTabs<T extends string>({
  items,
  activeKey,
  onChange,
  scrollable,
}: UnderlineTabsProps<T>) {
  const useScroll = scrollable ?? items.length > 4;

  const renderItem = (item: UnderlineTabItem<T>) => {
    const active = item.key === activeKey;
    return (
      <TouchableOpacity
        key={item.key}
        onPress={() => onChange(item.key)}
        activeOpacity={0.75}
        style={[
          styles.tabItem,
          !useScroll && { flex: 1 },
          active && styles.tabItemActive,
        ]}
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
      >
        {item.icon ? (
          <AppIcon
            name={item.icon}
            size={15}
            color={active ? colors.heartRed : colors.textMuted}
          />
        ) : null}
        <Text
          style={[styles.tabText, active && styles.tabTextActive]}
          numberOfLines={1}
        >
          {item.label}
        </Text>
      </TouchableOpacity>
    );
  };

  if (useScroll) {
    return (
      <View style={styles.bar}>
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

  return <View style={[styles.bar, styles.fixedRow]}>{items.map(renderItem)}</View>;
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  fixedRow: {
    flexDirection: 'row',
  },
  scrollContent: {
    paddingHorizontal: spacing.sm,
    gap: 4,
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  tabItemActive: {
    borderBottomColor: colors.heartRed,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
  },
  tabTextActive: {
    fontWeight: '800',
    color: colors.heartRed,
  },
});
