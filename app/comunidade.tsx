import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Linking,
  Platform,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import { supabase } from '../lib/supabase';
import {
  CHURCH_INFO,
  gerarPixCopiaECola,
  buildWhatsAppUrl,
} from '../lib/churchConfig';
import {
  AppIcon,
  ScreenContainer,
  Card,
  Badge,
  Button,
  AppModal,
  useToast,
} from '../components/ui';
import { colors, spacing, radius, typography, fonts } from '../theme/tokens';

type SubTab = 'rifas' | 'missoes' | 'profissionais' | 'batismo';

const RIFA_CAMPANHA = {
  id: 'rifa-face-a-face-2027',
  titulo: 'Rifa Solidária • Bolo Artesanal (Apadrinhe um Jovem no Face a Face)',
  valor: 10,
  totalNumeros: 50,
};

const LICOES_BATISMO = [
  {
    id: 'l1',
    titulo: '1. O que é o Batismo nas Águas?',
    resumo:
      'Ato público de fé e obediência a Jesus (Mateus 28:19; Romanos 6:4), simbolizando morrer para a velha vida e nascer para uma nova caminhada com Cristo.',
  },
  {
    id: 'l2',
    titulo: '2. Aliança com a Família da Fé (IBPMCR)',
    resumo:
      'Caminhar em comunhão nos cultos, na RCA (Reunião de Corações Ardentes), na EBD e servir com seus dons em um ministério da casa.',
  },
  {
    id: 'l3',
    titulo: '3. Vida Devocional, Dízimo e Santidade',
    resumo:
      'Cultivar oração diária, leitura bíblica e fidelidade como princípio espiritual (2 Co 9:7), vivendo o testemunho cristão em casa e no trabalho.',
  },
  {
    id: 'l4',
    titulo: '4. Preparo Prático para o Dia no Centro de Comunhão',
    resumo:
      'Nossos batismos acontecem pela manhã no Centro de Comunhão (Salim), com celebração, comunhão e café da igreja. Leve roupa adequada e toalha.',
  },
];

const DEFAULT_PROFISSIONAIS = [
  {
    id: 'p1',
    titulo: 'Ótica Expresso — Exame & Óculos',
    descricao: 'Parceiro do Projeto Óculos Novo na IBPMCR (parcelamento facilitado para irmãos).',
    autor: 'Presb. Emilson',
    whatsapp: CHURCH_INFO.whatsappSecretaria,
    categoria: 'Saúde & Ótica',
  },
  {
    id: 'p2',
    titulo: 'Barbearia dos Irmãos',
    descricao: 'Cortes masculinos e barba com atendimento acolhedor e desconto para a igreja.',
    autor: 'Daniel & Mateus',
    whatsapp: CHURCH_INFO.whatsappSecretaria,
    categoria: 'Serviços',
  },
];

const BATISMO_STORAGE = 'ibpmcr_trilha_batismo_v2';

