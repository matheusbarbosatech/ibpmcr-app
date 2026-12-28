import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Image, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getPixQrCodeUrl } from '../lib/churchConfig';
import { AppIcon, ScreenContainer, Card, Badge, Button, useToast } from '../components/ui';
import { colors, spacing, radius, typography, fonts } from '../theme/tokens';

const KIDS_STORAGE_KEY = 'ibpmcr_checkin_kids_v1';

interface ChildProfile {
  id: string;
  nome: string;
  idade: string;
  alergias: string;
  responsavel: string;
  telefone: string;
}

interface ActiveCheckin {
  code: string;
  childId: string;
  childName: string;
  idade: string;
  alergias: string;
  responsavel: string;
  entradaEm: string;
  retiradoEm?: string;
}

interface KidsStore {
  children: ChildProfile[];
  checkins: ActiveCheckin[];
}

function generateSecurityCode(): string {
  const num = Math.floor(100 + Math.random() * 900);
  return `K-${num}`;
}

export default function CheckinKidsScreen() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<'pais' | 'professora'>('pais');
  const [store, setStore] = useState<KidsStore>({ children: [], checkins: [] });

  // Cadastro filho
  const [nome, setNome] = useState('');
  const [idade, setIdade] = useState('');
  const [alergias, setAlergias] = useState('');
  const [responsavel, setResponsavel] = useState('');
  const [telefone, setTelefone] = useState('');

  // Validação professora
  const [codigoBusca, setCodigoBusca] = useState('');

  useEffect(() => {
    AsyncStorage.getItem(KIDS_STORAGE_KEY)
      .then((raw) => {
        if (raw) setStore(JSON.parse(raw));
      })
      .catch(() => {});
  }, []);

  async function persist(next: KidsStore) {
    setStore(next);
    try {
      await AsyncStorage.setItem(KIDS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }

  async function cadastrarCrianca() {
    if (!nome.trim() || !idade.trim() || !responsavel.trim()) {
      showToast('Preencha o nome da criança, a idade e o nome do responsável.', 'error');
      return;
    }
    const child: ChildProfile = {
      id: `kid-${Date.now()}`,
      nome: nome.trim(),
      idade: idade.trim(),
      alergias: alergias.trim() || 'Nenhuma informada',
      responsavel: responsavel.trim(),
      telefone: telefone.trim() || '—',
    };
    await persist({ ...store, children: [child, ...store.children] });
    setNome('');
    setIdade('');
    setAlergias('');
    showToast(`${child.nome} cadastrado(a)! Agora faça o check-in com 1 toque.`, 'success');
  }

  async function fazerCheckin(child: ChildProfile) {
    const alreadyActive = store.checkins.find((c) => c.childId === child.id && !c.retiradoEm);
    if (alreadyActive) {
      showToast(`${child.nome} já está na Salinha com código ${alreadyActive.code}!`, 'info');
      return;
    }
    const code = generateSecurityCode();
    const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const ck: ActiveCheckin = {
      code,
      childId: child.id,
      childName: child.nome,
      idade: child.idade,
      alergias: child.alergias,
      responsavel: child.responsavel,
      entradaEm: hora,
    };
    await persist({ ...store, checkins: [ck, ...store.checkins] });
    showToast(`Check-in confirmado! Código de retirada segura: ${code}`, 'success');
  }

  async function darBaixaRetirada(codeToMatch?: string) {
    const clean = (codeToMatch || codigoBusca).trim().toUpperCase();
    if (!clean) {
      showToast('Digite o código de retirada (ex: K-482).', 'error');
      return;
    }
    const idx = store.checkins.findIndex((c) => c.code.toUpperCase() === clean && !c.retiradoEm);
    if (idx === -1) {
      showToast(`Código "${clean}" não encontrado entre os check-ins ativos.`, 'error');
      return;
    }
    const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const nextCheckins = store.checkins.map((c, i) =>
      i === idx ? { ...c, retiradoEm: hora } : c
    );
    await persist({ ...store, checkins: nextCheckins });
    setCodigoBusca('');
    showToast(`Retirada segura de ${store.checkins[idx].childName} confirmada às ${hora}!`, 'success');
  }

  const ativos = store.checkins.filter((c) => !c.retiradoEm);

  return (
    <ScreenContainer>
      <View style={styles.hero}>
        <Badge label="Segurança Infantil • IBPMCR Kids" tone="gold" />
        <Text style={styles.heroTitle}>Check-in Seguro da Salinha</Text>
        <Text style={styles.heroSub}>
          Cadastre seus filhos uma única vez e gere um código exclusivo de retirada a cada culto. Somente quem apresentar o código no celular retira a criança.
        </Text>
        <View style={styles.tabRow}>
          <TouchableOpacity
            onPress={() => setTab('pais')}
            style={[styles.tabBtn, tab === 'pais' && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, tab === 'pais' && { color: '#FFFFFF' }]}>
              👨‍👩‍👧 Pais / Responsáveis
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setTab('professora')}
            style={[styles.tabBtn, tab === 'professora' && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, tab === 'professora' && { color: '#FFFFFF' }]}>
              👩‍🏫 Recepção Salinha ({ativos.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {tab === 'pais' ? (
        <View style={{ gap: spacing.md }}>
          {/* ETIQUETAS ATIVAS */}
          {ativos.map((ck) => (
            <Card key={ck.code} style={styles.ticketCard}>
              <View style={styles.rowBetween}>
                <Badge label="CHECK-IN ATIVO NA SALINHA" tone="green" />
                <Text style={styles.metaText}>Entrada: {ck.entradaEm}</Text>
              </View>
              <View style={styles.ticketBody}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.codeLabel}>CÓDIGO DE RETIRADA</Text>
                  <Text style={styles.codeBig}>{ck.code}</Text>
                  <Text style={styles.kidName}>{ck.childName} ({ck.idade} anos)</Text>
                  <Text style={styles.metaText}>Responsável: {ck.responsavel}</Text>
                  <Text style={styles.allergyText}>Obs/Alergias: {ck.alergias}</Text>
                </View>
                <Image
                  source={{ uri: getPixQrCodeUrl(`IBPMCR-KIDS:${ck.code}:${ck.childName}`) }}
                  style={styles.qrImg}
                />
              </View>
            </Card>
          ))}

          {/* FILHOS CADASTRADOS */}
          {store.children.length > 0 ? (
            <Card>
              <Text style={styles.sectionTitle}>Meus Filhos Cadastrados</Text>
              <View style={{ gap: spacing.sm }}>
                {store.children.map((ch) => (
                  <View key={ch.id} style={styles.childRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.kidName}>{ch.nome} • {ch.idade} anos</Text>
                      <Text style={styles.metaText}>Resp.: {ch.responsavel} · Alergias: {ch.alergias}</Text>
                    </View>
                    <Button label="Check-in" variant="primary" onPress={() => fazerCheckin(ch)} />
                  </View>
                ))}
              </View>
            </Card>
          ) : null}

          {/* FORMULÁRIO DE CADASTRO */}
          <Card>
            <Badge label="Cadastro Rápido" tone="blue" />
            <Text style={styles.sectionTitle}>Cadastrar Criança</Text>
            <TextInput
              value={nome}
              onChangeText={setNome}
              placeholder="Nome da criança (ex: Laura)"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
            <View style={styles.twoCols}>
              <TextInput
                value={idade}
                onChangeText={setIdade}
                placeholder="Idade (ex: 4)"
                keyboardType="numeric"
                placeholderTextColor={colors.textMuted}
                style={[styles.input, { flex: 1 }]}
              />
              <TextInput
                value={telefone}
                onChangeText={setTelefone}
                placeholder="WhatsApp (21)..."
                placeholderTextColor={colors.textMuted}
                style={[styles.input, { flex: 1.6 }]}
              />
            </View>
            <TextInput
              value={responsavel}
              onChangeText={setResponsavel}
              placeholder="Nome do Pai / Mãe / Responsável"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
            <TextInput
              value={alergias}
              onChangeText={setAlergias}
              placeholder="Alergias ou observações (opcional — ex: intolerância à lactose)"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
            <Button
              label="Salvar Cadastro da Criança"
              icon="add-circle-outline"
              variant="navy"
              onPress={cadastrarCrianca}
            />
          </Card>
        </View>
      ) : (
        /* ABA PROFESSORA DA SALINHA */
        <View style={{ gap: spacing.md }}>
          <Card>
            <Badge label="Validação de Retirada" tone="red" />
            <Text style={styles.sectionTitle}>Conferir Código dos Pais</Text>
            <TextInput
              value={codigoBusca}
              onChangeText={setCodigoBusca}
              placeholder="Digite o código (ex: K-482)"
              autoCapitalize="characters"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
            <Button
              label="Validar Código e Liberar Criança"
              icon="shield-checkmark-outline"
              variant="primary"
              onPress={() => darBaixaRetirada()}
            />
          </Card>

          <Card>
            <Text style={styles.sectionTitle}>Crianças na Salinha Agora ({ativos.length})</Text>
            {ativos.length === 0 ? (
              <Text style={styles.metaText}>Nenhuma criança com check-in ativo neste momento.</Text>
            ) : (
              ativos.map((ck) => (
                <View key={ck.code} style={styles.childRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.kidName}>
                      [{ck.code}] {ck.childName} ({ck.idade} anos)
                    </Text>
                    <Text style={styles.metaText}>
                      Entrada {ck.entradaEm} · Resp.: {ck.responsavel}
                    </Text>
                    <Text style={styles.allergyText}>Alergias: {ck.alergias}</Text>
                  </View>
                  <Button
                    label="Dar Baixa"
                    variant="outline"
                    onPress={() => darBaixaRetirada(ck.code)}
                  />
                </View>
              ))
            )}
          </Card>
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.navyDark, borderRadius: radius.xl, padding: spacing.lg, gap: spacing.sm },
  heroTitle: { fontFamily: fonts.serif, fontSize: 26, fontWeight: '600', color: colors.textInverse },
  heroSub: { fontSize: 13, color: colors.textInverseSoft, lineHeight: 20 },
  tabRow: { flexDirection: 'row', backgroundColor: colors.navy, borderRadius: radius.full, padding: 4, gap: 4, marginTop: 4 },
  tabBtn: { flex: 1, paddingVertical: 9, borderRadius: radius.full, alignItems: 'center' },
  tabBtnActive: { backgroundColor: colors.heartRed },
  tabText: { fontSize: 12, fontWeight: '700', color: colors.textInverseSoft },
  ticketCard: { borderColor: colors.success, backgroundColor: colors.successSoft },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ticketBody: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.xs },
  codeLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1, color: colors.success },
  codeBig: { fontSize: 32, fontWeight: '900', color: colors.navyDark, letterSpacing: 2 },
  kidName: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  metaText: { fontSize: 12, color: colors.textSecondary },
  allergyText: { fontSize: 12, fontWeight: '700', color: colors.heartRedDark },
  qrImg: { width: 92, height: 92, borderRadius: radius.md, backgroundColor: '#FFFFFF' },
  sectionTitle: { ...typography.h3, color: colors.textPrimary },
  childRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.textPrimary,
    backgroundColor: colors.bg,
  },
  twoCols: { flexDirection: 'row', gap: spacing.sm },
});
