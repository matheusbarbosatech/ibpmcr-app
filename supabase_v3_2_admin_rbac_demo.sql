-- ============================================================================
-- IBPM CARVALHO RAMOS — MIGRAÇÃO COMPLETA V3.2 (100% NÃO-DESTRUTIVA)
-- Seguro para colar e rodar NO SQL EDITOR do Supabase de uma só vez!
-- Contém:
--   1. Tabelas Lojinha, Material EBD & Bazar Solidário (v3.1)
--   2. Pipeline de Acolhimento 48h & Cuidado Pastoral (v3.2)
--   3. RLS Granular por Ministério (LGPD + Sigilo Pastoral blindado!)
--   4. 9 Contas Demo prontas (SuperAdmin, Pastores, Secretaria, Líderes e Membro)
--      Senha padrão de todas as contas demo: Ibpm@2026
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. LOJINHA, EBD & BAZAR SOLIDÁRIO (caso v3.1 ainda não tenha sido rodado)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.loja_itens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  descricao text,
  categoria text NOT NULL DEFAULT 'camisa',
  preco numeric(10, 2) NOT NULL DEFAULT 0,
  destino_renda text NOT NULL DEFAULT 'Obra & Missões IBPMCR',
  tamanhos text,
  peca_unica boolean NOT NULL DEFAULT false,
  foto_url text,
  esgotado boolean NOT NULL DEFAULT false,
  ativo boolean NOT NULL DEFAULT true,
  ordem integer NOT NULL DEFAULT 10,
  criado_em timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.loja_pedidos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo_pedido text NOT NULL,
  nome_cliente text NOT NULL,
  whatsapp text,
  itens_resumo text NOT NULL,
  total numeric(10, 2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'reservado',
  criado_em timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.loja_itens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loja_pedidos ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 2. COLUNAS DO PIPELINE DE ACOLHIMENTO (48H) E CUIDADO PASTORAL
-- ----------------------------------------------------------------------------
ALTER TABLE public.visitantes ADD COLUMN IF NOT EXISTS status_acolhimento text DEFAULT 'novo';
ALTER TABLE public.pedidos_oracao ADD COLUMN IF NOT EXISTS status_pastoral text DEFAULT 'novo';
ALTER TABLE public.perfis ADD COLUMN IF NOT EXISTS data_nascimento text;
ALTER TABLE public.perfis ADD COLUMN IF NOT EXISTS data_casamento text;

-- ----------------------------------------------------------------------------
-- 3. FUNÇÕES AUXILIARES DE PERMISSÃO GRANULAR POR MINISTÉRIO (RBAC + LGPD)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_leader_or_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.perfis
    WHERE id = auth.uid() AND role IN ('admin', 'lider')
  );
$$;

CREATE OR REPLACE FUNCTION public.has_ministry(p_keywords text[])
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.perfis
    WHERE id = auth.uid()
      AND (
        role = 'admin'
        OR (
          role = 'lider'
          AND EXISTS (
            SELECT 1 FROM unnest(p_keywords) kw
            WHERE lower(coalesce(ministerio, '')) LIKE '%' || lower(kw) || '%'
          )
        )
      )
  );
$$;