export default function ComunidadeScreen() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<SubTab>('rifas');

  // Rifas
  const [reservados, setReservados] = useState<Record<number, string>>({});
  const [numSelecionado, setNumSelecionado] = useState<number | null>(null);
  const [rifaNome, setRifaNome] = useState('');
  const [rifaZap, setRifaZap] = useState('');
  const [enviandoRifa, setEnviandoRifa] = useState(false);

  // Profissionais & Achados
  const [profissionais, setProfissionais] = useState<any[]>(DEFAULT_PROFISSIONAIS);
  const [achados, setAchados] = useState<any[]>([]);
  const [modalProf, setModalProf] = useState(false);
  const [profTitulo, setProfTitulo] = useState('');
  const [profDesc, setProfDesc] = useState('');
  const [profAutor, setProfAutor] = useState('');
  const [profZap, setProfZap] = useState('');

  // Batismo
  const [concluidas, setConcluidas] = useState<Record<string, boolean>>({});
  const [batismoNome, setBatismoNome] = useState('');
  const [batismoZap, setBatismoZap] = useState('');

  const carregar = useCallback(async () => {
    const [resRifas, resCom] = await Promise.all([
      supabase.from('rifas_reservas').select('*').eq('campanha_id', RIFA_CAMPANHA.id),
      supabase.from('comunidade_itens').select('*').eq('ativo', true).order('criado_em', { ascending: false }),
    ]);

    if (!resRifas.error && resRifas.data) {
      const map: Record<number, string> = {};
      resRifas.data.forEach((r: any) => {
        map[Number(r.numero)] = r.nome;
      });
      setReservados(map);
    }

    if (!resCom.error && resCom.data && resCom.data.length > 0) {
      const profs = resCom.data.filter((x: any) => x.tipo === 'profissional');
      if (profs.length > 0) setProfissionais(profs);
      setAchados(resCom.data.filter((x: any) => x.tipo === 'achados' || x.tipo === 'remedio'));
    }
  }, []);

  useEffect(() => {
    carregar();
    AsyncStorage.getItem(BATISMO_STORAGE)
      .then((v) => {
        if (v) setConcluidas(JSON.parse(v));
      })
      .catch(() => {});
  }, [carregar]);

  async function reservarNumero() {
    if (numSelecionado === null) return;
    if (!rifaNome.trim() || !rifaZap.trim()) {
      showToast('Informe seu nome e WhatsApp (para te avisarmos se você ganhar!).', 'error');
      return;
    }
    setEnviandoRifa(true);
    const { error } = await supabase.from('rifas_reservas').insert({
      campanha_id: RIFA_CAMPANHA.id,
      numero: numSelecionado,
      nome: rifaNome.trim(),
      whatsapp: rifaZap.trim(),
      pago: false,
    });
    setEnviandoRifa(false);

    if (error && !error.message.includes('does not exist')) {
      showToast('Esse número já pode ter sido reservado. Escolha outro.', 'error');
      return;
    }

    setReservados((prev) => ({ ...prev, [numSelecionado]: rifaNome.trim() }));
    const pix = gerarPixCopiaECola(
      RIFA_CAMPANHA.valor,
      `RIFA NUM ${numSelecionado}`,
      CHURCH_INFO.pix.chaveEmv,
      `RIFA${numSelecionado}`
    );
    try {
      await Clipboard.setStringAsync(pix);
    } catch {
      if (Platform.OS === 'web' && navigator?.clipboard) {
        navigator.clipboard.writeText(pix).catch(() => {});
      }
    }
    showToast(`Número ${String(numSelecionado).padStart(2, '0')} reservado! PIX R$ 10 copiado.`, 'success');
    setNumSelecionado(null);
    setRifaNome('');
    setRifaZap('');
  }

  async function cadastrarProfissional() {
    if (!profTitulo.trim() || !profAutor.trim() || !profZap.trim()) {
      showToast('Preencha serviço, seu nome e WhatsApp.', 'error');
      return;
    }
    await supabase.from('comunidade_itens').insert({
      tipo: 'profissional',
      titulo: profTitulo.trim(),
      descricao: profDesc.trim() || 'Serviço oferecido por membro da IBPMCR.',
      autor: profAutor.trim(),
      whatsapp: profZap.trim(),
      categoria: 'Irmãos da Casa',
    });
    setProfissionais((prev) => [
      {
        id: String(Date.now()),
        titulo: profTitulo.trim(),
        descricao: profDesc.trim() || 'Serviço oferecido por membro da IBPMCR.',
        autor: profAutor.trim(),
        whatsapp: profZap.trim(),
        categoria: 'Irmãos da Casa',
      },
      ...prev,
    ]);
    setModalProf(false);
    setProfTitulo('');
    setProfDesc('');
    setProfAutor('');
    setProfZap('');
    showToast('Serviço publicado no Guia da Casa!', 'success');
  }

  async function toggleLicao(id: string) {
    const next = { ...concluidas, [id]: !concluidas[id] };
    setConcluidas(next);
    try {
      await AsyncStorage.setItem(BATISMO_STORAGE, JSON.stringify(next));
    } catch {}
  }

  async function enviarInteresseBatismo() {
    if (!batismoNome.trim() || !batismoZap.trim()) {
      showToast('Informe seu nome e WhatsApp para o pastor agendar seu batismo.', 'error');
      return;
    }
    const feitas = Object.values(concluidas).filter(Boolean).length;
    await supabase.from('comunidade_itens').insert({
      tipo: 'batismo',
      titulo: `Interesse em Batismo — ${batismoNome.trim()}`,
      descricao: `Lições concluídas: ${feitas}/${LICOES_BATISMO.length}`,
      autor: batismoNome.trim(),
      whatsapp: batismoZap.trim(),
      categoria: 'Batismo',
    });
    showToast('Pedido de batismo registrado! A liderança entrará em contato.', 'success');
    Linking.openURL(
      buildWhatsAppUrl(
        CHURCH_INFO.whatsappSecretaria,
        `🕊️ *Quero me Batizar — IBPMCR*\nNome: ${batismoNome.trim()}\nWhatsApp: ${batismoZap.trim()}\nLições lidas no app: ${feitas}/${LICOES_BATISMO.length}`
      )
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.hero}>
        <Badge label="COMUNIDADE & MISSÕES IBPMCR" tone="gold" />
        <Text style={styles.heroTitle}>Vida em Comunidade</Text>
        <Text style={styles.heroSub}>
          Rifas solidárias, encomenda de Revista EBD, Missões em Campo Grande &amp; Piauí, Guia de Profissionais da Casa e Trilha de Batismo.
        </Text>
      </View>

      <View style={styles.tabsRow}>
        {(
          [
            { k: 'rifas', l: 'Rifas & EBD' },
            { k: 'missoes', l: 'Missões & Social' },
            { k: 'profissionais', l: 'Profissionais' },
            { k: 'batismo', l: 'Batismo' },
          ] as Array<{ k: SubTab; l: string }>
        ).map((t) => {
          const active = tab === t.k;
          return (
            <TouchableOpacity
              key={t.k}
              onPress={() => setTab(t.k)}
              style={[styles.tabPill, active && styles.tabPillActive]}
            >
              <Text style={[styles.tabPillText, active && styles.tabPillTextActive]}>{t.l}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ABA 1: RIFAS SOLIDÁRIAS & ENCOMENDAS (REVISTA EBD / CAMISA) */}
      {tab === 'rifas' ? (
        <View style={{ gap: spacing.md }}>
          <Card>
            <Badge label={`R$ ${RIFA_CAMPANHA.valor},00 por número`} tone="red" />
            <Text style={styles.cardTitle}>{RIFA_CAMPANHA.titulo}</Text>
            <Text style={styles.cardSub}>
              Toque em um número disponível abaixo para reservar com seu WhatsApp (nunca mais perde quem ganhou!) e copiar o PIX de R$ 10,00.
            </Text>

            <View style={styles.rifaGrid}>
              {Array.from({ length: RIFA_CAMPANHA.totalNumeros }, (_, idx) => idx + 1).map((n) => {
                const ocupado = !!reservados[n];
                return (
                  <TouchableOpacity
                    key={n}
                    disabled={ocupado}
                    onPress={() => setNumSelecionado(n)}
                    style={[styles.rifaCell, ocupado && styles.rifaCellTaken]}
                  >
                    <Text style={[styles.rifaNum, ocupado && styles.rifaNumTaken]}>
                      {String(n).padStart(2, '0')}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Card>

          <Card>
            <Badge label="Encomendas Oficiais da Casa" tone="gold" />
            <Text style={styles.cardTitle}>Revista Própria de EBD &amp; Camisa Oficial</Text>
            <Text style={styles.cardSub}>
              Nossa Escola Bíblica Dominical usa revista própria escrita por teólogos da IBPM. Reserve sua revista semestral ou camisa da igreja direto no WhatsApp da secretaria:
            </Text>
            <View style={styles.rowWrap}>
              <Button
                label="Encomendar Revista EBD"
                icon="book-outline"
                variant="navy"
                onPress={() =>
                  Linking.openURL(
                    buildWhatsAppUrl(
                      CHURCH_INFO.whatsappSecretaria,
                      '📚 Olá! Quero encomendar a Revista da EBD da IBPM Carvalho Ramos.'
                    )
                  )
                }
                style={{ flex: 1 }}
              />
              <Button
                label="Encomendar Camisa"
                icon="gift-outline"
                variant="outline"
                onPress={() =>
                  Linking.openURL(
                    buildWhatsAppUrl(
                      CHURCH_INFO.whatsappSecretaria,
                      '👕 Olá! Quero encomendar a Camisa Oficial da IBPM Carvalho Ramos.'
                    )
                  )
                }
              />
            </View>
          </Card>
        </View>
      ) : null}

      {/* ABA 2: MISSÕES, AÇÃO SOCIAL, BANCO DE REMÉDIOS & ACHADOS */}
      {tab === 'missoes' ? (
        <View style={{ gap: spacing.md }}>
          <Card>
            <Badge label="Evangelismo & Amor Prático" tone="red" />
            <Text style={styles.cardTitle}>Café Social &amp; Sopão em Campo Grande</Text>
            <Text style={styles.cardSub}>
              • Domingo às 06h30 — Café Social para pessoas em situação de rua (saída na porta do templo).{'\n'}
              • Terça-feira às 19h00 — Sopão Solidário e entrega de cobertores/kits de higiene.{'\n'}
              • Obra Missionária no Sertão do Piauí (sustento mensal e caravanas).
            </Text>
            <Button
              label="Quero Servir em Missões (WhatsApp)"
              icon="logo-whatsapp"
              variant="whatsapp"
              onPress={() =>
                Linking.openURL(
                  buildWhatsAppUrl(
                    CHURCH_INFO.whatsappSecretaria,
                    '🌍 Olá! Quero ser voluntário(a) no Café Social / Sopão do Departamento de Missões da IBPMCR!'
                  )
                )
              }
            />
          </Card>

          <Card>
            <Badge label="Rede Solidária" tone="gold" />
            <Text style={styles.cardTitle}>Banco de Remédios, Cestas &amp; Achados e Perdidos</Text>
            <Text style={styles.cardSub}>
              Precisa de apoio com medicamentos, cesta básica ou esqueceu algum objeto no templo (fone, Bíblia, chave)?
            </Text>
            {achados.map((item) => (
              <View key={item.id} style={styles.miniBox}>
                <Text style={styles.miniTitle}>{item.titulo}</Text>
                <Text style={styles.cardSub}>{item.descricao}</Text>
              </View>
            ))}
            <Button
              label="Falar com a Ação Social / Secretaria"
              icon="medkit-outline"
              variant="navy"
              onPress={() =>
                Linking.openURL(
                  buildWhatsAppUrl(
                    CHURCH_INFO.whatsappSecretaria,
                    '🤝 Olá! Preciso falar com a Ação Social / Banco Solidário ou Achados e Perdidos da IBPMCR.'
                  )
                )
              }
            />
          </Card>
        </View>
      ) : null}

      {/* ABA 3: GUIA DE PROFISSIONAIS & EMPREGOS DA CASA */}
      {tab === 'profissionais' ? (
        <View style={{ gap: spacing.md }}>
          <Card>
            <View style={styles.rowBetween}>
              <Badge label="Apoie quem é da Casa" tone="gold" />
              <TouchableOpacity onPress={() => setModalProf(true)}>
                <Text style={styles.linkBtn}>+ Divulgar Serviço</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.cardTitle}>Profissionais &amp; Empreendedores da IBPMCR</Text>
            <Text style={styles.cardSub}>
              Fortaleça a economia da nossa comunidade contratando irmãos e irmãs da igreja.
            </Text>
          </Card>

          {profissionais.map((p) => (
            <Card key={p.id}>
              <Badge label={p.categoria || 'Serviços'} tone="blue" />
              <Text style={styles.cardTitle}>{p.titulo}</Text>
              <Text style={styles.cardSub}>{p.descricao}</Text>
              <Text style={styles.metaText}>Responsável: {p.autor}</Text>
              <Button
                label="Chamar no WhatsApp"
                icon="logo-whatsapp"
                variant="whatsapp"
                onPress={() =>
                  Linking.openURL(
                    buildWhatsAppUrl(
                      p.whatsapp || CHURCH_INFO.whatsappSecretaria,
                      `Olá ${p.autor}! Vi seu contato no Guia de Profissionais do app da IBPM Carvalho Ramos.`
                    )
                  )
                }
              />
            </Card>
          ))}
        </View>
      ) : null}

      {/* ABA 4: TRILHA DIGITAL "QUERO ME BATIZAR" */}
      {tab === 'batismo' ? (
        <View style={{ gap: spacing.md }}>
          <Card>
            <Badge label="Para quem trabalha por escala" tone="gold" />
            <Text style={styles.cardTitle}>Trilha Digital: Quero me Batizar</Text>
            <Text style={styles.cardSub}>
              Não consegue ir domingo às 9h na EBD por causa do trabalho? Estude as 4 lições abaixo no seu tempo e avise o pastor para o próximo batismo no Centro de Comunhão!
            </Text>
          </Card>

          {LICOES_BATISMO.map((lic) => {
            const ok = !!concluidas[lic.id];
            return (
              <Card key={lic.id} style={ok ? styles.licaoDone : undefined}>
                <TouchableOpacity onPress={() => toggleLicao(lic.id)} style={styles.licaoRow}>
                  <AppIcon
                    name={ok ? 'checkbox' : 'square-outline'}
                    size={22}
                    color={ok ? colors.heartRed : colors.textMuted}
                  />
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={styles.miniTitle}>{lic.titulo}</Text>
                    <Text style={styles.cardSub}>{lic.resumo}</Text>
                  </View>
                </TouchableOpacity>
              </Card>
            );
          })}

          <Card>
            <Text style={styles.cardTitle}>Confirmar Interesse no Próximo Batismo</Text>
            <TextInput
              style={styles.input}
              placeholder="Seu nome completo *"
              placeholderTextColor={colors.textMuted}
              value={batismoNome}
              onChangeText={setBatismoNome}
            />
            <TextInput
              style={styles.input}
              placeholder="Seu WhatsApp *"
              placeholderTextColor={colors.textMuted}
              keyboardType="phone-pad"
              value={batismoZap}
              onChangeText={setBatismoZap}
            />
            <Button
              label="Enviar para o Pastor"
              icon="send"
              variant="primary"
              onPress={enviarInteresseBatismo}
            />
          </Card>
        </View>
      ) : null}

      {/* MODAL RESERVA DE RIFA */}
      <AppModal
        visible={numSelecionado !== null}
        title={`Reservar Número ${String(numSelecionado || 0).padStart(2, '0')} (R$ ${RIFA_CAMPANHA.valor},00)`}
        onClose={() => setNumSelecionado(null)}
      >
        <Text style={styles.cardSub}>
          Seus dados ficam registrados com segurança para a equipe te avisar caso seu número seja sorteado!
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Seu nome completo *"
          placeholderTextColor={colors.textMuted}
          value={rifaNome}
          onChangeText={setRifaNome}
        />
        <TextInput
          style={styles.input}
          placeholder="Seu WhatsApp *"
          placeholderTextColor={colors.textMuted}
          keyboardType="phone-pad"
          value={rifaZap}
          onChangeText={setRifaZap}
        />
        <Button
          label="Confirmar e Copiar PIX (R$ 10,00)"
          icon="ticket-outline"
          variant="primary"
          loading={enviandoRifa}
          onPress={reservarNumero}
        />
      </AppModal>

      {/* MODAL CADASTRAR PROFISSIONAL */}
      <AppModal
        visible={modalProf}
        title="Divulgar Serviço ou Vaga"
        onClose={() => setModalProf(false)}
      >
        <TextInput
          style={styles.input}
          placeholder="Serviço / Profissão (Ex: Eletricista, Costureira) *"
          placeholderTextColor={colors.textMuted}
          value={profTitulo}
          onChangeText={setProfTitulo}
        />
        <TextInput
          style={styles.input}
          placeholder="Breve descrição"
          placeholderTextColor={colors.textMuted}
          value={profDesc}
          onChangeText={setProfDesc}
        />
        <TextInput
          style={styles.input}
          placeholder="Seu nome *"
          placeholderTextColor={colors.textMuted}
          value={profAutor}
          onChangeText={setProfAutor}
        />
        <TextInput
          style={styles.input}
          placeholder="WhatsApp para contato *"
          placeholderTextColor={colors.textMuted}
          keyboardType="phone-pad"
          value={profZap}
          onChangeText={setProfZap}
        />
        <Button
          label="Publicar no Guia da Casa"
          icon="briefcase-outline"
          variant="navy"
          onPress={cadastrarProfissional}
        />
      </AppModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.navyDark,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  heroTitle: { ...typography.display, fontFamily: fonts.serif, color: colors.textInverse },
  heroSub: { ...typography.body, color: colors.textInverseSoft },
  tabsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  tabPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  tabPillActive: { backgroundColor: colors.navyDark, borderColor: colors.navyDark },
  tabPillText: { fontSize: 12, fontWeight: '700', color: colors.textSecondary },
  tabPillTextActive: { color: colors.textInverse },
  cardTitle: { ...typography.h3, color: colors.textPrimary },
  cardSub: { ...typography.caption, color: colors.textSecondary, lineHeight: 20 },
  metaText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: 4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  linkBtn: { fontSize: 13, fontWeight: '700', color: colors.heartRed },
  rifaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.xs },
  rifaCell: {
    width: 44,
    height: 40,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rifaCellTaken: { backgroundColor: '#F6D3D3', borderColor: '#E5A3A3' },
  rifaNum: { fontSize: 13, fontWeight: '800', color: colors.textPrimary },
  rifaNumTaken: { color: colors.heartRed, textDecorationLine: 'line-through' },
  miniBox: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 3,
    borderWidth: 1,
    borderColor: colors.border,
  },
  miniTitle: { ...typography.bodyBold, color: colors.textPrimary },
  licaoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  licaoDone: { borderColor: colors.heartRed, backgroundColor: '#FFFDF9' },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 14,
    color: colors.textPrimary,
  },
});
