import { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { supabase } from '../../lib/supabase';

export default function PerfilScreen() {
  const [feedback, setFeedback] = useState('');

  async function enviarFeedback() {
    if (!feedback.trim()) return;
    const { error } = await supabase.from('feedbacks_app').insert({ mensagem: feedback.trim() });
    if (error) Alert.alert('Erro', error.message);
    else {
      setFeedback('');
      Alert.alert('Obrigado!', 'Sua sugestão foi enviada para a equipe do app.');
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.memberCard}>
        <Text style={styles.memberBadge}>MEMBRO • IBPM CARVALHO RAMOS</Text>
        <Text style={styles.memberName}>Carteirinha Digital</Text>
        <Text style={styles.memberSub}>Congregação Carvalho Ramos — Rio de Janeiro</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.tagGold}>DÍZIMOS &amp; OFERTAS</Text>
        <Text style={styles.title}>Chave PIX da Igreja</Text>
        <Text style={styles.pixBox}>pix@ibpmcr.org.br</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>💬 Sugerir Melhoria no App</Text>
        <TextInput
          style={styles.input}
          placeholder="O que podemos melhorar para a igreja?"
          multiline
          value={feedback}
          onChangeText={setFeedback}
        />
        <TouchableOpacity style={styles.btnPrimary} onPress={enviarFeedback}>
          <Text style={styles.btnText}>Enviar Feedback</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF9F6' },
  content: { padding: 16, gap: 14 },
  memberCard: { backgroundColor: '#18181B', borderRadius: 16, padding: 18, borderBottomWidth: 4, borderBottomColor: '#D4AF37' },
  memberBadge: { color: '#D4AF37', fontSize: 11, fontWeight: '800', marginBottom: 4 },
  memberName: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  memberSub: { color: '#D4D4D8', fontSize: 12, marginTop: 4 },
  card: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E4E4E7', borderRadius: 14, padding: 16, gap: 8 },
  tagGold: { alignSelf: 'flex-start', backgroundColor: '#FEF3C7', color: '#92400E', fontSize: 10, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  title: { fontSize: 15, fontWeight: '700', color: '#18181B' },
  pixBox: { backgroundColor: '#F4F4F5', padding: 10, borderRadius: 8, fontWeight: '700', color: '#18181B' },
  input: { backgroundColor: '#F4F4F5', borderWidth: 1, borderColor: '#E4E4E7', borderRadius: 8, padding: 10, minHeight: 60, fontSize: 13 },
  btnPrimary: { backgroundColor: '#B91C1C', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