-- ----------------------------------------------------------------------------
-- 4. POLÍTICAS RLS ADITIVAS POR MINISTÉRIO (ZERO EXCLUSÃO DE POLÍTICAS)
--    OBS: pedidos_oracao (privado=true), gabinete_pedidos e alteração de cargos
--    em perfis permanecem EXCLUSIVOS de role='admin' (Pastorado & SuperAdmin)!
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  -- Lojinha & Bazar (Público lê vitrine e reserva; Secretaria + Cantina/Bazar + Pastores gerenciam)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'loja_itens' AND policyname = 'loja_itens_select_public') THEN
    CREATE POLICY loja_itens_select_public ON public.loja_itens FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'loja_itens' AND policyname = 'loja_itens_ministry_all') THEN
    CREATE POLICY loja_itens_ministry_all ON public.loja_itens FOR ALL
      USING (public.has_ministry(ARRAY['secretaria', 'cantina', 'bazar', 'loja']));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'loja_pedidos' AND policyname = 'loja_pedidos_insert_public') THEN
    CREATE POLICY loja_pedidos_insert_public ON public.loja_pedidos FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'loja_pedidos' AND policyname = 'loja_pedidos_ministry_all') THEN
    CREATE POLICY loja_pedidos_ministry_all ON public.loja_pedidos FOR ALL
      USING (public.has_ministry(ARRAY['secretaria', 'cantina', 'bazar', 'loja']));
  END IF;

  -- Avisos & Agenda (Secretaria, Salinha Kids, Louvor & Mídia e Pastores)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'avisos' AND policyname = 'avisos_ministry_manage') THEN
    CREATE POLICY avisos_ministry_manage ON public.avisos FOR ALL
      USING (public.has_ministry(ARRAY['secretaria', 'kids', 'salinha', 'louvor', 'midia', 'mídia']));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'eventos' AND policyname = 'eventos_ministry_manage') THEN
    CREATE POLICY eventos_ministry_manage ON public.eventos FOR ALL
      USING (public.has_ministry(ARRAY['secretaria', 'kids', 'salinha', 'louvor', 'midia', 'mídia']));
  END IF;

  -- Visitantes & Inscrições (Secretaria, RCAs e Pastores)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'visitantes' AND policyname = 'visitantes_ministry_manage') THEN
    CREATE POLICY visitantes_ministry_manage ON public.visitantes FOR ALL
      USING (public.has_ministry(ARRAY['secretaria', 'rca', 'celula', 'célula', 'acolhimento']));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'inscricoes_eventos' AND policyname = 'inscricoes_secretaria_select') THEN
    CREATE POLICY inscricoes_secretaria_select ON public.inscricoes_eventos FOR SELECT
      USING (public.has_ministry(ARRAY['secretaria', 'rca', 'celula', 'célula']));
  END IF;

  -- Aniversariantes para Secretaria (SOMENTE LEITURA — Secretaria NÃO altera cargos!)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'perfis' AND policyname = 'perfis_secretaria_read') THEN
    CREATE POLICY perfis_secretaria_read ON public.perfis FOR SELECT
      USING (public.has_ministry(ARRAY['secretaria']));
  END IF;

  -- RCAs / Células (Líderes de RCAs e Pastores)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'celulas' AND policyname = 'celulas_ministry_manage') THEN
    CREATE POLICY celulas_ministry_manage ON public.celulas FOR ALL
      USING (public.has_ministry(ARRAY['rca', 'celula', 'célula', 'secretaria']));
  END IF;

  -- Salinha Kids Check-in (SOMENTE Líderes Kids e Pastores — padrão Planning Center Check-Ins)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'checkin_kids' AND policyname = 'checkin_kids_ministry_manage') THEN
    CREATE POLICY checkin_kids_ministry_manage ON public.checkin_kids FOR ALL
      USING (public.has_ministry(ARRAY['kids', 'salinha', 'infantil']));
  END IF;

  -- Configurações Globais (Louvor/Mídia para Live/Alerta + Cantina para status aberta/fechada)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'configuracoes_igreja' AND policyname = 'config_ministry_update') THEN
    CREATE POLICY config_ministry_update ON public.configuracoes_igreja FOR ALL
      USING (public.has_ministry(ARRAY['louvor', 'midia', 'mídia', 'cantina', 'bazar']));
  END IF;

  -- Escalas (Qualquer liderança de ministério pode escalar voluntários)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'escalas' AND policyname = 'escalas_leaders_manage') THEN
    CREATE POLICY escalas_leaders_manage ON public.escalas FOR ALL
      USING (public.is_leader_or_admin());
  END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 5. SEED DE 9 CONTAS DEMO OFICIAIS + ALIASES LEGADOS (Senha: Ibpm@2026)
