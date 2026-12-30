import { Tabs, useRouter } from 'expo-router';
import { Platform, View, Image, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuth } from '../../lib/AuthContext';
import { AppIcon } from '../../components/ui';
import { colors, spacing, radius } from '../../theme/tokens';

function BrandHeaderTitle() {
  return (
    <View style={styles.brandRow}>
      <Image
        source={require('../../assets/icon.png')}
        style={styles.brandIcon}
        accessibilityLabel="Logo IBPM Carvalho Ramos"
      />
      <View style={{ flexShrink: 1 }}>
        <Text style={styles.brandTitle} numberOfLines={1}>
          IBPMCR
        </Text>
        <Text style={styles.brandSub} numberOfLines={1}>
          Carvalho Ramos
        </Text>
      </View>
    </View>
  );
}

function HeaderRightActions() {
  const router = useRouter();
  const { user, isAdmin, isLeaderOrAdmin } = useAuth();

  return (
    <View style={styles.headerActions}>
      <TouchableOpacity
        onPress={() => router.push('/buscar')}
        style={styles.searchIconBtn}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityRole="button"
        accessibilityLabel="Pesquisar no aplicativo"
      >
        <AppIcon name="search" size={18} color={colors.textInverse} />
      </TouchableOpacity>

      {isLeaderOrAdmin ? (
        <TouchableOpacity
          onPress={() => router.push('/admin')}
          style={styles.adminPill}
          accessibilityRole="button"
        >
          <AppIcon name="settings-outline" size={14} color={colors.textInverse} />
          <Text style={styles.adminPillText}>{isAdmin ? 'Admin' : 'Líder'}</Text>
        </TouchableOpacity>
      ) : user ? (
        <TouchableOpacity
          onPress={() => router.push('/perfil')}
          style={styles.ghostPill}
          accessibilityRole="button"
        >
          <AppIcon name="person" size={14} color={colors.textInverse} />
          <Text style={styles.ghostPillText}>Conta</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          onPress={() => router.push('/login')}
          style={styles.adminPill}
          accessibilityRole="button"
        >
          <AppIcon name="lock-closed-outline" size={14} color={colors.textInverse} />
          <Text style={styles.adminPillText}>Entrar</Text>
        </TouchableOpacity>
      )}

      {Platform.OS === 'web' ? (
        <TouchableOpacity
          onPress={() => {
            if (typeof window !== 'undefined') {
              window.location.href = 'https://ibpm-carvalho-ramos.vercel.app';
            } else {
              router.push('/');
            }
          }}
          style={styles.ghostPill}
          accessibilityRole="button"
        >
          <AppIcon name="globe-outline" size={14} color={colors.textInverseSoft} />
          <Text style={styles.ghostPillText}>Site</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      initialRouteName="inicio"
      screenOptions={{
        tabBarActiveTintColor: colors.heartRed,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: Platform.OS === 'ios' ? 88 : 70,
          paddingTop: 6,
          paddingBottom: Platform.OS === 'ios' ? 24 : 10,
        },
        tabBarLabelStyle: {
          fontSize: 10.5,
          lineHeight: 14,
          fontWeight: '700',
          marginBottom: 2,
        },
        headerStyle: {
          backgroundColor: colors.navyDark,
          borderBottomWidth: 0,
        },
        headerTintColor: colors.textInverse,
        headerTitleStyle: {
          fontWeight: '700',
          color: colors.textInverse,
        },
        headerRight: () => <HeaderRightActions />,
      }}
    >
      <Tabs.Screen
        name="inicio"
        options={{
          title: 'Início',
          headerTitle: () => <BrandHeaderTitle />,
          tabBarIcon: ({ color, focused }) => (
            <AppIcon name={focused ? 'home' : 'home-outline'} size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="videos"
        options={{
          title: 'Cultos',
          headerTitle: 'Cultos • @ibpmcr',
          tabBarIcon: ({ color, focused }) => (
            <AppIcon
              name={focused ? 'play-circle' : 'play-circle-outline'}
              size={22}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="biblia-hub"
        options={{
          title: 'Bíblia',
          headerTitle: 'Bíblia Sagrada',
          tabBarIcon: ({ color, focused }) => (
            <AppIcon name={focused ? 'book' : 'book-outline'} size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="comunidade-hub"
        options={{
          title: 'Igreja',
          headerTitle: 'Vida da Igreja',
          tabBarIcon: ({ color, focused }) => (
            <AppIcon name={focused ? 'grid' : 'grid-outline'} size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Membro',
          headerTitle: 'Área do Membro',
          tabBarIcon: ({ color, focused }) => (
            <AppIcon
              name={focused ? 'person-circle' : 'person-circle-outline'}
              size={23}
              color={color}
            />
          ),
        }}
      />
      {/* Rotas secundárias acessíveis via menu "Igreja" / links sem poluir as 5 abas principais */}
      <Tabs.Screen name="jogos" options={{ href: null, headerTitle: 'Jogos Bíblicos & Salinha Kids' }} />
      <Tabs.Screen name="agenda" options={{ href: null, headerTitle: 'Agenda & Eventos' }} />
      <Tabs.Screen name="oracao" options={{ href: null, headerTitle: 'Mural de Oração' }} />
      <Tabs.Screen name="celulas" options={{ href: null, headerTitle: 'RCA — Corações Ardentes' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  brandIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
  },
  brandTitle: {
    color: colors.textInverse,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 18,
  },
  brandSub: {
    color: colors.textInverseSoft,
    fontSize: 11,
    fontWeight: '500',
    lineHeight: 14,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginRight: spacing.md,
  },
  searchIconBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adminPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.heartRed,
  },
  adminPillText: {
    color: colors.textInverse,
    fontSize: 12,
    fontWeight: '700',
  },
  ghostPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  ghostPillText: {
    color: colors.textInverseSoft,
    fontSize: 12,
    fontWeight: '600',
  },
});
