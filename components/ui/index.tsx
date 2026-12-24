import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Platform,
  ActivityIndicator,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { AppIcon, AppIconName } from './AppIcon';
import { colors, spacing, radius, typography, layout } from '../../theme/tokens';

export { AppIcon };
export type { AppIconName };

/* ============================================================================
 * 1. TOAST CONTEXT (Substitui Alert.alert com suporte perfeito para Web + Mobile)
 * ============================================================================ */
type ToastTone = 'success' | 'error' | 'info';

interface ToastState {
  visible: boolean;
  message: string;
  tone: ToastTone;
}

const ToastContext = createContext<{
  showToast: (message: string, tone?: ToastTone) => void;
}>({
  showToast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastState>({ visible: false, message: '', tone: 'info' });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string, tone: ToastTone = 'info') => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ visible: true, message, tone });
    timerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3400);
  }, []);

  const toneBg =
    toast.tone === 'success'
      ? colors.success
      : toast.tone === 'error'
        ? colors.danger
        : colors.navy;

  const toneIcon: AppIconName =
    toast.tone === 'success'
      ? 'checkmark-circle'
      : toast.tone === 'error'
        ? 'alert-circle'
        : 'information-circle';

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast.visible ? (
        <View style={styles.toastWrap} pointerEvents="none">
          <View style={[styles.toastBox, { backgroundColor: toneBg }]}>
            <AppIcon name={toneIcon} size={18} color={colors.textInverse} />
            <Text style={styles.toastText}>{toast.message}</Text>
          </View>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

/* ============================================================================
 * 2. SCREEN CONTAINER (Centralizado e responsivo para Desktop Web + Mobile)
 * ============================================================================ */
export function ScreenContainer({
  children,
  style,
  maxWidth = layout.maxWidthApp,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  maxWidth?: number;
}) {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.screenContent, style]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={[styles.inner, { maxWidth }]}>{children}</View>
    </ScrollView>
  );
}

/* ============================================================================
 * 3. CARD, BADGE & BUTTON
 * ============================================================================ */
export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Badge({
  label,
  tone = 'gold',
}: {
  label: string;
  tone?: 'gold' | 'blue' | 'red' | 'green';
}) {
  const map = {
    gold: { bg: colors.flameSoft, fg: colors.flameText, border: '#E6D6B8' },
    blue: { bg: colors.surfaceAlt, fg: colors.navy, border: colors.border },
    red: { bg: colors.heartRedSoft, fg: colors.heartRedDark, border: '#E8C8C8' },
    green: { bg: colors.successSoft, fg: colors.success, border: '#BBF7D0' },
  }[tone];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: map.bg, borderWidth: 1, borderColor: map.border },
      ]}
    >
      <Text style={[styles.badgeText, { color: map.fg }]}>{label}</Text>
    </View>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'navy' | 'outline' | 'whatsapp' | 'white';
  icon?: AppIconName;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const variantStyles = {
    primary: { bg: colors.heartRed, fg: colors.textInverse, border: colors.heartRed },
    navy: { bg: colors.navy, fg: colors.textInverse, border: colors.navy },
    whatsapp: { bg: colors.whatsapp, fg: colors.textInverse, border: colors.whatsapp },
    white: { bg: colors.surface, fg: colors.navyDark, border: colors.surface },
    outline: { bg: 'transparent', fg: colors.navy, border: colors.navy },
  }[variant];

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      disabled={disabled || loading}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.btn,
        {
          backgroundColor: variantStyles.bg,
          borderColor: variantStyles.border,
          borderWidth: variant === 'outline' ? 1.5 : 1,
          opacity: disabled || loading ? 0.6 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variantStyles.fg} />
      ) : (
        <>
          {icon ? <AppIcon name={icon} size={17} color={variantStyles.fg} /> : null}
          <Text style={[styles.btnText, { color: variantStyles.fg }]}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

/* ============================================================================
 * 4. ESTADOS COMPLETOS: SKELETON, EMPTY STATE & ERROR STATE
 * ============================================================================ */
export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <Card style={{ gap: spacing.sm }}>
      <View style={[styles.skelLine, { width: '35%', height: 14 }]} />
      <View style={[styles.skelLine, { width: '75%', height: 18 }]} />
      {Array.from({ length: lines - 1 }).map((_, idx) => (
        <View
          key={idx}
          style={[styles.skelLine, { width: idx === lines - 2 ? '55%' : '95%', height: 13 }]}
        />
      ))}
    </Card>
  );
}

export function EmptyState({
  icon = 'sparkles-outline',
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon?: AppIconName;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <Card style={styles.stateBox}>
      <View style={styles.stateIconCircle}>
        <AppIcon name={icon} size={26} color={colors.navy} />
      </View>
      <Text style={styles.stateTitle}>{title}</Text>
      <Text style={styles.stateDesc}>{description}</Text>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="outline" style={{ marginTop: spacing.sm }} />
      ) : null}
    </Card>
  );
}

export function ErrorState({
  message = 'Não foi possível carregar os dados agora.',
  onRetry,
}: {
  message?: string;
  onRetry: () => void;
}) {
  return (
    <Card style={styles.stateBox}>
      <View style={[styles.stateIconCircle, { backgroundColor: colors.dangerSoft }]}>
        <AppIcon name="cloud-offline-outline" size={26} color={colors.danger} />
      </View>
      <Text style={styles.stateTitle}>Ops, houve uma falha de conexão</Text>
      <Text style={styles.stateDesc}>{message}</Text>
      <Button
        label="Tentar novamente"
        icon="refresh"
        onPress={onRetry}
        variant="navy"
        style={{ marginTop: spacing.sm }}
      />
    </Card>
  );
}

/* ============================================================================
 * 5. APP MODAL (Multiplataforma Web + Mobile)
 * ============================================================================ */
export function AppModal({
  visible,
  title,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>
            <TouchableOpacity
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Fechar"
              style={styles.modalCloseBtn}
            >
              <AppIcon name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  screenContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    gap: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  badgeText: {
    ...typography.micro,
    textTransform: 'uppercase',
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    minHeight: 44, // Alvo de toque acessível WCAG (>= 44pt)
  },
  btnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  skelLine: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
  },
  stateBox: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  stateIconCircle: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    backgroundColor: colors.cyanSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  stateTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  stateDesc: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 360,
  },
  toastWrap: {
    position: 'absolute',
    bottom: 84,
    left: spacing.lg,
    right: spacing.lg,
    alignItems: 'center',
    zIndex: 9999,
  },
  toastBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    maxWidth: 460,
    ...(Platform.OS === 'web'
      ? { boxShadow: '0 8px 24px rgba(0,0,0,0.22)' }
      : { elevation: 6 }),
  },
  toastText: {
    color: colors.textInverse,
    fontSize: 14,
    fontWeight: '600',
    flexShrink: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(6, 26, 56, 0.62)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  modalTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    flex: 1,
  },
  modalCloseBtn: {
    padding: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceAlt,
  },
});
