-- ============================================================================
-- IBPM CARVALHO RAMOS — MIGRAÇÃO NÃO-DESTRUTIVA V3.8
-- 1) Notificações Push Reais (Expo Push Tokens + Histórico de Disparos)
-- 2) Fechamentos Oficiais de Caixa (Cantina & Lojinha/Bazar para Tesouraria)
-- Seguro para rodar múltiplas vezes (IF NOT EXISTS / DROP POLICY IF EXISTS)
-- ============================================================================

-- 1. TOKENS DE NOTIFICAÇÃO PUSH DOS CELULARES
CREATE TABLE IF NOT EXISTS public.push_tokens (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  token text NOT NULL UNIQUE,
  user_id uuid,
  email text,
  nome text,
  ministerio text,
  plataforma text DEFAULT 'android',
  pref_culto boolean DEFAULT true,
  pref_avisos boolean DEFAULT true,
  pref_escalas boolean DEFAULT true,
  pref_aniversario boolean DEFAULT true,
  ativo boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.push_tokens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "push_tokens_select_all" ON public.push_tokens;
CREATE POLICY "push_tokens_select_all"
  ON public.push_tokens FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "push_tokens_insert_all" ON public.push_tokens;
CREATE POLICY "push_tokens_insert_all"
  ON public.push_tokens FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "push_tokens_update_all" ON public.push_tokens;
CREATE POLICY "push_tokens_update_all"
  ON public.push_tokens FOR UPDATE
  USING (true);

-- 2. HISTÓRICO DE NOTIFICAÇÕES ENVIADAS PELA LIDERANÇA
CREATE TABLE IF NOT EXISTS public.push_historico (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  titulo text NOT NULL,
  mensagem text NOT NULL,
  segmento text DEFAULT 'todos',
  destino_rota text DEFAULT '/inicio',
  total_destinatarios integer DEFAULT 0,
  total_enviados integer DEFAULT 0,
  autor_nome text DEFAULT 'Pastorado IBPMCR',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.push_historico ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "push_historico_select_all" ON public.push_historico;
CREATE POLICY "push_historico_select_all"
  ON public.push_historico FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "push_historico_insert_auth" ON public.push_historico;
CREATE POLICY "push_historico_insert_auth"
  ON public.push_historico FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- 3. FECHAMENTOS OFICIAIS DE CAIXA (CANTINA + LOJINHA/BAZAR)
CREATE TABLE IF NOT EXISTS public.fechamentos_caixa (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  origem text NOT NULL DEFAULT 'cantina', -- 'cantina' | 'loja' | 'consolidado'
  data_referencia text NOT NULL,
  destino_renda text DEFAULT 'Obra da Igreja',
  qtd_pedidos integer DEFAULT 0,
  qtd_entregues integer DEFAULT 0,
  total_valor numeric(10,2) DEFAULT 0,
  resumo_itens jsonb DEFAULT '[]'::jsonb,
  responsavel text DEFAULT 'Equipe IBPMCR',
  observacoes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.fechamentos_caixa ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "fechamentos_caixa_select_all" ON public.fechamentos_caixa;
CREATE POLICY "fechamentos_caixa_select_all"
  ON public.fechamentos_caixa FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "fechamentos_caixa_insert_auth" ON public.fechamentos_caixa;
CREATE POLICY "fechamentos_caixa_insert_auth"
  ON public.fechamentos_caixa FOR INSERT
  TO authenticated
  WITH CHECK (true);

SELECT 'MIGRACAO_V3_8_PUSH_E_TESOURARIA_OK' AS status;
