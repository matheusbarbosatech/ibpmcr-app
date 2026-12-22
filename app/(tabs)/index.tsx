import { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';

export default function HomeScreen() {
  const router = useRouter();
  const [avisos, setAvisos] = useState<any[]>([]);

  useEffect(() => {
    supabase.from('avisos').select('*').order('criado_em', { ascending: false }).then(({ data }) => {
      if (data) setAvisos(data);
    });
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.badge}>● AO VIVO / YOUTUBE</Text>
        <Text style={styles.heroTitle}>Culto da Família</Text>
        <Text style={styles.heroSub}>Domingo às 18h • Canal Oficial IBPM CR</Text>
        <TouchableOpacity style={styles.btnWhite} onPress={() => Linking.openURL('https://www.youtube.com/@ibpmcr')}>
          <Text style={styles.btnWhiteText}>▶ Assistir no YouTube</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.quickRow}>
        <TouchableOpacity style={styles.quickBtn} onPress={() => router.push('/celulas')}>
          <Text style={styles.quickIcon}>👋</Text>
          <Text style={styles.quickLabel}>Sou Novo</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickBtn} onPress={() => router.push('/oracao')}>
          <Text style={styles.quickIcon}>🙏</Text>
          <Text style={styles.quickLabel}>Oração</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickBtn} onPress={() => router.push('/perfil')}>
          <Text style={styles.quickIcon}>💛</Text>
          <Text style={styles.quickLabel}>Ofertar</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.tagGold}>VERSÍCULO DO DIA</Text>
        <Text style={styles.cardTitle}>Salmos 23:1</Text>
        <Text style={styles.cardSub}>"O Senhor é o meu pastor; nada me faltará."</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>📢 Avisos da Semana</Text>
        {avisos.length === 0 ? (
          <Text style={styles.cardSub}>Conecte o Supabase no .env para carregar os avisos.</Text>
        ) : (
          avisos.map((a) => (
            <View key={a.id} style={styles.avisoItem}>
              <Text style={styles.avisoTitle}>• {a.titulo}</Text>
              <Text style={styles.cardSub}>{a.descricao}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF9F6' },
  content: { padding: 16, gap: 14 },
  hero: { backgroundColor: '#B91C1C', borderRadius: 16, padding: 18 },
  badge: { alignSelf: 'flex-start', backgroundColor: '#D4AF37', color: '#18181B', fontSize: 10, fontWeight: '800', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginBottom: 8 },
  heroTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', marginBottom: 4 },
  heroSub: { color: '#FEE2E2', fontSize: 13, marginBottom: 14 },
  btnWhite: { alignSelf: 'flex-start', backgroundColor: '#FFFFFF', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 8 },
  btnWhiteText: { color: '#B91C1C', fontWeight: '700', fontSize: 13 },
  quickRow: { flexDirection: 'row', gap: 10 },
  quickBtn: { flex: 1, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E4E4E7', borderRadius: 12, padding: 12, alignItems: 'center' },
  quickIcon: { fontSize: 20, marginBottom: 4 },
  quickLabel: { fontSize: 12, fontWeight: '700', color: '#18181B' },
  card: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E4E4E7', borderRadius: 14, padding: 14, gap: 6 },
  tagGold: { alignSelf: 'flex-start', backgroundColor: '#FEF3C7', color: '#92400E', fontSize: 10, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#18181B' },
  cardSub: { fontSize: 13, color: '#52525B', lineHeight: 19 },
  avisoItem: { marginTop: 6 },
  avisoTitle: { fontSize: 13, fontWeight: '700', color: '#18181B' },
});
