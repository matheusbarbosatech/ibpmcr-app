-- =============================================================================
-- IBPM CARVALHO RAMOS — v3.7 (Tabela de Louvores & Repertório Editável no /admin)
-- Script 100% NÃO-DESTRUTIVO (Seguro para rodar no SQL Editor do Supabase!)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.louvores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo TEXT NOT NULL,
  artista TEXT NOT NULL DEFAULT 'Ministério de Louvor IBPMCR',
  video_id TEXT DEFAULT '',
  categoria TEXT NOT NULL DEFAULT 'Cultos 2026',
  versiculo TEXT DEFAULT '',
  tocada_em TEXT DEFAULT 'Repertório IBPMCR',
  letra_completa TEXT NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT true,
  ordem INTEGER NOT NULL DEFAULT 0,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.louvores ENABLE ROW LEVEL SECURITY;

-- Todos os membros e visitantes podem ler os louvores ativos da igreja
DROP POLICY IF EXISTS "louvores_select_public" ON public.louvores;
CREATE POLICY "louvores_select_public"
  ON public.louvores
  FOR SELECT
  USING (ativo = true);

-- Pastores, SuperAdmin e Líderes podem cadastrar, editar e remover louvores no /admin
DROP POLICY IF EXISTS "louvores_write_leaders" ON public.louvores;
CREATE POLICY "louvores_write_leaders"
  ON public.louvores
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.perfis p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin', 'lider')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.perfis p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin', 'lider')
    )
  );

-- Índice para ordenação rápida no app
CREATE INDEX IF NOT EXISTS idx_louvores_ordem ON public.louvores (ativo, ordem ASC, criado_em DESC);
