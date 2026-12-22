import { useEffect, useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { supabase } from '../../lib/supabase';

export default function OracaoScreen() {
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [texto, setTexto] = useState('');
  const [privado, setPrivado] = useState(false);

  async function carregar() {
    const { data } = await supabase.from('pedidos_oracao').select('*').eq('privado', false).order('criado_em', { ascending: false });
    if (data) setPedidos(data);
  }

  useEffect(() => { carregar(); }, []);

  async function enviar() {
    if (!texto.trim()) return;
    const { error } = await supabase.from('pedidos_oracao').insert({ autor: 'Membro', pedido: texto.trim(), privado });
    if (error) Alert.alert('Erro', error.message);
    else {
      setTexto('');
      Alert.alert('Enviado!', privado ? 'Seu pedido foi enviado em sigilo aos pastores.' : 'Seu pedido já está no mural!');
      carregar();
    }
  }

  async function orar(id: string, atual: number) {
    await supabase.from('pedidos_oracao').update({ orando_count: atual + 1 }).eq('id', id);
    carregar();
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.title}>Enviar Pedido de Oração</Text>
        <TextInput
          style={styles.input}
          placeholder="Escreva seu pedido aqui..."
          multiline
          value={texto}
          onChangeText={setTexto}
        />
        <TouchableOpacity onPress={() => setPrivado(!privado)} style={styles.checkRow}>
          <Text style={styles.sub}>{privado ? '☑' : '☐'} Apenas para os pastores (privado)</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnPrimary} onPress={enviar}>
          <Text style={styles.btnText}>Enviar Pedido</Text>
        </TouchableOpacity>
      </View>

      {pedidos.map((p) => (
        <View key={p.id} style={styles.card}>
          <Text style={styles.title}>{p.autor}</Text>
          <Text style={styles.sub}>{p.pedido}</Text>
          <TouchableOpacity style={styles.btnOutline} onPress={() => orar(p.id, p.orando_count)}>
            <Text style={styles.btnOutlineText}>🙏 Estou orando ({p.orando_count})</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF9F6' },
  content: { padding: 16, gap: 12 },
  card: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E4E4E7', borderRadius: 14, padding: 16, gap: 8 },
  title: { fontSize: 15, fontWeight: '700', color: '#18181B' },
  sub: { fontSize: 13, color: '#52525B' },
  input: { backgroundColor: '#F4F4F5', borderWidth: 1, borderColor: '#E4E4E7', borderRadius: 8, padding: 10, minHeight: 70, fontSize: 13 },
  checkRow: { paddingVertical: 4 },
  btnPrimary: { backgroundColor: '#B91C1C', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  btnOutline: { borderWidth: 1.5, borderColor: '#B91C1C', paddingVertical: 8, borderRadius: 8, alignItems: 'center', marginTop: 4 },
  btnOutlineText: { color: '#B91C1C', fontWeight: '700', fontSize: 12 },
});
