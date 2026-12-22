-- ============================================================================
-- SCHEMA SUPABASE: APP IBPM CARVALHO RAMOS (v1)
-- Cole e execute este script no SQL Editor do seu projeto Supabase!
-- ============================================================================

-- 1. Avisos da Semana
create table if not exists public.avisos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descricao text not null,
  destaque boolean default false,
  criado_em timestamptz default now()
);

-- 2. Agenda de Cultos e Eventos
create table if not exists public.eventos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  data_hora text not null,
  local text not null default 'Templo Sede — Carvalho Ramos, RJ',
  descricao text,
  criado_em timestamptz default now()
);

-- 3. Confirmação de Presença / Inscrições em Eventos
create table if not exists public.inscricoes_eventos (
  id uuid primary key default gen_random_uuid(),
  evento_id uuid references public.eventos(id) on delete cascade,
  nome_membro text not null,
  telefone text,
  criado_em timestamptz default now()
);

-- 4. Mural de Pedidos de Oração
create table if not exists public.pedidos_oracao (
  id uuid primary key default gen_random_uuid(),
  autor text not null default 'Membro',
  pedido text not null,
  privado boolean default false,
  orando_count integer default 0,
  criado_em timestamptz default now()
);

-- 5. Células e Ministérios
create table if not exists public.celulas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  dia_horario text not null,
  bairro text not null,
  lider text not null,
  criado_em timestamptz default now()
);

-- 6. Solicitações para participar de Células / Ministérios
create table if not exists public.inscricoes_celulas (
  id uuid primary key default gen_random_uuid(),
  celula_id uuid references public.celulas(id) on delete cascade,
  nome_membro text not null,
  whatsapp text not null,
  criado_em timestamptz default now()
);

-- 7. Feedbacks de Melhoria do App
create table if not exists public.feedbacks_app (
  id uuid primary key default gen_random_uuid(),
  mensagem text not null,
  criado_em timestamptz default now()
);

-- ============================================================================
-- SEGURANÇA (RLS) - Liberado para leitura pública e inserção controlada na v1
-- ============================================================================
alter table public.avisos enable row level security;
alter table public.eventos enable row level security;
alter table public.inscricoes_eventos enable row level security;
alter table public.pedidos_oracao enable row level security;
alter table public.celulas enable row level security;
alter table public.inscricoes_celulas enable row level security;
alter table public.feedbacks_app enable row level security;

create policy "Leitura pública avisos" on public.avisos for select using (true);
create policy "Leitura pública eventos" on public.eventos for select using (true);
create policy "Inserção pública inscrições eventos" on public.inscricoes_eventos for insert with check (true);
create policy "Leitura pública oração não privada" on public.pedidos_oracao for select using (privado = false);
create policy "Inserção pública oração" on public.pedidos_oracao for insert with check (true);
create policy "Atualizar contador orando" on public.pedidos_oracao for update using (privado = false);
create policy "Leitura pública células" on public.celulas for select using (true);
create policy "Inserção pública inscrições células" on public.inscricoes_celulas for insert with check (true);
create policy "Inserção pública feedbacks" on public.feedbacks_app for insert with check (true);

-- ============================================================================
-- DADOS INICIAIS DE EXEMPLO (IBPM CARVALHO RAMOS)
-- ============================================================================
insert into public.avisos (titulo, descricao, destaque) values
('Culto da Família', 'Todo domingo às 18h no Templo Sede e ao vivo no YouTube IBPM CR.', true),
('Culto de Oração', 'Quarta-feira às 19h30 — venha buscar a Deus conosco.', false),
('Encontro de Jovens', 'Sábado às 19h — traga um amigo!', false);

insert into public.eventos (titulo, data_hora, local, descricao) values
('Culto de Celebração', 'Domingo • 18:00', 'Templo Sede — Carvalho Ramos, RJ', 'Culto presencial e transmissão ao vivo.'),
('Culto da Vitória & Oração', 'Quarta • 19:30', 'Templo Sede — Carvalho Ramos, RJ', 'Noite de clamor e Palavra.'),
('Batismo nas Águas', 'Próximo Mês • A definir', 'Templo Sede — Carvalho Ramos, RJ', 'Inscrições abertas para novos convertidos.');

insert into public.celulas (nome, dia_horario, bairro, lider) values
('Célula Vida Nova', 'Terça • 20:00', 'Carvalho Ramos', 'Liderança Local'),
('Célula Jovens', 'Sexta • 20:00', 'Carvalho Ramos', 'Ministério de Jovens');
