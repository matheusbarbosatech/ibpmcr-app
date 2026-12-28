-- ============================================================================
-- IBPM CARVALHO RAMOS — MIGRAÇÃO V3.1: LOJINHA, MATERIAL EBD & BAZAR SOLIDÁRIO
-- 100% NÃO-DESTRUTIVO (zero DROP, seguro para rodar no Supabase SQL Editor)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.loja_itens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  descricao text,
  categoria text NOT NULL DEFAULT 'camisa', -- 'camisa' | 'ebd' | 'bazar'
  preco numeric(10, 2) NOT NULL DEFAULT 0,
  destino_renda text NOT NULL DEFAULT 'Obra & Missões IBPMCR',
  tamanhos text, -- Ex: 'P,M,G,GG,XG,Baby Look,Infantil' (vazio se tamanho único)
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
  status text NOT NULL DEFAULT 'reservado', -- 'reservado' | 'pago' | 'entregue' | 'cancelado'
  criado_em timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.loja_itens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loja_pedidos ENABLE ROW LEVEL SECURITY;

-- Políticas seguras (idempotentes sem DROP)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'loja_itens' AND policyname = 'loja_itens_select_public'
  ) THEN
    CREATE POLICY loja_itens_select_public ON public.loja_itens FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'loja_itens' AND policyname = 'loja_itens_admin_all'
  ) THEN
    CREATE POLICY loja_itens_admin_all ON public.loja_itens FOR ALL USING (
      EXISTS (SELECT 1 FROM public.perfis WHERE id = auth.uid() AND role IN ('admin', 'pastor', 'lider'))
    );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'loja_pedidos' AND policyname = 'loja_pedidos_insert_public'
  ) THEN
    CREATE POLICY loja_pedidos_insert_public ON public.loja_pedidos FOR INSERT WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'loja_pedidos' AND policyname = 'loja_pedidos_admin_select_update'
  ) THEN
    CREATE POLICY loja_pedidos_admin_select_update ON public.loja_pedidos FOR ALL USING (
      EXISTS (SELECT 1 FROM public.perfis WHERE id = auth.uid() AND role IN ('admin', 'pastor', 'lider'))
    );
  END IF;
END $$;

-- Catálogo inicial real da IBPMCR (só insere se a tabela estiver vazia)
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
