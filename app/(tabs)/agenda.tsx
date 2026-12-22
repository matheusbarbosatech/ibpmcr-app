import { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { supabase } from '../../lib/supabase';

export default function AgendaScreen() {
  const [eventos, setEventos] = useState<any[]>([]);

  useEffect(() => {
    supabase.from('eventos').select('*').order('criado_em', { ascending: true }).then(({ data }) => {
      if (data) setEventos(data);
    });
  }, []);

  async function confirmarPresenca(eventoId: string, titulo: string) {
    const { error } = await supabase.from('inscricoes_eventos').insert({
      evento_id: eventoId,
      nome_membro: 'Membro pelo App',
    });
    if (error) Alert.alert('Erro', error.message);
    else Alert.alert('Presença Confirmada!', `Sua presença em "${titulo}" foi registrada.`);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {eventos.map((ev) => (
        <View key={ev.id} style={styles.card}>
          <Text style={styles.tagGold}>{ev.data_hora}</Text>
          <Text style={styles.title}>{ev.titulo}</Text>
          <Text style={styles.sub}>{ev.local}</Text>
          {ev.descricao ? <Text style={styles.sub}>{ev.descricao}</Text> : null}
          <TouchableOpacity style={styles.btnPrimary} onPress={() => confirmarPresenca(ev.id, ev.titulo)}>
            <Text style={styles.btnText}>Confirmar Presença</Text>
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
  btnPrimary: { backgroundColor: '#B91C1C', paddingVertical: 10, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
