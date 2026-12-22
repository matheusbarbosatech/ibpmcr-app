import { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { supabase } from '../../lib/supabase';

export default function CelulasScreen() {
  const [celulas, setCelulas] = useState<any[]>([]);

  useEffect(() => {
    supabase.from('celulas').select('*').then(({ data }) => {
      if (data) setCelulas(data);
    });
  }, []);

  async function participar(id: string, nome: string) {
    const { error } = await supabase.from('inscricoes_celulas').insert({
      celula_id: id,
      nome_membro: 'Membro pelo App',
      whatsapp: '21999999999',
    });
    if (error) Alert.alert('Erro', error.message);
    else Alert.alert('Solicitação enviada!', `A liderança de "${nome}" entrará em contato.`);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {celulas.map((c) => (
        <View key={c.id} style={styles.card}>
          <Text style={styles.tagGold}>{c.dia_horario}</Text>
          <Text style={styles.title}>{c.nome}</Text>
          <Text style={styles.sub}>Bairro: {c.bairro} • Líder: {c.lider}</Text>
          <TouchableOpacity style={styles.btnPrimary} onPress={() => participar(c.id, c.nome)}>
            <Text style={styles.btnText}>Quero Participar</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF9F6' },
  content: { padding: 16, gap: 12 },
  card: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E4E4E7', borderRadius: 14, padding: 16, gap: 6 },
  tagGold: { alignSelf: 'flex-start', backgroundColor: '#FEF3C7', color: '#92400E', fontSize: 10, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  title: { fontSize: 16, fontWeight: '700', color: '#18181B' },
  sub: { fontSize: 13, color: '#52525B' },
  btnPrimary: { backgroundColor: '#B91C1C', paddingVertical: 10, borderRadius: 8, alignItems: 'center', marginTop: 6 },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
