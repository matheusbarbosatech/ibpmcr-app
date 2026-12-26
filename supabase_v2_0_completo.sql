-- ============================================================================
-- IBPM CARVALHO RAMOS — MIGRATION COMPLETA v2.0 (100% NÃO-DESTRUTIVA)
-- Execute no SQL Editor do Supabase (Seguro: sem DROP, sem perda de dados).
-- Baseado no Product Discovery real dos 84 cultos de 2026 da IBPMCR.
-- ============================================================================

-- 1. Campos de Aniversariantes (Vida + Casamento) no perfil do membro
ALTER TABLE public.perfis ADD COLUMN IF NOT EXISTS data_nascimento TEXT;
ALTER TABLE public.perfis ADD COLUMN IF NOT EXISTS data_casamento TEXT;

-- 2. Campos da Cantina nas configurações globais da igreja
ALTER TABLE public.configuracoes_igreja ADD COLUMN IF NOT EXISTS cantina_aberta BOOLEAN DEFAULT TRUE;
ALTER TABLE public.configuracoes_igreja ADD COLUMN IF NOT EXISTS cantina_departamento TEXT DEFAULT 'Departamento Infantil';
ALTER TABLE public.configuracoes_igreja ADD COLUMN IF NOT EXISTS alerta_urgente TEXT;

UPDATE public.configuracoes_igreja
SET cantina_aberta = COALESCE(cantina_aberta, TRUE),
    cantina_departamento = COALESCE(cantina_departamento, 'Departamento Infantil')
WHERE id = 1;

-- 3. Tabela de Itens da Cantina (Cardápio Rotativo Real)
CREATE TABLE IF NOT EXISTS public.cantina_itens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  descricao TEXT,
  preco NUMERIC(10,2) NOT NULL DEFAULT 8.00,
  categoria TEXT NOT NULL DEFAULT 'Combo R$ 8',
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  esgotado BOOLEAN NOT NULL DEFAULT FALSE,
  ordem INT NOT NULL DEFAULT 0,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Tabela de Pedidos/Reservas da Cantina (Fila Expressa com Senha)
CREATE TABLE IF NOT EXISTS public.cantina_pedidos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo_senha TEXT NOT NULL,
  nome_cliente TEXT NOT NULL,
  whatsapp TEXT,
  itens_resumo TEXT NOT NULL,
  total NUMERIC(10,2) NOT NULL,
  forma_pagamento TEXT NOT NULL DEFAULT 'PIX',
  status TEXT NOT NULL DEFAULT 'reservado',
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Tabela de Enquetes Oficiais (Governança Participativa)
CREATE TABLE IF NOT EXISTS public.enquetes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo TEXT NOT NULL,
  descricao TEXT,
  opcoes JSONB NOT NULL DEFAULT '[]'::jsonb,
  ativa BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.enquete_votos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquete_id UUID REFERENCES public.enquetes(id) ON DELETE CASCADE,
  opcao_idx INT NOT NULL,
  voter_key TEXT NOT NULL,
  criado_em TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (enquete_id, voter_key)
);

-- 6. Tabela de Agendamento de Gabinete Pastoral (Sigiloso)
CREATE TABLE IF NOT EXISTS public.gabinete_pedidos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  whatsapp TEXT,
  assunto TEXT NOT NULL,
  preferencia_horario TEXT,
  status TEXT NOT NULL DEFAULT 'pendente',
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Tabela de Rifas & Campanhas Solidárias
CREATE TABLE IF NOT EXISTS public.rifas_reservas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campanha_id TEXT NOT NULL,
  numero INT NOT NULL,
  nome TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  pago BOOLEAN NOT NULL DEFAULT FALSE,
  criado_em TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (campanha_id, numero)
);

-- 8. Tabela Unificada da Comunidade (Testemunhos, Profissionais, Banco de Remédios,
--    Encomendas EBD/Camisas, Missões, Batismo, Achados e Perdidos, Centro de Comunhão)
CREATE TABLE IF NOT EXISTS public.comunidade_itens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo TEXT NOT NULL,
  titulo TEXT NOT NULL,
  descricao TEXT,
  autor TEXT,
  whatsapp TEXT,
  categoria TEXT,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- RLS (Row Level Security) — Políticas Seguras e Idempotentes