--    Atualiza senha, confirmação de e-mail, role e ministério de forma segura!
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION pg_temp.upsert_demo_user(
  p_email text,
  p_password text,
  p_nome text,
  p_telefone text,
  p_role text,
  p_ministerio text,
  p_nasc text DEFAULT NULL,
  p_casam text DEFAULT NULL
) RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  v_uid uuid;
BEGIN
  SELECT id INTO v_uid FROM auth.users WHERE lower(email) = lower(p_email);

  IF v_uid IS NULL THEN
    v_uid := gen_random_uuid();
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at,
      confirmation_token, recovery_token,
      email_change, email_change_token_new, email_change_token_current,
      phone_change, phone_change_token, reauthentication_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      v_uid,
      'authenticated',
      'authenticated',
      lower(p_email),
      crypt(p_password, gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      jsonb_build_object(
        'nome_completo', p_nome,
        'telefone', p_telefone,
        'role_inicial', p_role,
        'ministerio', p_ministerio
      ),
      now(),
      now(),
      '', '', '', '', '', '', '', ''
    );

    INSERT INTO auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) VALUES (
      gen_random_uuid(),
      v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', lower(p_email)),
      'email',
      v_uid::text,
      now(),
      now(),
      now()
    ) ON CONFLICT DO NOTHING;
  ELSE
    UPDATE auth.users
    SET encrypted_password = crypt(p_password, gen_salt('bf')),
        email_confirmed_at = coalesce(email_confirmed_at, now()),
        raw_user_meta_data = jsonb_build_object(
          'nome_completo', p_nome,
          'telefone', p_telefone,
          'role_inicial', p_role,
          'ministerio', p_ministerio
        ),
        updated_at = now()
    WHERE id = v_uid;
  END IF;

  INSERT INTO public.perfis (id, nome_completo, telefone, role, ministerio, membro_desde, data_nascimento, data_casamento)
  VALUES (v_uid, p_nome, p_telefone, p_role, p_ministerio, '2024', p_nasc, p_casam)
  ON CONFLICT (id) DO UPDATE
    SET nome_completo = excluded.nome_completo,
        telefone = excluded.telefone,
        role = excluded.role,
        ministerio = excluded.ministerio,
        data_nascimento = coalesce(public.perfis.data_nascimento, excluded.data_nascimento),
        data_casamento = coalesce(public.perfis.data_casamento, excluded.data_casamento);
END;
$$;

-- 9 Contas Oficiais de Demonstração (Senha de todas: Ibpm@2026)
SELECT pg_temp.upsert_demo_user('matheus@ibpmcr.org.br',    'Ibpm@2026', 'Matheus Barbosa (SuperAdmin)',   '(21) 99782-7859', 'admin',  'SuperAdmin',      '15/05/1995', NULL);
SELECT pg_temp.upsert_demo_user('pastor@ibpmcr.org.br',     'Ibpm@2026', 'Pr. Anderson Medeiros',          '(21) 96431-4263', 'admin',  'Pastorado',       '12/03/1980', '18/09/2005');
SELECT pg_temp.upsert_demo_user('pastora@ibpmcr.org.br',    'Ibpm@2026', 'Pra. Juliana Medeiros',          '(21) 96431-4263', 'admin',  'Pastorado',       '24/07/1982', '18/09/2005');
SELECT pg_temp.upsert_demo_user('secretaria@ibpmcr.org.br', 'Ibpm@2026', 'Carla Souza (Secretaria)',       '(21) 96431-4263', 'lider',  'Secretaria',      '08/11/1988', NULL);
SELECT pg_temp.upsert_demo_user('cantina@ibpmcr.org.br',    'Ibpm@2026', 'Cerdileia (Cantina & Bazar)',    '(21) 98810-1122', 'lider',  'Cantina & Bazar', '19/04/1976', '10/06/2000');
SELECT pg_temp.upsert_demo_user('kids@ibpmcr.org.br',       'Ibpm@2026', 'Patrícia Lima (Salinha Kids)',   '(21) 98833-4455', 'lider',  'Salinha Kids',    '03/08/1991', NULL);
SELECT pg_temp.upsert_demo_user('louvor@ibpmcr.org.br',     'Ibpm@2026', 'Larissa Liz (Louvor & Mídia)',   '(21) 98822-3344', 'lider',  'Louvor & Mídia',  '22/01/1996', NULL);
SELECT pg_temp.upsert_demo_user('rca@ibpmcr.org.br',        'Ibpm@2026', 'Ev. Bruno Chagas (Líder RCAs)',  '(21) 98811-2233', 'lider',  'RCAs',            '14/10/1987', '20/12/2014');
SELECT pg_temp.upsert_demo_user('membro@ibpmcr.org.br',     'Ibpm@2026', 'Ana Paula Ferreira (Membro)',    '(21) 98844-5566', 'membro', 'Congregação',     '30/09/1993', NULL);

-- Mantém compatibilidade com os e-mails legados da v1.3
SELECT pg_temp.upsert_demo_user('lider.celula@ibpmcr.org.br','Ibpm@2026','Ev. Bruno Chagas (RCAs)',        '(21) 98811-2233', 'lider',  'RCAs',            NULL, NULL);
SELECT pg_temp.upsert_demo_user('lider.louvor@ibpmcr.org.br','Ibpm@2026','Larissa Liz (Louvor & Mídia)',   '(21) 98822-3344', 'lider',  'Louvor & Mídia',  NULL, NULL);
SELECT pg_temp.upsert_demo_user('lider.kids@ibpmcr.org.br',  'Ibpm@2026','Patrícia Lima (Salinha Kids)',   '(21) 98833-4455', 'lider',  'Salinha Kids',    NULL, NULL);

