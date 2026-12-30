import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { supabase } from './supabase';

const PREFS_STORAGE_KEY = 'ibpmcr_push_prefs_v3_8';
const TOKEN_STORAGE_KEY = 'ibpmcr_expo_push_token_v3_8';
const EAS_PROJECT_ID =
  (Constants.expoConfig?.extra as any)?.eas?.projectId ||
  (Constants as any)?.easConfig?.projectId ||
  '955835bd-7624-48ce-b02e-6861b83006eb';

// Endpoint CORS-free hospedado no projeto público oficial na Vercel para disparos feitos pelo Painel Web (/admin no PC)
const WEB_PUSH_PROXY_URL = 'https://ibpm-carvalho-ramos.vercel.app/api/send-push';
const EXPO_PUSH_ENDPOINT = 'https://exp.host/--/api/v2/push/send';

export interface PushPreferences {
  enabled: boolean;
  pref_culto: boolean;
  pref_avisos: boolean;
  pref_escalas: boolean;
  pref_aniversario: boolean;
}

export const DEFAULT_PUSH_PREFS: PushPreferences = {
  enabled: true,
  pref_culto: true,
  pref_avisos: true,
  pref_escalas: true,
  pref_aniversario: true,
};

export interface PushRegistrationResult {
  ok: boolean;
  permissionGranted: boolean;
  expoPushToken: string | null;
  localRemindersScheduled: boolean;
  message: string;
}

let handlerInitialized = false;

export function configurePushNotificationHandler() {
  if (Platform.OS === 'web' || handlerInitialized) return;
  handlerInitialized = true;
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
  } catch {
    // ignore on unsupported runtimes
  }
}

export async function carregarPreferenciasPush(): Promise<PushPreferences> {
  try {
    const raw = await AsyncStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PUSH_PREFS;
    return { ...DEFAULT_PUSH_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PUSH_PREFS;
  }
}

export async function salvarPreferenciasPush(prefs: PushPreferences): Promise<void> {
  try {
    await AsyncStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
  try {
    const token = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      await supabase
        .from('push_tokens')
        .update({
          ativo: prefs.enabled,
          pref_culto: prefs.pref_culto,
          pref_avisos: prefs.pref_avisos,
          pref_escalas: prefs.pref_escalas,
          pref_aniversario: prefs.pref_aniversario,
          updated_at: new Date().toISOString(),
        })
        .eq('token', token);
    }
  } catch {
    // ignore if table not created yet
  }
  if (Platform.OS !== 'web') {
    await agendarLembretesLocaisCulto(prefs.enabled && prefs.pref_culto);
  }
}

export async function obterTokenSalvoLocal(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * Agenda lembretes locais recorrentes direto no aparelho (funciona 100% offline e sem precisar de FCM!):
 * - Domingo às 17:40 (20 min antes do Domingo de Celebração às 18h)
 * - Quarta-feira às 19:10 (20 min antes da Quarta Profética às 19h30)
 */
export async function agendarLembretesLocaisCulto(ativo: boolean): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!ativo) return true;

    // 1 = Domingo, 4 = Quarta-feira (padrão Expo WeeklyTriggerInput)
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Domingo de Celebração às 18h',
        body: 'Faltam 20 minutos! Abra o Modo Culto no app da IBPMCR ou assista ao vivo pelo YouTube.',
        data: { route: '/modo-culto' },
        sound: 'default',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: 1,
        hour: 17,
        minute: 40,
      },
    });

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Quarta Profética às 19h30',
        body: 'Noite de clamor, Palavra e milagres na IBPM Carvalho Ramos. Toque para acompanhar!',
        data: { route: '/videos' },
        sound: 'default',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: 4,
        hour: 19,
        minute: 10,
      },
    });
    return true;
  } catch {
    return false;
  }
}

