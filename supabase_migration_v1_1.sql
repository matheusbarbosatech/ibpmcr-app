-- ============================================================================
-- MIGRATION v1.1: APP IBPM CARVALHO RAMOS
-- Execute no SQL Editor do Supabase para habilitar Visitantes, WhatsApp nas
-- Células e incremento seguro (RPC) no Mural de Oração.
-- ============================================================================

-- 1. Tabela de Visitantes ("Sou Novo")
create table if not exists public.visitantes (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  whatsapp text not null,
  como_conheceu text,
  acompanhado boolean default false,
  criado_em timestamptz default now()
);

alter table public.visitantes enable row level security;
create policy "Inserção pública visitantes" on public.visitantes for insert with check (true);

-- 2. WhatsApp opcional do líder nas Células
alter table public.celulas add column if not exists whatsapp_lider text;

-- 3. Função RPC segura para incrementar contador "Estou orando"
--    Evita que qualquer usuário altere o texto do pedido via UPDATE aberto.
create or replace function public.incrementar_oracao(pedido_id uuid)
returns void
language plpgsql
security definer
as $$
begin
  update public.pedidos_oracao
  set orando_count = orando_count + 1
  where id = pedido_id and privado = false;
end;
$$;

grant execute on function public.incrementar_oracao(uuid) to anon, authenticated;
