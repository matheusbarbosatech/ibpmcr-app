import { useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, TouchableOpacity, StyleSheet } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AuthProvider, useAuth } from '../lib/AuthContext';
import {
  configurePushNotificationHandler,
  registrarDispositivoPush,
} from '../lib/pushNotifications';
import { AppIcon, ToastProvider } from '../components/ui';
import { colors, spacing, radius } from '../theme/tokens';

configurePushNotificationHandler();

function PushLifecycleBridge() {
  const router = useRouter();
  const { user, perfil } = useAuth();

  // Re-sincroniza silenciosamente o token Push se o usuário já concedeu permissão
  useEffect(() => {
    if (Platform.OS === 'web') return;
    registrarDispositivoPush({
      userId: user?.id || null,
      email: user?.email || null,
      nome: perfil?.nome_completo || null,
      ministerio: perfil?.ministerio || null,
      silent: true,
    }).catch(() => {});
  }, [user?.id, user?.email, perfil?.nome_completo, perfil?.ministerio]);

  // Ao tocar numa notificação, abre direto a tela de destino (/videos, /modo-culto, /escalas, /inicio...)
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const route = response?.notification?.request?.content?.data?.route;
      if (typeof route === 'string' && route.startsWith('/')) {
        try {
          router.push(route as any);
        } catch {
          router.push('/inicio');
        }
      }
    });
    return () => sub.remove();
  }, [router]);

  return null;
}

function SafeBackButton({ color }: { color?: string }) {
  const router = useRouter();
  return (
    <TouchableOpacity
      onPress={() => {
        if (router.canGoBack()) router.back();
        else router.replace('/inicio');
      }}
      style={styles.backBtn}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      accessibilityRole="button"
      accessibilityLabel="Voltar"
    >
      <AppIcon name="arrow-back" size={22} color={color || colors.textInverse} />
    </TouchableOpacity>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <PushLifecycleBridge />
      <ToastProvider>
        <StatusBar style="light" backgroundColor={colors.navyDark} />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.navyDark },
            headerTintColor: colors.textInverse,
            headerTitleStyle: { fontWeight: '700' },
            contentStyle: { backgroundColor: colors.bg },
            headerLeft: ({ tintColor }) => <SafeBackButton color={tintColor} />,
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="sou-novo" options={{ title: 'Sou Novo na IBPMCR' }} />
          <Stack.Screen name="login" options={{ title: 'Entrar / Área do Membro' }} />
          <Stack.Screen name="admin" options={{ title: 'Painel Pastoral & Liderança' }} />
          <Stack.Screen name="cultos" options={{ title: 'Cultos • @ibpmcr' }} />
          <Stack.Screen name="biblia" options={{ title: 'Bíblia Sagrada' }} />
          <Stack.Screen name="cantina" options={{ title: 'Cantina de Hoje' }} />
          <Stack.Screen name="loja" options={{ title: 'Lojinha, EBD & Bazar' }} />
          <Stack.Screen name="buscar" options={{ title: 'Buscar no App' }} />
          <Stack.Screen name="comunidade" options={{ title: 'Comunidade & Missões' }} />
          <Stack.Screen name="oracao-igreja" options={{ title: 'Oração & Refúgio' }} />
          <Stack.Screen name="rcas" options={{ title: 'RCAs — Células nos Bairros' }} />
          <Stack.Screen name="agenda-igreja" options={{ title: 'Agenda & Eventos' }} />
          <Stack.Screen name="jogos-igreja" options={{ title: 'Jogos Bíblicos & Salinha Kids' }} />
          <Stack.Screen name="profissionais" options={{ title: 'Guia de Profissionais' }} />
          <Stack.Screen name="missoes" options={{ title: 'Missões & Ação Social' }} />
          <Stack.Screen name="batismo" options={{ title: 'Trilha de Batismo' }} />
          <Stack.Screen name="rifas" options={{ title: 'Rifas Solidárias' }} />
          <Stack.Screen name="checkin-kids" options={{ title: 'Check-in Seguro • Salinha Kids' }} />
          <Stack.Screen name="modo-culto" options={{ title: 'Modo Culto • Domingo' }} />
          <Stack.Screen name="louvor" options={{ title: 'Letras do Louvor & Harpa' }} />
          <Stack.Screen name="devocional" options={{ title: 'Devocional & Primeiros Passos' }} />
          <Stack.Screen name="escalas" options={{ title: 'Escalas de Ministérios' }} />
          <Stack.Screen name="privacidade" options={{ title: 'Privacidade & Termos (LGPD)' }} />
          <Stack.Screen
            name="face-a-face"
            options={{
              title: 'FACE A FACE • IBPMCR',
              headerStyle: { backgroundColor: '#1E0A02' },
              headerTintColor: '#E6B467',
            }}
          />
        </Stack>
      </ToastProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.xs,
    marginRight: spacing.xs,
  },
});
