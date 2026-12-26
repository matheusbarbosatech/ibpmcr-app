import { View, Text, Linking, StyleSheet } from 'react-native';
import { CHURCH_INFO, buildWhatsAppUrl } from '../lib/churchConfig';
import { ScreenContainer, Card, Badge, Button } from '../components/ui';
import { colors, spacing, typography, fonts } from '../theme/tokens';

export default function PrivacidadeScreen() {
  return (
    <ScreenContainer maxWidth={720}>
      <Card>
        <Badge label="LGPD • TRANSPARÊNCIA & LOJAS OFICIAIS" tone="gold" />
        <Text style={styles.title}>Política de Privacidade &amp; Termos de Uso</Text>
        <Text style={styles.meta}>
          {CHURCH_INFO.nomeCompleto} • CNPJ {CHURCH_INFO.cnpj}{'\n'}
          Última atualização: Dezembro de 2026 • Versão 2.0
        </Text>

        <Text style={styles.h3}>1. Quais dados coletamos</Text>
        <Text style={styles.body}>
          Coletamos apenas os dados fornecidos voluntariamente por você ao usar o aplicativo: nome, e-mail, WhatsApp, datas opcionais de aniversário/casamento, pedidos de oração, inscrições em eventos/RCAs e reservas na cantina.
        </Text>

        <Text style={styles.h3}>2. Como usamos seus dados</Text>
        <Text style={styles.body}>
          Seus dados são utilizados exclusivamente para cuidado pastoral, comunicação de avisos/eventos da igreja, organização da cantina, escalas de voluntariado e carteirinha digital do membro. Jamais vendemos ou compartilhamos dados com terceiros para fins comerciais.
        </Text>

        <Text style={styles.h3}>3. Sigilo Pastoral (Refúgio Silencioso &amp; Gabinete)</Text>
        <Text style={styles.body}>
          Pedidos marcados como anônimos ou em sigilo pastoral são protegidos por políticas de segurança no banco de dados (Row Level Security) e visíveis exclusivamente à equipe pastoral autorizada.
        </Text>

        <Text style={styles.h3}>4. Pagamentos e PIX</Text>
        <Text style={styles.body}>
          O aplicativo não armazena números de cartão de crédito nem senhas bancárias. Todas as contribuições e reservas via PIX geram apenas o código padrão do Banco Central (EMV/BR Code) para pagamento no aplicativo do seu próprio banco.
        </Text>

        <Text style={styles.h3}>5. Seus Direitos (LGPD) e Exclusão de Conta</Text>
        <Text style={styles.body}>
          A qualquer momento você pode solicitar correção ou exclusão completa da sua conta e dados pessoais diretamente na aba "Membro" (botão "Excluir Minha Conta") ou pelo WhatsApp oficial da secretaria da igreja.
        </Text>

        <View style={{ marginTop: spacing.sm }}>
          <Button
            label="Falar com a Secretaria (LGPD / Suporte)"
            icon="logo-whatsapp"
            variant="whatsapp"
            onPress={() =>
              Linking.openURL(
                buildWhatsAppUrl(
                  CHURCH_INFO.whatsappSecretaria,
                  'Olá! Preciso de suporte sobre privacidade ou dados no aplicativo da IBPM Carvalho Ramos.'
                )
              )
            }
          />
        </View>
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.h1, fontFamily: fonts.serif, color: colors.textPrimary },
  meta: { ...typography.caption, color: colors.textMuted },
  h3: { ...typography.h3, color: colors.textPrimary, marginTop: spacing.sm },
  body: { ...typography.body, color: colors.textSecondary, lineHeight: 22 },
});
