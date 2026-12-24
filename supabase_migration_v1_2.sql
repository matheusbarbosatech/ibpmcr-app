-- ============================================================================
-- MIGRATION v1.2: AUTENTICAÇÃO, RBAC (ADMIN/MEMBRO), ESCALAS E PAINEL ADMIN
-- Execute este script no SQL Editor do Supabase (após a v1 e v1.1).
-- ============================================================================

-- 1. Tabela de Perfis vinculada ao Supabase Auth (auth.users)
create table if not exists public.perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  nome_completo text not null,
  telefone text,
  role text not null default 'membro' check (role in ('membro', 'lider', 'admin')),
  ministerio text default 'Congregação',
  membro_desde text default to_char(now(), 'YYYY'),
  criado_em timestamptz default now()
);

alter table public.perfis enable row level security;

-- Função segura para verificar se o usuário logado é admin (evita recursão no RLS)
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.perfis
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Trigger automática: cria perfil assim que alguém se cadastra no app
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.perfis (id, nome_completo, telefone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nome_completo', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'telefone',
    'membro'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Políticas RLS para perfis
drop policy if exists "Usuário lê próprio perfil ou admin lê todos" on public.perfis;
create policy "Usuário lê próprio perfil ou admin lê todos"
  on public.perfis for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Usuário atualiza próprio perfil (sem mudar role)" on public.perfis;
create policy "Usuário atualiza próprio perfil (sem mudar role)"
  on public.perfis for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.perfis where id = auth.uid()));

drop policy if exists "Admin gerencia perfis" on public.perfis;
create policy "Admin gerencia perfis"
  on public.perfis for all
  using (public.is_admin());

-- 2. Tabela de Escalas de Voluntários
create table if not exists public.escalas (
  id uuid primary key default gen_random_uuid(),
  titulo_culto text not null,
  data_hora text not null,
  ministerio text not null,
  voluntario_nome text not null,
  voluntario_id uuid references public.perfis(id) on delete set null,
  status text not null default 'pendente' check (status in ('pendente', 'confirmado', 'troca_solicitada')),
  criado_em timestamptz default now()
);

alter table public.escalas enable row level security;

drop policy if exists "Autenticados leem escalas" on public.escalas;
create policy "Autenticados leem escalas"
  on public.escalas for select
  using (auth.role() = 'authenticated');

drop policy if exists "Voluntário atualiza status da própria escala" on public.escalas;
create policy "Voluntário atualiza status da própria escala"
  on public.escalas for update
  using (auth.uid() = voluntario_id or public.is_admin());

drop policy if exists "Admin gerencia escalas" on public.escalas;
create policy "Admin gerencia escalas"
  on public.escalas for all
  using (public.is_admin());

-- 3. Configurações Editáveis da Igreja (Hero Ao Vivo, Texto Institucional, Versículo)
create table if not exists public.configuracoes_igreja (
  id integer primary key default 1 check (id = 1),
  culto_ao_vivo boolean default false,
  titulo_culto_destaque text default 'Culto da Família',
  link_youtube_ao_vivo text default 'https://www.youtube.com/@ibpmcr',
  versiculo_dia_texto text default '"Cada um dê conforme determinou em seu coração, não com pesar ou por obrigação, pois Deus ama quem dá com alegria."',
  versiculo_dia_ref text default '2 Coríntios 9:7',
  texto_quem_somos text default 'Somos uma família acolhedora em Campo Grande, Rio de Janeiro, firmada na Palavra de Deus e movida pelo Espírito Santo.',
  atualizado_em timestamptz default now()
);

insert into public.configuracoes_igreja (id) values (1) on conflict (id) do nothing;

alter table public.configuracoes_igreja enable row level security;

drop policy if exists "Leitura pública configuracoes_igreja" on public.configuracoes_igreja;
create policy "Leitura pública configuracoes_igreja"
  on public.configuracoes_igreja for select using (true);

drop policy if exists "Admin edita configuracoes_igreja" on public.configuracoes_igreja;
create policy "Admin edita configuracoes_igreja"
  on public.configuracoes_igreja for all using (public.is_admin());

-- 4. Permissões completas para ADMIN nas tabelas existentes (incluindo Oração Privada!)
drop policy if exists "Admin gerencia avisos" on public.avisos;
create policy "Admin gerencia avisos" on public.avisos for all using (public.is_admin());

drop policy if exists "Admin gerencia eventos" on public.eventos;
create policy "Admin gerencia eventos" on public.eventos for all using (public.is_admin());

drop policy if exists "Admin gerencia celulas" on public.celulas;
create policy "Admin gerencia celulas" on public.celulas for all using (public.is_admin());

drop policy if exists "Admin lê e gerencia TODAS as orações (incluindo privadas)" on public.pedidos_oracao;
create policy "Admin lê e gerencia TODAS as orações (incluindo privadas)"
  on public.pedidos_oracao for all using (public.is_admin());

drop policy if exists "Admin lê inscricoes_eventos" on public.inscricoes_eventos;
create policy "Admin lê inscricoes_eventos"
  on public.inscricoes_eventos for select using (public.is_admin());

drop policy if exists "Admin lê inscricoes_celulas" on public.inscricoes_celulas;
create policy "Admin lê inscricoes_celulas"
  on public.inscricoes_celulas for select using (public.is_admin());

drop policy if exists "Admin lê feedbacks" on public.feedbacks_app;
create policy "Admin lê feedbacks"
  on public.feedbacks_app for select using (public.is_admin());

-- Caso a tabela visitantes (v1.1) exista, libera leitura/edição para admin
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'visitantes') then
    execute 'drop policy if exists "Admin gerencia visitantes" on public.visitantes';
    execute 'create policy "Admin gerencia visitantes" on public.visitantes for all using (public.is_admin())';
  end if;
end $$;

-- ============================================================================
-- COMO PROMOVER SUA CONTA PARA PASTOR / ADMIN:
-- 1. Crie sua conta normalmente pela tela /login do WebApp.
-- 2. Depois rode o comando abaixo trocando pelo seu e-mail:
--
--    update public.perfis
--    set role = 'admin'
--    where id = (select id from auth.users where email = 'seu-email@gmail.com');
-- ============================================================================