export async function dispararNotificacaoTesteLocal(): Promise<{ ok: boolean; message: string }> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm =
          Notification.permission === 'granted'
            ? 'granted'
            : await Notification.requestPermission();
        if (perm === 'granted') {
          new Notification('IBPM Carvalho Ramos', {
            body: 'Notificações testadas com sucesso no navegador!',
          });
          return { ok: true, message: 'Notificação de teste exibida no navegador!' };
        }
      } catch {
        // fallback below
      }
    }
    return {
      ok: false,
      message: 'No navegador, instale o APK Android no celular para receber notificações Push nativas!',
    };
  }

  try {
    configurePushNotificationHandler();
    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;
    if (existing !== 'granted') {
      const req = await Notifications.requestPermissionsAsync();
      finalStatus = req.status;
    }
    if (finalStatus !== 'granted') {
      return {
        ok: false,
        message: 'Permissão de notificações negada. Ative nas Configurações do celular.',
      };
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('ibpmcr_geral', {
        name: 'IBPM Carvalho Ramos',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 200, 250],
        lightColor: '#A91D1D',
      });
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'IBPM Carvalho Ramos • Alerta Ativo',
        body: 'Tudo pronto! Você receberá avisos de cultos ao vivo, escalas e novidades da igreja.',
        data: { route: '/inicio' },
        sound: 'default',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 2,
        repeats: false,
      },
    });
    return { ok: true, message: 'Notificação de teste enviada! Ela aparecerá em 2 segundos.' };
  } catch (e: any) {
    return { ok: false, message: `Não foi possível testar: ${e?.message || 'erro'}` };
  }
}

export async function registrarDispositivoPush(params?: {
  userId?: string | null;
  email?: string | null;
  nome?: string | null;
  ministerio?: string | null;
  silent?: boolean;
}): Promise<PushRegistrationResult> {
  if (Platform.OS === 'web') {
    return {
      ok: false,
      permissionGranted: false,
      expoPushToken: null,
      localRemindersScheduled: false,
      message: 'Notificações Push nativas funcionam no app instalado no celular (Android/iOS).',
    };
  }

  configurePushNotificationHandler();

  if (Platform.OS === 'android') {
    try {
      await Notifications.setNotificationChannelAsync('ibpmcr_geral', {
        name: 'IBPM Carvalho Ramos',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 200, 250],
        lightColor: '#A91D1D',
      });
    } catch {
      // ignore
    }
  }

  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted' && !params?.silent) {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return {
        ok: false,
        permissionGranted: false,
        expoPushToken: null,
        localRemindersScheduled: false,
        message: 'Toque em Permitir para receber alertas dos cultos e avisos da igreja.',
      };
    }

    const prefs = await carregarPreferenciasPush();
    const localRemindersScheduled = await agendarLembretesLocaisCulto(
      prefs.enabled && prefs.pref_culto
    );

    if (!Device.isDevice) {
      return {
        ok: true,
        permissionGranted: true,
        expoPushToken: null,
        localRemindersScheduled,
        message: 'Lembretes locais ativados (Push remoto requer aparelho físico).',
      };
    }

    let expoPushToken: string | null = null;
    try {
      const tokenRes = await Notifications.getExpoPushTokenAsync({
        projectId: EAS_PROJECT_ID,
      });
      expoPushToken = tokenRes.data;
    } catch {
      // Caso o Firebase FCM v1 ainda não tenha sido vinculado no EAS, mantemos os lembretes locais ativos sem erro!
      return {
        ok: true,
        permissionGranted: true,
        expoPushToken: null,
        localRemindersScheduled,
        message:
          'Permissão e lembretes semanais (Domingo 17h40 e Quarta 19h10) ativados! Para Push remoto em massa no Android, vincule a chave FCM na conta Expo.',
      };
    }

    if (expoPushToken) {
      await AsyncStorage.setItem(TOKEN_STORAGE_KEY, expoPushToken);
      try {
        await supabase.from('push_tokens').upsert(
          {
            token: expoPushToken,
            user_id: params?.userId || null,
            email: params?.email || null,
            nome: params?.nome || null,
            ministerio: params?.ministerio || null,
            plataforma: Platform.OS,
            ativo: prefs.enabled,
            pref_culto: prefs.pref_culto,
            pref_avisos: prefs.pref_avisos,
            pref_escalas: prefs.pref_escalas,
            pref_aniversario: prefs.pref_aniversario,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'token' }
        );
      } catch {
        // tabela push_tokens ainda não criada no Supabase
      }
    }

    return {
      ok: true,
      permissionGranted: true,
      expoPushToken,
      localRemindersScheduled,
      message: 'Celular conectado ao Expo Push + lembretes semanais ativados!',
    };
  } catch (e: any) {
    return {
      ok: false,
      permissionGranted: false,
      expoPushToken: null,
      localRemindersScheduled: false,
      message: `Não foi possível ativar notificações: ${e?.message || 'erro'}`,
    };
  }
}

