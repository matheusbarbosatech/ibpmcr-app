import { Tabs } from 'expo-router';
import { Text } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#B91C1C',
        tabBarInactiveTintColor: '#71717A',
        tabBarStyle: { backgroundColor: '#FFFFFF', borderTopColor: '#E4E4E7', height: 60, paddingBottom: 8 },
        headerStyle: { backgroundColor: '#FFFFFF' },
        headerTitleStyle: { fontWeight: '800', color: '#18181B' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Início', headerTitle: '♥ IBPM Carvalho Ramos', tabBarIcon: () => <Text>🏠</Text> }} />
      <Tabs.Screen name="agenda" options={{ title: 'Agenda', headerTitle: 'Agenda & Eventos', tabBarIcon: () => <Text>📅</Text> }} />
      <Tabs.Screen name="oracao" options={{ title: 'Oração', headerTitle: 'Mural de Oração', tabBarIcon: () => <Text>🙏</Text> }} />
      <Tabs.Screen name="celulas" options={{ title: 'Células', headerTitle: 'Células & Ministérios', tabBarIcon: () => <Text>👥</Text> }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', headerTitle: 'Área do Membro', tabBarIcon: () => <Text>👤</Text> }} />
    </Tabs>
  );
}