-- ============================================================================
ALTER TABLE public.cantina_itens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cantina_pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquetes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquete_votos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gabinete_pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rifas_reservas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comunidade_itens ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'cantina_itens' AND policyname = 'cantina_itens_public_read') THEN
    CREATE POLICY cantina_itens_public_read ON public.cantina_itens FOR SELECT USING (TRUE);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'cantina_itens' AND policyname = 'cantina_itens_admin_all') THEN
    CREATE POLICY cantina_itens_admin_all ON public.cantina_itens FOR ALL USING (
      EXISTS (SELECT 1 FROM public.perfis WHERE id = auth.uid() AND role IN ('admin', 'lider'))
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'cantina_pedidos' AND policyname = 'cantina_pedidos_public_insert') THEN
    CREATE POLICY cantina_pedidos_public_insert ON public.cantina_pedidos FOR INSERT WITH CHECK (TRUE);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'cantina_pedidos' AND policyname = 'cantina_pedidos_leader_all') THEN
    CREATE POLICY cantina_pedidos_leader_all ON public.cantina_pedidos FOR ALL USING (
      EXISTS (SELECT 1 FROM public.perfis WHERE id = auth.uid() AND role IN ('admin', 'lider'))
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'enquetes' AND policyname = 'enquetes_public_read') THEN
    CREATE POLICY enquetes_public_read ON public.enquetes FOR SELECT USING (TRUE);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'enquetes' AND policyname = 'enquetes_admin_all') THEN
    CREATE POLICY enquetes_admin_all ON public.enquetes FOR ALL USING (
      EXISTS (SELECT 1 FROM public.perfis WHERE id = auth.uid() AND role = 'admin')
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'enquete_votos' AND policyname = 'enquete_votos_public_all') THEN
    CREATE POLICY enquete_votos_public_all ON public.enquete_votos FOR SELECT USING (TRUE);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'enquete_votos' AND policyname = 'enquete_votos_public_insert') THEN
    CREATE POLICY enquete_votos_public_insert ON public.enquete_votos FOR INSERT WITH CHECK (TRUE);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'gabinete_pedidos' AND policyname = 'gabinete_public_insert') THEN
    CREATE POLICY gabinete_public_insert ON public.gabinete_pedidos FOR INSERT WITH CHECK (TRUE);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'gabinete_pedidos' AND policyname = 'gabinete_admin_all') THEN
    CREATE POLICY gabinete_admin_all ON public.gabinete_pedidos FOR ALL USING (
      EXISTS (SELECT 1 FROM public.perfis WHERE id = auth.uid() AND role = 'admin')
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'rifas_reservas' AND policyname = 'rifas_public_read') THEN
    CREATE POLICY rifas_public_read ON public.rifas_reservas FOR SELECT USING (TRUE);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'rifas_reservas' AND policyname = 'rifas_public_insert') THEN
    CREATE POLICY rifas_public_insert ON public.rifas_reservas FOR INSERT WITH CHECK (TRUE);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'rifas_reservas' AND policyname = 'rifas_admin_update') THEN
    CREATE POLICY rifas_admin_update ON public.rifas_reservas FOR ALL USING (
      EXISTS (SELECT 1 FROM public.perfis WHERE id = auth.uid() AND role IN ('admin', 'lider'))
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'comunidade_itens' AND policyname = 'comunidade_public_read') THEN
    CREATE POLICY comunidade_public_read ON public.comunidade_itens FOR SELECT USING (ativo = TRUE);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'comunidade_itens' AND policyname = 'comunidade_public_insert') THEN
    CREATE POLICY comunidade_public_insert ON public.comunidade_itens FOR INSERT WITH CHECK (TRUE);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'comunidade_itens' AND policyname = 'comunidade_admin_all') THEN
    CREATE POLICY comunidade_admin_all ON public.comunidade_itens FOR ALL USING (
      EXISTS (SELECT 1 FROM public.perfis WHERE id = auth.uid() AND role IN ('admin', 'lider'))
    );
  END IF;
END $$;

-- 9. Função LGPD / Lojas (Google Play + App Store): Auto-exclusão de conta pelo próprio membro
CREATE OR REPLACE FUNCTION public.excluir_minha_conta()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;
  DELETE FROM public.perfis WHERE id = auth.uid();
  DELETE FROM auth.users WHERE id = auth.uid();
