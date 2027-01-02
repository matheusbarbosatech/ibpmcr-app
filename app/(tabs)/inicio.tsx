import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  StyleSheet,
  ScrollView,
  ImageBackground,
  LayoutChangeEvent,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { CHURCH_INFO, FACE_A_FACE_EVENT, buildWhatsAppUrl } from '../../lib/churchConfig';
import { OnboardingModal } from '../../components/OnboardingModal';
import { Campanha8DiasCard } from '../../components/Campanha8DiasCard';
import { TEMA_ANUAL_2027, getEstadoCampanha8Dias } from '../../lib/campanhaAtual';
import {
  AppIcon,
  AppIconName,
  ScreenContainer,
  Card,
  Badge,
  Button,
  SkeletonCard,
  EmptyState,
  ErrorState,
  useToast,
} from '../../components/ui';
import { UnderlineTabs } from '../../components/ui/UnderlineTabs';
import { colors, spacing, radius, typography, fonts } from '../../theme/tokens';

const HERO_IMG_CULTO = require('../../assets/hero/hero_culto.jpg');
const HERO_IMG_CANTINA = require('../../assets/hero/hero_cantina.jpg');
const HERO_IMG_FACE = require('../../assets/hero/hero_face_a_face.jpg');
const HERO_IMG_LOJINHA = require('../../assets/hero/hero_lojinha.jpg');

type FeedFilter = 'destaques' | 'avisos' | 'devocional' | 'enquete' | 'horarios';

interface Aviso {
  id: string;
  titulo: string;
  descricao: string;
  destaque?: boolean;
  criado_em?: string;
}

interface EnqueteItem {
  id: string;
  titulo: string;
  descricao: string;
  opcoes: string[];
}

interface HeroSlide {
  id: string;
  tag: string;
  titulo: string;
  subtitulo: string;
  cta: string;
  ctaIcon: AppIconName;
  route: string;
  image: any;
  isLive?: boolean;
}

const DEFAULT_ENQUETE: EnqueteItem = {
  id: 'default-18-anos-2027',
  titulo: 'Confraternização de 18 Anos da IBPMCR (2027)',
  descricao:
    'Em 2027 completamos 18 anos! O Pr. Anderson quer ouvir a igreja sobre a confraternização de 3 dias em sítio (nov/dez 2027).',
  opcoes: [
    'Sim! Quero ir os 3 dias com minha família',
    'Quero ir passar 1 dia (sábado ou domingo)',
    'Ainda vou confirmar minha escala de trabalho',
    'Prefiro celebração no templo',
  ],
};

const QUICK_SHORTCUTS: Array<{
  id: string;
  label: string;
  icon: AppIconName;
  color: string;
  route: string;
}> = [
  { id: 'modo-culto', label: 'Modo Culto', icon: 'flame', color: colors.heartRed, route: '/modo-culto' },
  { id: 'oracao', label: 'Oração', icon: 'heart', color: colors.heartRed, route: '/oracao-igreja' },
  { id: 'cantina', label: 'Cantina', icon: 'fast-food-outline', color: colors.heartRed, route: '/cantina' },
  { id: 'loja', label: 'Lojinha', icon: 'storefront-outline', color: colors.navy, route: '/loja' },
  { id: 'kids', label: 'Kids', icon: 'happy-outline', color: colors.success, route: '/checkin-kids' },
  { id: 'louvor', label: 'Louvor', icon: 'musical-notes-outline', color: colors.flameText, route: '/louvor' },
  { id: 'sou-novo', label: 'Sou Novo', icon: 'hand-left', color: colors.heartRed, route: '/sou-novo' },
  { id: 'escalas', label: 'Escalas', icon: 'clipboard-outline', color: colors.flameText, route: '/escalas' },
];

const FEED_CHIPS: Array<{ id: FeedFilter; label: string }> = [
  { id: 'destaques', label: 'Destaques' },
  { id: 'avisos', label: 'Avisos' },
  { id: 'devocional', label: 'Devocional' },
  { id: 'enquete', label: 'Enquete' },
  { id: 'horarios', label: 'Horários' },
];