export type PushSegment = 'todos' | 'culto' | 'avisos' | 'escalas' | 'aniversario';

export async function enviarPushEmMassa(params: {
  titulo: string;
  mensagem: string;
  segmento: PushSegment;
  rota?: string;
  autorNome?: string;
}): Promise<{ ok: boolean; destinatarios: number; enviados: number; message: string }> {
  const titulo = params.titulo.trim();
  const mensagem = params.mensagem.trim();
  const rota = params.rota || '/inicio';

  if (!titulo || !mensagem) {
    return { ok: false, destinatarios: 0, enviados: 0, message: 'Preencha título e mensagem.' };
  }

  // 1) Busca tokens ativos elegíveis no Supabase
  let query = supabase.from('push_tokens').select('token, nome').eq('ativo', true);
  if (params.segmento === 'culto') query = query.eq('pref_culto', true);
  if (params.segmento === 'avisos') query = query.eq('pref_avisos', true);
  if (params.segmento === 'escalas') query = query.eq('pref_escalas', true);
  if (params.segmento === 'aniversario') query = query.eq('pref_aniversario', true);

  const { data: rows, error } = await query;
  if (error) {
    return {
      ok: false,
      destinatarios: 0,
      enviados: 0,
      message: `Execute o SQL supabase_v3_8_push_tesouraria.sql no Supabase (${error.message}).`,
    };
  }

  const tokens = Array.from(
    new Set(
      (rows || [])
        .map((r: any) => String(r.token || '').trim())
        .filter((t) => t.startsWith('ExponentPushToken[') || t.startsWith('ExpoPushToken['))
    )
  );

  let enviados = 0;
  let dispatchNote = '';

  if (tokens.length > 0) {
    const messages = tokens.map((to) => ({
      to,
      sound: 'default',
      title: titulo,
      body: mensagem,
      channelId: 'ibpmcr_geral',
      priority: 'high',
      data: { route: rota },
    }));

    try {
      if (Platform.OS === 'web') {
        const { data: sessionData } = await supabase.auth.getSession();
        const accessToken = sessionData.session?.access_token || '';
        const res = await fetch(WEB_PUSH_PROXY_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
          body: JSON.stringify({ messages }),
        });
        if (!res.ok) {
          const txt = await res.text().catch(() => '');
          throw new Error(`HTTP ${res.status} ${txt.slice(0, 120)}`);
        }
        const json = await res.json();
        enviados = Number(json?.sent ?? tokens.length);
      } else {
        // Native Android/iOS chama direto a API oficial da Expo em lotes de 100
        for (let i = 0; i < messages.length; i += 100) {
          const chunk = messages.slice(i, i + 100);
          const res = await fetch(EXPO_PUSH_ENDPOINT, {
            method: 'POST',
            headers: {
              Accept: 'application/json',
              'Accept-encoding': 'gzip, deflate',
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(chunk),
          });
          if (res.ok) {
            enviados += chunk.length;
          }
        }
      }
    } catch (e: any) {
      dispatchNote = ` (Erro no disparo: ${e?.message || 'rede'})`;
    }
  }

  // 2) Grava histórico auditável no Supabase
  try {
    await supabase.from('push_historico').insert({
      titulo,
      mensagem,
      segmento: params.segmento,
      destino_rota: rota,
      total_destinatarios: tokens.length,
      total_enviados: enviados,
      autor_nome: params.autorNome || 'Pastorado IBPMCR',
    });
  } catch {
    // ignore if table not created yet
  }

  if (tokens.length === 0) {
    return {
      ok: true,
      destinatarios: 0,
      enviados: 0,
      message:
        'Alerta salvo no histórico! Ainda não há celulares com token Expo Push registrado — assim que os membros ativarem na aba Membro, receberão na hora.',
    };
  }

  return {
    ok: enviados > 0,
    destinatarios: tokens.length,
    enviados,
    message:
      enviados > 0
        ? `Push enviado com sucesso para ${enviados} de ${tokens.length} celular(es)!`
        : `Não foi possível entregar aos ${tokens.length} aparelho(s)${dispatchNote}.`,
  };
}