END;
$$;

-- ============================================================================
-- SEEDS REAIS DA IBPM CARVALHO RAMOS (Somente se as tabelas estiverem vazias)
-- ============================================================================
INSERT INTO public.cantina_itens (nome, descricao, preco, categoria, ativo, esgotado, ordem)
SELECT * FROM (VALUES
  ('Combo Coxinha de Galinha + Refri', 'Coxinha quentinha + copo de refrigerante ou suco', 8.00, 'Combo R$ 8', TRUE, FALSE, 1),
  ('Combo Bolinho de Aipim c/ Carne Seca + Refri', 'Bolinho artesanal recheado + copo de refrigerante', 8.00, 'Combo R$ 8', TRUE, FALSE, 2),
  ('Combo Empadão da Cerdileia + Refri', 'Empadão caseiro tradicional da igreja + copo de guaraná', 8.00, 'Combo R$ 8', TRUE, FALSE, 3),
  ('Combo Mini Pizza + Refri', 'Mini pizza quentinha + copo de refrigerante', 8.00, 'Combo R$ 8', TRUE, FALSE, 4),
  ('Combo Pastel de Forno + Refri', 'Sabores frango, carne ou queijo + copo de refrigerante', 8.00, 'Combo R$ 8', TRUE, FALSE, 5),
  ('Combo Joelho / Hambúrguer + Refri', 'Salgado assado + copo de refrigerante ou suco', 8.00, 'Combo R$ 8', TRUE, FALSE, 6),
  ('Bolo de Pote / Cenoura + Refri', 'Fatia caseira ou bolo de pote + bebida', 8.00, 'Doce', TRUE, FALSE, 7),
  ('Quentinha / Jantinha Completa', 'Arroz, feijão, farofa, macarronese e frango empanado', 12.00, 'Refeição', TRUE, FALSE, 8)
) AS v(nome, descricao, preco, categoria, ativo, esgotado, ordem)
WHERE NOT EXISTS (SELECT 1 FROM public.cantina_itens LIMIT 1);

INSERT INTO public.enquetes (titulo, descricao, opcoes, ativa)
SELECT
  'Confraternização de 18 Anos da IBPMCR (2027)',
  'Em 2027 completamos 18 anos! O Pr. Anderson quer ouvir a igreja sobre a confraternização de 3 dias em sítio (nov/dez 2027).',
  '["Sim! Quero ir os 3 dias com minha família", "Quero ir passar 1 dia (sábado ou domingo)", "Ainda vou confirmar minha escala", "Prefiro celebração no templo"]'::jsonb,
  TRUE
WHERE NOT EXISTS (SELECT 1 FROM public.enquetes LIMIT 1);

INSERT INTO public.comunidade_itens (tipo, titulo, descricao, autor, whatsapp, categoria)
SELECT * FROM (VALUES
  ('testemunho', 'Cura e Providência na Família', 'Louvamos a Deus pelas respostas de oração, livramentos e curas testemunhadas em nossa igreja neste ano.', 'Igreja IBPMCR', '', 'Cura'),
  ('profissional', 'Ótica Expresso — Exame & Óculos', 'Parceiro da Ação Social Projeto Óculos Novo (exame de vista e parcelamento facilitado para irmãos).', 'Presb. Emilson', '5521964314263', 'Saúde & Ótica'),
  ('profissional', 'Barbearia dos Irmãos', 'Cortes masculinos e barba com carinho e desconto especial para membros da IBPMCR.', 'Daniel & Mateus', '5521964314263', 'Serviços'),
  ('remedio', 'Banco Solidário de Remédios & Cestas', 'Se você tem remédios dentro da validade que não usa mais ou precisa de apoio social, fale com a equipe de Missões.', 'Ev. Cristiano / Ação Social', '5521964314263', 'Ação Social'),
  ('achados', 'Objetos Esquecidos no Templo', 'Esqueceu fone, Bíblia, guarda-chuva ou chave no culto? Fale com a recepção ou secretaria no próximo culto.', 'Secretaria IBPMCR', '5521964314263', 'Templo')
) AS v(tipo, titulo, descricao, autor, whatsapp, categoria)
WHERE NOT EXISTS (SELECT 1 FROM public.comunidade_itens LIMIT 1);
