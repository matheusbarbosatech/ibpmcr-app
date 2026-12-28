import { useState } from 'react';
import { View, Text, TextInput, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';
import { ScreenContainer, Card, Button, useToast } from '../components/ui';
import { colors, spacing, radius, typography } from '../theme/tokens';

export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ next?: string }>();
  const { signIn, signUp } = useAuth();
  const { showToast } = useToast();

  const [modo, setModo] = useState<'login' | 'cadastro'>('login');
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!email.trim() || !senha.trim()) {
      showToast('Preencha e-mail e senha para continuar.', 'error');
      return;
    }

    if (modo === 'cadastro' && !nome.trim()) {
      showToast('Informe seu nome completo para criar sua carteirinha.', 'error');
      return;
    }

    if (senha.length < 6) {
      showToast('A senha precisa ter pelo menos 6 caracteres.', 'error');
      return;
    }

    setLoading(true);
    if (modo === 'login') {
      const { error } = await signIn(email, senha);
      setLoading(false);
      if (error) {
        showToast('E-mail ou senha incorretos. Verifique seus dados.', 'error');
      } else {
        showToast('Bem-vindo(a) de volta à IBPMCR!', 'success');
        const destino = params.next === '/admin' ? '/admin' : '/perfil';
        router.replace(destino as any);
      }
    } else {
      const { error } = await signUp({
        email,
        password: senha,
        nomeCompleto: nome,
        telefone,
      });
      setLoading(false);
      if (error) {
        showToast(`Não foi possível cadastrar: ${error}`, 'error');
      } else {
        showToast('Conta criada! Verifique seu e-mail ou faça login agora.', 'success');
        setModo('login');
      }
    }
  }

  async function recuperarSenha() {
    if (!email.trim()) {
      showToast('Digite seu e-mail acima e toque novamente em Esqueci minha senha.', 'info');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase());
    setLoading(false);
    if (error) showToast(error.message, 'error');
    else showToast('Link de redefinição enviado para o seu e-mail!', 'success');
  }

  return (
    <ScreenContainer maxWidth={480}>
      <View style={styles.brandHeader}>
        <Image source={require('../assets/icon.png')} style={styles.logo} />
        <Text style={styles.brandTitle}>Área do Membro</Text>
        <Text style={styles.brandSub}>
          Acesse sua carteirinha digital, datas de aniversário, escalas de ministério e (para pastores e líderes) o painel administrativo.
        </Text>
      </View>

      <Card style={styles.formCard}>
        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={[styles.tabBtn, modo === 'login' && styles.tabBtnActive]}
            onPress={() => setModo('login')}
          >
            <Text style={[styles.tabText, modo === 'login' && styles.tabTextActive]}>Entrar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, modo === 'cadastro' && styles.tabBtnActive]}
            onPress={() => setModo('cadastro')}
          >
            <Text style={[styles.tabText, modo === 'cadastro' && styles.tabTextActive]}>
              Criar Conta
            </Text>
          </TouchableOpacity>
        </View>

        {modo === 'cadastro' ? (
          <>
            <View style={styles.field}>
              <Text style={styles.label}>Nome completo *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Maria Clara Silva"
                placeholderTextColor={colors.textMuted}
                value={nome}
                onChangeText={setNome}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>WhatsApp (opcional)</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: (21) 99999-9999"
                placeholderTextColor={colors.textMuted}
                keyboardType="phone-pad"
                value={telefone}
                onChangeText={setTelefone}
              />
            </View>
          </>
        ) : null}

        <View style={styles.field}>
          <Text style={styles.label}>E-mail *</Text>
          <TextInput
            style={styles.input}
            placeholder="seu-email@exemplo.com"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Senha *</Text>
          <TextInput
            style={styles.input}
            placeholder="Mínimo 6 caracteres"
            placeholderTextColor={colors.textMuted}
            secureTextEntry
            value={senha}
            onChangeText={setSenha}
          />
        </View>

        <Button
          label={modo === 'login' ? 'Entrar na Minha Conta' : 'Criar Conta de Membro'}
          icon="lock-closed-outline"
          variant="primary"
          loading={loading}
          onPress={handleSubmit}
          style={{ marginTop: spacing.xs }}
        />

        {modo === 'login' ? (
          <TouchableOpacity onPress={recuperarSenha} style={styles.forgotBtn}>
            <Text style={styles.forgotText}>Esqueci minha senha</Text>
          </TouchableOpacity>
        ) : null}

        <TouchableOpacity onPress={() => router.push('/privacidade')} style={styles.privacyLink}>
          <Text style={styles.privacyText}>
            Ao continuar, você concorda com nossa Política de Privacidade (LGPD).
          </Text>
        </TouchableOpacity>
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  brandHeader: { alignItems: 'center', gap: spacing.sm, paddingTop: spacing.md },
  logo: { width: 64, height: 64, borderRadius: radius.lg },
  brandTitle: { ...typography.h1, color: colors.textPrimary },
  brandSub: { ...typography.caption, color: colors.textSecondary, textAlign: 'center', maxWidth: 360 },
  formCard: { padding: spacing.xl, gap: spacing.md },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: 4,
    gap: 4,
  },
  tabBtn: { flex: 1, paddingVertical: spacing.sm, borderRadius: radius.sm, alignItems: 'center' },
  tabBtnActive: { backgroundColor: colors.navy },
  tabText: { fontSize: 13, fontWeight: '700', color: colors.textSecondary },
  tabTextActive: { color: colors.textInverse },
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 15,
    color: colors.textPrimary,
  },
  forgotBtn: { alignSelf: 'center', paddingVertical: 4 },
  forgotText: { fontSize: 13, fontWeight: '700', color: colors.heartRed },
  privacyLink: { alignSelf: 'center', paddingTop: 4 },
  privacyText: { fontSize: 11, color: colors.textMuted, textAlign: 'center', textDecorationLine: 'underline' },
});