export default function InicioScreen() {
  const router = useRouter();
  const { showToast } = useToast();

  const carouselRef = useRef<ScrollView>(null);
  const [carouselWidth, setCarouselWidth] = useState(358);
  const [activeSlide, setActiveSlide] = useState(0);
  const [feedFilter, setFeedFilter] = useState<FeedFilter>('destaques');

  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cfg, setCfg] = useState<{
    culto_ao_vivo?: boolean;
    titulo_culto_destaque?: string;
    versiculo_dia_texto?: string;
    versiculo_dia_ref?: string;
    devocional_reflexao?: string;
    cantina_aberta?: boolean;
    cantina_departamento?: string;
    alerta_urgente?: string;
  } | null>(null);

  const [enquete, setEnquete] = useState<EnqueteItem>(DEFAULT_ENQUETE);
  const [votoSelecionado, setVotoSelecionado] = useState<number | null>(null);
  const [contagemVotos, setContagemVotos] = useState<number[]>([18, 9, 5, 2]);

  const carregarDados = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [resAvisos, resCfg, resEnq] = await Promise.all([
      supabase
        .from('avisos')
        .select('*')
        .order('destaque', { ascending: false })
        .order('criado_em', { ascending: false }),
      supabase.from('configuracoes_igreja').select('*').eq('id', 1).maybeSingle(),
      supabase.from('enquetes').select('*').eq('ativa', true).order('criado_em', { ascending: false }).limit(1),
    ]);

    if (resAvisos.error) setError(resAvisos.error.message);
    else setAvisos(resAvisos.data || []);

    if (resCfg.data) setCfg(resCfg.data);

    if (!resEnq.error && resEnq.data && resEnq.data.length > 0) {
      const e = resEnq.data[0];
      const ops: string[] = Array.isArray(e.opcoes) ? e.opcoes : DEFAULT_ENQUETE.opcoes;
      setEnquete({
        id: String(e.id),
        titulo: e.titulo,
        descricao: e.descricao || '',
        opcoes: ops,
      });
      const resVotos = await supabase.from('enquete_votos').select('opcao_idx').eq('enquete_id', e.id);
      if (!resVotos.error && resVotos.data) {
        const counts = ops.map(() => 0);
        resVotos.data.forEach((v: any) => {
          if (typeof v.opcao_idx === 'number' && counts[v.opcao_idx] !== undefined) {
            counts[v.opcao_idx] += 1;
          }
        });
        setContagemVotos(counts);
      }
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  useEffect(() => {
    AsyncStorage.getItem(`ibpmcr_voto_${enquete.id}`)
      .then((val) => {
        if (val !== null) setVotoSelecionado(Number(val));
      })
      .catch(() => {});
  }, [enquete.id]);

  const versiculoTexto = cfg?.versiculo_dia_texto || CHURCH_INFO.pix.versiculoTexto;
  const versiculoRef = cfg?.versiculo_dia_ref || CHURCH_INFO.pix.versiculoRef;
  const cantinaAberta = cfg?.cantina_aberta !== false;
  const cantinaDepto = cfg?.cantina_departamento || 'Departamento Infantil';
  const totalVotos = contagemVotos.reduce((a, b) => a + b, 0) || 1;

  // BLOCO 1 — Slides fotográficos temáticos coerentes com cada assunto (estilo PIB Curitiba)
  const slides = useMemo<HeroSlide[]>(() => {
    const list: HeroSlide[] = [
      {
        id: 'culto',
        tag: cfg?.culto_ao_vivo ? 'AO VIVO AGORA • @IBPMCR' : 'CULTO EM DESTAQUE • DOM 18H',
        titulo: cfg?.titulo_culto_destaque || 'Domingo de Celebração',
        subtitulo: 'Adoração, Palavra e comunhão para toda a família.',
        cta: cfg?.culto_ao_vivo ? 'ASSISTIR AO VIVO' : 'ASSISTA AGORA',
        ctaIcon: 'play-circle',
        route: '/videos',
        image: HERO_IMG_CULTO,
        isLive: !!cfg?.culto_ao_vivo,
      },
    ];

    if (cantinaAberta) {
      list.push({
        id: 'cantina',
        tag: `CANTINA DE HOJE • RENDA: ${cantinaDepto.toUpperCase()}`,
        titulo: 'Combo Salgado + Refri por R$ 8',
        subtitulo: 'Reserve agora no app e retire com senha sem fila após o culto.',
        cta: 'VER CARDÁPIO',
        ctaIcon: 'restaurant-outline',
        route: '/cantina',
        image: HERO_IMG_CANTINA,
      });
    }

    list.push(
      {
        id: 'face-a-face',
        tag: 'ENCONTRO COM DEUS • SÍTIO PENIEL',
        titulo: FACE_A_FACE_EVENT.titulo,
        subtitulo: 'Inscrições para Encontristas, Trabalhadores e Apadrinhamento.',
        cta: 'ACESSAR ENCONTRO',
        ctaIcon: 'arrow-forward',
        route: '/face-a-face',
        image: HERO_IMG_FACE,
      },
      {
        id: 'loja',
        tag: 'LOJINHA, EBD & BAZAR SOLIDÁRIO',
        titulo: 'Camisas, Revistas EBD & Bazar',
        subtitulo: 'Reserve com PIX taxa zero e abençoe Missões Piauí e Salinha Kids.',
        cta: 'VER VITRINE',
        ctaIcon: 'bag-handle-outline',
        route: '/loja',
        image: HERO_IMG_LOJINHA,
      }
    );

    return list;
  }, [cfg, cantinaAberta, cantinaDepto]);

  function onCarouselLayout(e: LayoutChangeEvent) {
    const w = Math.floor(e.nativeEvent.layout.width);
    if (w > 120 && w !== carouselWidth) setCarouselWidth(w);
  }

  function onCarouselScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const x = e.nativeEvent.contentOffset.x;
    const idx = Math.round(x / Math.max(carouselWidth, 1));
    if (idx >= 0 && idx < slides.length && idx !== activeSlide) {
      setActiveSlide(idx);
    }
  }

  function goToSlide(idx: number) {
    setActiveSlide(idx);
    carouselRef.current?.scrollTo({ x: idx * carouselWidth, animated: true });
  }

  async function votarEnquete(idx: number) {
    if (votoSelecionado !== null) {
      showToast('Seu voto nesta enquete já foi registrado!', 'info');
      return;
    }
    setVotoSelecionado(idx);
    setContagemVotos((prev) => prev.map((c, i) => (i === idx ? c + 1 : c)));
    try {
      await AsyncStorage.setItem(`ibpmcr_voto_${enquete.id}`, String(idx));
    } catch {}

    if (enquete.id !== DEFAULT_ENQUETE.id) {
      const voterKey = `v-${Date.now()}-${Math.floor(Math.random() * 9999)}`;
      await supabase.from('enquete_votos').insert({
        enquete_id: enquete.id,
        opcao_idx: idx,
        voter_key: voterKey,
      });
    }
    showToast('Voto registrado! Obrigado por participar das decisões da igreja.', 'success');
  }

  function compartilharVersiculo() {
    const msg = `✨ *Palavra do Dia — IBPM Carvalho Ramos*\n\n${versiculoTexto}\n— ${versiculoRef}\n\n${CHURCH_INFO.saudacao}\n${CHURCH_INFO.youtubeUrl}`;
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  }

  function compartilharLema2027() {
    const msg =
      `🔥 *${TEMA_ANUAL_2027.titulo} — IBPM Carvalho Ramos*\n\n` +
      `${TEMA_ANUAL_2027.versiculo}\n— *${TEMA_ANUAL_2027.referencia}*\n\n` +
      `${TEMA_ANUAL_2027.paragrafo1}\n\n` +
      `${TEMA_ANUAL_2027.paragrafo2}\n\n` +
      `https://ibpm-carvalho-ramos.vercel.app`;
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  }

  const campanhaAtiva = useMemo(() => getEstadoCampanha8Dias().visivel, []);
  const avisosFiltrados = useMemo(
    () =>
      avisos.filter((av) => {
        if (!campanhaAtiva && /8 dias de novos come/i.test(`${av.titulo} ${av.descricao}`)) {
          return false;
        }
        return true;
      }),
    [avisos, campanhaAtiva]
  );
  const avisosParaMostrar = feedFilter === 'destaques' ? avisosFiltrados.slice(0, 3) : avisosFiltrados;

  return (
    <ScreenContainer>
      <OnboardingModal />

      {/* ALERTA URGENTE OPCIONAL (só aparece se publicado no /admin) */}
      {cfg?.alerta_urgente &&
      (campanhaAtiva || !/8 dias de novos come/i.test(cfg.alerta_urgente)) ? (
        <View style={styles.alertBanner}>
          <AppIcon name="megaphone-outline" size={18} color={colors.textInverse} />
          <Text style={styles.alertText}>{cfg.alerta_urgente}</Text>
        </View>
      ) : null}

      {/* =====================================================================
          BLOCO 1 — CARROSSEL HERO FOTOGRÁFICO REAL (PADRÃO PIB CURITIBA)
         ===================================================================== */}
      <View style={styles.carouselShell} onLayout={onCarouselLayout}>
        <ScrollView
          ref={carouselRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onCarouselScroll}
          onScrollEndDrag={onCarouselScroll}
          scrollEventThrottle={16}
        >
          {slides.map((slide) => (
            <TouchableOpacity
              key={slide.id}
              activeOpacity={0.92}
              onPress={() => router.push(slide.route as any)}
              style={[styles.heroSlide, { width: carouselWidth }]}
              accessibilityRole="button"
            >
              <ImageBackground
                source={slide.image}
                style={styles.heroBg}
                imageStyle={styles.heroBgImg}
                resizeMode="cover"
              >
                {/* Degradê suave em camadas (zero linha dura no meio da foto!) */}
                <View style={styles.heroScrimLayer1} />
                <View style={styles.heroScrimLayer2} />
                <View style={styles.heroScrimLayer3} />
                <View style={styles.heroScrimLayer4} />

                <View style={styles.heroContent}>
                  <View style={styles.heroTagRow}>
                    <View style={[styles.heroTagDot, slide.isLive && styles.heroTagDotLive]} />
                    <Text style={styles.heroTagText} numberOfLines={1}>
                      {slide.tag}
                    </Text>
                  </View>

                  <Text style={styles.heroTitle} numberOfLines={2}>
                    {slide.titulo}
                  </Text>
                  <Text style={styles.heroSub} numberOfLines={2}>
                    {slide.subtitulo}
                  </Text>

                  <View style={styles.heroCtaRow}>
                    <AppIcon name={slide.ctaIcon} size={15} color="#FCA5A5" />
                    <Text style={styles.heroCtaText}>{slide.cta}</Text>
                  </View>
                </View>
              </ImageBackground>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* INDICADORES EM BARRINHA (ESTILO PIB CURITIBA) */}
        <View style={styles.barsRow}>
          {slides.map((s, idx) => {
            const active = idx === activeSlide;
            return (
              <TouchableOpacity
                key={s.id}
                onPress={() => goToSlide(idx)}
                hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
                style={[styles.barDot, active && styles.barDotActive]}
                accessibilityLabel={`Ir para destaque ${idx + 1}: ${s.titulo}`}
              />
            );
          })}
        </View>
      </View>

      {/* CAMPANHA PROGRAMADA (03 A 10/01/2027 — ENCERRA AUTOMATICAMENTE DIA 10 ÀS 23H59) */}
      <Campanha8DiasCard />

      {/* =====================================================================
          BLOCO 2 — FAIXA HORIZONTAL ÚNICA DE ATALHOS (SEM DUPLICAÇÃO!)
         ===================================================================== */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.shortcutsStrip}
      >
        {QUICK_SHORTCUTS.map((item) => (
          <TouchableOpacity
            key={item.id}
            activeOpacity={0.8}
            onPress={() => router.push(item.route as any)}
            style={styles.shortcutItem}
            accessibilityRole="button"
          >
            <View style={styles.shortcutCircle}>
              <AppIcon name={item.icon} size={20} color={item.color} />
            </View>
            <Text style={styles.shortcutLabel} numberOfLines={1}>
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* =====================================================================
          BLOCO 3 — ABAS PADRONIZADAS DO FEED (OPÇÃO A — UNDERLINE TABS)
         ===================================================================== */}
      <UnderlineTabs<FeedFilter>
        embedded
        items={[
          { key: 'destaques', label: 'Destaques', icon: 'sparkles-outline' },
          { key: 'avisos', label: 'Avisos', icon: 'megaphone-outline' },
          { key: 'devocional', label: 'Devocional', icon: 'book-outline' },
          { key: 'enquete', label: 'Enquete', icon: 'stats-chart-outline' },
          { key: 'horarios', label: 'Horários', icon: 'time-outline' },
        ]}
        activeKey={feedFilter}
        onChange={setFeedFilter}
      />

      {/* =====================================================================
          BLOCO 4 — FEED LIMPO & RESPIRÁVEL CONFORME O FILTRO
         ===================================================================== */}
      {feedFilter === 'destaques' || feedFilter === 'devocional' ? (
        <View style={{ gap: spacing.md }}>
          <View style={styles.lemaCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.lemaKicker}>{TEMA_ANUAL_2027.kicker}</Text>
              <TouchableOpacity
                onPress={compartilharLema2027}
                style={styles.shareLink}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <AppIcon name="share-social-outline" size={14} color="#F3D299" />
                <Text style={styles.lemaShareText}>Enviar</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.lemaTitle}>{TEMA_ANUAL_2027.titulo}</Text>
            <Text style={styles.lemaQuote}>
              {TEMA_ANUAL_2027.versiculo}{' '}
              <Text style={styles.lemaRef}>— {TEMA_ANUAL_2027.referencia}</Text>
            </Text>
            {!campanhaAtiva || feedFilter === 'devocional' ? (
              <View style={{ gap: 8, marginTop: 4 }}>
                <Text style={styles.lemaBody}>{TEMA_ANUAL_2027.paragrafo1}</Text>
                <Text style={styles.lemaBodyStrong}>{TEMA_ANUAL_2027.paragrafo2}</Text>
              </View>
            ) : null}
          </View>

          <Card style={styles.verseCard}>
            <View style={styles.rowBetween}>
              <Badge label="Palavra do Dia" tone="gold" />
              <TouchableOpacity onPress={compartilharVersiculo} style={styles.shareLink}>
                <AppIcon name="share-social-outline" size={15} color={colors.navy} />
                <Text style={styles.shareLinkText}>Compartilhar</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.verseQuote}>{versiculoTexto}</Text>
            <Text style={styles.verseRef}>— {versiculoRef}</Text>
            {feedFilter === 'devocional' && cfg?.devocional_reflexao ? (
              <Text style={styles.avisoDesc}>{cfg.devocional_reflexao}</Text>
            ) : null}
            <TouchableOpacity
              onPress={() => router.push('/devocional')}
              style={styles.inlineLinkRow}
              accessibilityRole="button"
            >
              <Text style={styles.inlineLinkText}>Ler devocional de 3 min &amp; Trilha 7 Dias</Text>
              <AppIcon name="arrow-forward" size={14} color={colors.heartRed} />
            </TouchableOpacity>
          </Card>
        </View>
      ) : null}

      {feedFilter === 'destaques' || feedFilter === 'avisos' ? (
        <View style={{ gap: spacing.md }}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Avisos da Semana</Text>
            {feedFilter === 'destaques' && avisos.length > 3 ? (
              <TouchableOpacity onPress={() => setFeedFilter('avisos')}>
                <Text style={styles.sectionLink}>Ver todos ({avisos.length})</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={carregarDados}>
                <Text style={styles.sectionLink}>Atualizar</Text>
              </TouchableOpacity>
            )}
          </View>

          {loading ? (
            <>
              <SkeletonCard lines={2} />
              <SkeletonCard lines={2} />
            </>
          ) : error ? (
            <ErrorState message={error} onRetry={carregarDados} />
          ) : avisosParaMostrar.length === 0 ? (
            <EmptyState
              icon="megaphone-outline"
              title="Nenhum aviso publicado"
              description="Os novos avisos da IBPM Carvalho Ramos aparecerão aqui assim que forem publicados."
            />
          ) : (
            <View style={{ gap: spacing.sm }}>
              {avisosParaMostrar.map((a) => (
                <Card key={a.id} style={a.destaque ? styles.destaqueCard : undefined}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.avisoTitle}>{a.titulo}</Text>
                    {a.destaque ? <Badge label="Destaque" tone="red" /> : null}
                  </View>
                  <Text style={styles.avisoDesc}>{a.descricao}</Text>
                </Card>
              ))}
            </View>
          )}
        </View>
      ) : null}

      {feedFilter === 'enquete' ? (
        <Card>
          <View style={styles.rowBetween}>
            <Badge label="Enquete Oficial" tone="red" />
            <Text style={styles.voteMeta}>{totalVotos} votos</Text>
          </View>
          <Text style={styles.avisoTitle}>{enquete.titulo}</Text>
          {enquete.descricao ? <Text style={styles.avisoDesc}>{enquete.descricao}</Text> : null}

          <View style={{ gap: spacing.xs, marginTop: 4 }}>
            {enquete.opcoes.map((opt, idx) => {
              const pct = Math.round(((contagemVotos[idx] || 0) / totalVotos) * 100);
              const chosen = votoSelecionado === idx;
              return (
                <TouchableOpacity
                  key={opt}
                  onPress={() => votarEnquete(idx)}
                  style={[styles.pollOption, chosen && styles.pollOptionChosen]}
                >
                  <View style={styles.rowBetween}>
                    <Text style={[styles.pollOptText, chosen && { color: colors.heartRed, fontWeight: '700' }]}>
                      {chosen ? '✓ ' : ''}
                      {opt}
                    </Text>
                    {votoSelecionado !== null ? <Text style={styles.pollPct}>{pct}%</Text> : null}
                  </View>
                  {votoSelecionado !== null ? (
                    <View style={styles.pollBarBg}>
                      <View style={[styles.pollBarFill, { width: `${pct}%` }]} />
                    </View>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>
      ) : null}

      {feedFilter === 'horarios' ? (
        <View style={{ gap: spacing.md }}>
          <Card>
            <Badge label="Programação Semanal • IBPMCR" tone="gold" />
            <Text style={styles.avisoTitle}>Horários de Cultos &amp; RCAs</Text>
            {CHURCH_INFO.horariosFixos.map((h) => (
              <View key={`${h.dia}-${h.horario}`} style={styles.gradeRow}>
                <Text style={styles.gradeDay}>
                  {h.dia} • {h.horario}
                </Text>
                <Text style={styles.gradeTitle}>{h.titulo}</Text>
              </View>
            ))}
          </Card>

          <Card>
            <Badge label="Venha nos visitar" tone="blue" />
            <Text style={styles.avisoTitle}>{CHURCH_INFO.nomeCompleto}</Text>
            <Text style={styles.avisoDesc}>
              {CHURCH_INFO.endereco}
              {'\n'}
              {CHURCH_INFO.cidadeUf}
            </Text>
            <View style={styles.rowActions}>
              <Button
                label="Abrir no Maps"
                icon="location"
                variant="navy"
                onPress={() => Linking.openURL(CHURCH_INFO.googleMapsUrl)}
                style={{ flex: 1 }}
              />
              <Button
                label="WhatsApp"
                icon="logo-whatsapp"
                variant="whatsapp"
                onPress={() =>
                  Linking.openURL(
                    buildWhatsAppUrl(
                      CHURCH_INFO.whatsappSecretaria,
                      'Olá! Vim pelo aplicativo da IBPM Carvalho Ramos e gostaria de mais informações.'
                    )
                  )
                }
              />
            </View>
          </Card>

          <Card style={styles.historyCard}>
            <Badge label={`Nossa História • Desde ${CHURCH_INFO.historia.fundacao}`} tone="gold" />
            <Text style={styles.avisoTitle}>Rumo aos 18 Anos em 2027</Text>
            {CHURCH_INFO.historia.marcos.map((m) => (
              <Text key={m} style={styles.avisoDesc}>
                • {m}
              </Text>
            ))}
          </Card>
        </View>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.heartRed,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  alertText: { flex: 1, color: colors.textInverse, fontSize: 13, fontWeight: '700' },

  // BLOCO 1 — Carrossel Hero Fotográfico Real
  carouselShell: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.navyDark,
  },
  heroSlide: {
    height: 244,
  },
  heroBg: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  heroBgImg: {
    borderRadius: radius.xl,
  },
  heroScrimLayer1: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18, 14, 12, 0.14)',
  },
  heroScrimLayer2: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 170,
    backgroundColor: 'rgba(18, 14, 12, 0.24)',
  },
  heroScrimLayer3: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 132,
    backgroundColor: 'rgba(18, 14, 12, 0.36)',
  },
  heroScrimLayer4: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 92,
    backgroundColor: 'rgba(18, 14, 12, 0.45)',
  },
  heroContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 24,
    paddingTop: spacing.md,
    gap: 4,
  },
  heroTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroTagDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.flameGold,
  },
  heroTagDotLive: {
    backgroundColor: '#EF4444',
  },
  heroTagText: {
    color: '#F5E7C6',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  heroTitle: {
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 28,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  heroSub: {
    fontSize: 13,
    lineHeight: 18,
    color: 'rgba(255, 250, 244, 0.88)',
  },
  heroCtaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  heroCtaText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  barsRow: {
    position: 'absolute',
    left: spacing.lg,
    bottom: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  barDot: {
    width: 18,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.36)',
  },
  barDotActive: {
    width: 30,
    backgroundColor: '#FFFFFF',
  },

  // BLOCO 2 — Atalhos horizontais limpos
  shortcutsStrip: {
    gap: spacing.md,
    paddingVertical: 2,
    paddingHorizontal: 2,
  },
  shortcutItem: {
    alignItems: 'center',
    width: 64,
    gap: 6,
  },
  shortcutCircle: {
    width: 50,
    height: 50,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },

  // BLOCO 3 — Chips de filtro (PIB Curitiba)
  filterStrip: {
    gap: spacing.xs,
    paddingVertical: 2,
  },
  filterChip: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  filterChipActive: {
    backgroundColor: colors.heartRed,
    borderColor: colors.heartRed,
  },
  filterChipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  filterChipTextActive: {
    color: colors.textInverse,
  },

  // BLOCO 4 — Feed limpo
  lemaCard: {
    backgroundColor: '#171311',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(231, 184, 106, 0.35)',
    padding: spacing.md,
    gap: 6,
  },
  lemaKicker: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.1,
    color: '#E7B86A',
    textTransform: 'uppercase',
  },
  lemaShareText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F3D299',
  },
  lemaTitle: {
    fontFamily: fonts.serif,
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '700',
    color: '#FAF8F5',
  },
  lemaQuote: {
    fontFamily: fonts.serif,
    fontSize: 15,
    lineHeight: 21,
    fontStyle: 'italic',
    color: '#F7DFAD',
  },
  lemaRef: {
    fontStyle: 'normal',
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(250, 248, 245, 0.72)',
  },
  lemaBody: {
    fontSize: 13,
    lineHeight: 19.5,
    color: 'rgba(250, 248, 245, 0.84)',
  },
  lemaBodyStrong: {
    fontSize: 13,
    lineHeight: 19.5,
    fontWeight: '600',
    color: '#FAF8F5',
  },
  verseCard: {
    backgroundColor: colors.flameSoft,
    borderColor: colors.flameGold,
  },
  verseQuote: {
    fontFamily: fonts.serif,
    fontSize: 17,
    lineHeight: 25,
    color: colors.textPrimary,
    fontStyle: 'italic',
  },
  verseRef: { ...typography.bodyBold, color: colors.flameText },
  inlineLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 2,
  },
  inlineLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.heartRed,
  },
  shareLink: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  shareLinkText: { fontSize: 12, fontWeight: '700', color: colors.navy },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: { ...typography.h2, color: colors.textPrimary },
  sectionLink: { fontSize: 13, fontWeight: '700', color: colors.heartRed },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  rowActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  destaqueCard: { borderLeftWidth: 4, borderLeftColor: colors.heartRed },
  avisoTitle: { ...typography.h3, color: colors.textPrimary, flex: 1 },
  avisoDesc: { ...typography.body, color: colors.textSecondary },

  // Enquete
  voteMeta: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  pollOption: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 6,
  },
  pollOptionChosen: {
    borderColor: colors.heartRed,
    backgroundColor: colors.heartRedSoft,
  },
  pollOptText: { fontSize: 13, color: colors.textPrimary, flex: 1 },
  pollPct: { fontSize: 12, fontWeight: '800', color: colors.navy },
  pollBarBg: {
    height: 6,
    borderRadius: 4,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  pollBarFill: {
    height: '100%',
    backgroundColor: colors.heartRed,
    borderRadius: 4,
  },

  // Horários & História
  gradeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  gradeDay: { fontSize: 12, fontWeight: '800', color: colors.navy },
  gradeTitle: { fontSize: 12, color: colors.textSecondary, flex: 1, textAlign: 'right' },
  historyCard: {
    backgroundColor: colors.surfaceAlt,
  },
});