-- ----------------------------------------------------------------------------
-- 6. SEEDS INICIAIS (SÓ INSERE SE AS TABELAS ESTIVEREM VAZIAS)
-- ----------------------------------------------------------------------------
INSERT INTO public.loja_itens (nome, descricao, categoria, preco, destino_renda, tamanhos, peca_unica, ordem)
SELECT * FROM (VALUES
  ('Camisa Oficial "Coração Ardente" (IBPMCR)', 'Malha 100% algodão penteado — retiro, cultos especiais e evangelismo. Retirada no templo.', 'camisa', 55.00, 'Festividade 18 Anos (2027)', 'P,M,G,GG,XG,Baby Look,Infantil', false, 1),
  ('Camisa Face a Face com Deus', 'Edição oficial do Encontro no Sítio Peniel (Encontristas e Trabalhadores).', 'camisa', 50.00, 'Apadrinhamento Face a Face', 'P,M,G,GG,Baby Look', false, 2),
  ('Revista EBD — Trimestre Atual (Adultos)', 'Material didático oficial da Escola Bíblica Dominical (Domingos às 09h).', 'ebd', 18.00, 'Escola Bíblica Dominical', NULL, false, 3),
  ('Revista EBD — Jovens / Salinha Kids', 'Caderno de atividades e estudo bíblico para jovens e crianças da salinha.', 'ebd', 15.00, 'Salinha Kids & EBD', NULL, false, 4),
  ('Apostila Trilha "Quero me Batizar"', 'Material impresso das 4 aulas preparatórias para o batismo no Centro de Comunhão.', 'ebd', 10.00, 'Discipulado & Batismo', NULL, false, 5),
  ('Bazar Solidário — Jaqueta Jeans M (Seminova)', 'Peça doada em ótimo estado! 100% da renda revertida para a obra missionária no Sertão do Piauí.', 'bazar', 35.00, 'Missões Sertão do Piauí', 'M', true, 6),
  ('Bazar Solidário — Vestido Floral G (Seminovo)', 'Peça única higienizada do Bazar Beneficente da igreja. Retire no próximo culto!', 'bazar', 30.00, 'Ação Social & Sopão', 'G', true, 7),
  ('Bazar Solidário — Kit Livros Cristãos (2 un.)', 'Livros edificantes doados pela congregação para abençoar a Salinha Kids.', 'bazar', 25.00, 'Salinha Kids', NULL, true, 8)
) AS seed(nome, descricao, categoria, preco, destino_renda, tamanhos, peca_unica, ordem)
WHERE NOT EXISTS (SELECT 1 FROM public.loja_itens LIMIT 1);

INSERT INTO public.gabinete_pedidos (nome, whatsapp, assunto, preferencia_horario, status)
SELECT * FROM (VALUES
  ('Irmão Carlos Eduardo', '21993334455', 'Aconselhamento familiar e decisão de batismo com esposa', 'Quarta antes do culto (18h30)', 'pendente'),
  ('Irmã Fernanda Rocha', '21994445566', 'Oração por direção profissional e ministério', 'Domingo após EBD (10h45)', 'agendado')
) AS g(nome, whatsapp, assunto, preferencia_horario, status)
WHERE NOT EXISTS (SELECT 1 FROM public.gabinete_pedidos LIMIT 1);

INSERT INTO public.checkin_kids (codigo_seguranca, nome_crianca, turma, responsavel_nome, responsavel_whatsapp, alergias, status)
SELECT * FROM (VALUES
  ('CR-4821', 'Laura (4 anos)', 'Maternal (3 a 5 anos)', 'Matheus Barbosa', '21997827859', 'Nenhuma alergia', 'presente'),
  ('CR-7390', 'Sofia Vitória (8 anos)', 'Primários (6 a 8 anos)', 'Carla Souza', '21964314263', 'Intolerância à lactose', 'presente')
) AS k(codigo_seguranca, nome_crianca, turma, responsavel_nome, responsavel_whatsapp, alergias, status)
WHERE NOT EXISTS (SELECT 1 FROM public.checkin_kids LIMIT 1);
