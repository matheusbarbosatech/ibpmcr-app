-- ============================================================================
-- SCRIPT COMPLETO & IDEMPOTENTE v1.3 — IBPM CARVALHO RAMOS
-- Cole e execute TODO este arquivo no SQL Editor do Supabase (uma única vez!).
-- Inclui: v1.1 + v1.2 + v1.3 (Kids, Pregações, Devocional) + 8 Usuários de Teste.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Visitantes ("Sou Novo")
create table if not exists public.visitantes (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  whatsapp text not null,
  como_conheceu text,
  acompanhado boolean default false,
  criado_em timestamptz default now()
);
alter table public.visitantes enable row level security;
drop policy if exists "Inserção pública visitantes" on public.visitantes;
create policy "Inserção pública visitantes" on public.visitantes for insert with check (true);

-- 2. WhatsApp opcional do líder nas Células
alter table public.celulas add column if not exists whatsapp_lider text;

-- 3. Função RPC segura para incrementar contador "Estou orando"
create or replace function public.incrementar_oracao(pedido_id uuid)
returns void language plpgsql security definer as $$
begin
  update public.pedidos_oracao
  set orando_count = orando_count + 1
  where id = pedido_id and privado = false;
end;
$$;
grant execute on function public.incrementar_oracao(uuid) to anon, authenticated;

-- 4. Tabela de Perfis (Auth + RBAC)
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

create or replace function public.is_admin()
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.perfis
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.perfis (id, nome_completo, telefone, role, ministerio)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nome_completo', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'telefone',
    coalesce(new.raw_user_meta_data->>'role_inicial', 'membro'),
    coalesce(new.raw_user_meta_data->>'ministerio', 'Congregação')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

drop policy if exists "Usuário lê próprio perfil ou admin lê todos" on public.perfis;
create policy "Usuário lê próprio perfil ou admin lê todos"
  on public.perfis for select using (auth.uid() = id or public.is_admin());

drop policy if exists "Admin gerencia perfis" on public.perfis;
create policy "Admin gerencia perfis"
  on public.perfis for all using (public.is_admin());

-- 5. Escalas de Voluntários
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
create policy "Autenticados leem escalas" on public.escalas for select using (auth.role() = 'authenticated');
drop policy if exists "Voluntário atualiza status" on public.escalas;
create policy "Voluntário atualiza status" on public.escalas for update using (auth.role() = 'authenticated');
drop policy if exists "Admin gerencia escalas" on public.escalas;
create policy "Admin gerencia escalas" on public.escalas for all using (public.is_admin());

-- 6. Configurações Editáveis da Igreja (Culto Ao Vivo + Devocional Diário)
create table if not exists public.configuracoes_igreja (
  id integer primary key default 1 check (id = 1),
  culto_ao_vivo boolean default false,
  titulo_culto_destaque text default 'Domingo de Celebração',
  link_youtube_ao_vivo text default 'https://www.youtube.com/@ibpmcr',
  youtube_video_id text default '',
  versiculo_dia_texto text default '"Não ardia o nosso coração dentro de nós, enquanto Ele nos falava pelo caminho e nos abria as Escrituras?"',
  versiculo_dia_ref text default 'Lucas 24:32',
  devocional_reflexao text default 'Que hoje a Palavra de Deus renove a chama no seu coração e fortaleça a sua casa em paz e fé.',
  atualizado_em timestamptz default now()
);
insert into public.configuracoes_igreja (id) values (1) on conflict (id) do nothing;
alter table public.configuracoes_igreja enable row level security;
drop policy if exists "Leitura pública configuracoes_igreja" on public.configuracoes_igreja;
create policy "Leitura pública configuracoes_igreja" on public.configuracoes_igreja for select using (true);
drop policy if exists "Admin edita configuracoes_igreja" on public.configuracoes_igreja;
create policy "Admin edita configuracoes_igreja" on public.configuracoes_igreja for all using (public.is_admin());

-- 7. Check-in Kids (Ministério Infantil com Código de Segurança)
create table if not exists public.checkin_kids (
  id uuid primary key default gen_random_uuid(),
  codigo_seguranca text not null,
  nome_crianca text not null,
  turma text not null,
  responsavel_nome text not null,
  responsavel_whatsapp text not null,
  alergias text,
  status text not null default 'presente' check (status in ('presente', 'retirado')),
  criado_em timestamptz default now()
);
alter table public.checkin_kids enable row level security;
drop policy if exists "Pais registram check-in kids" on public.checkin_kids;
create policy "Pais registram check-in kids" on public.checkin_kids for insert with check (true);
drop policy if exists "Admin gerencia check-in kids" on public.checkin_kids;
create policy "Admin gerencia check-in kids" on public.checkin_kids for all using (public.is_admin());

-- 8. Políticas Admin completas em todas as tabelas
drop policy if exists "Admin gerencia avisos" on public.avisos;
create policy "Admin gerencia avisos" on public.avisos for all using (public.is_admin());
drop policy if exists "Admin gerencia eventos" on public.eventos;
create policy "Admin gerencia eventos" on public.eventos for all using (public.is_admin());
drop policy if exists "Admin gerencia celulas" on public.celulas;
create policy "Admin gerencia celulas" on public.celulas for all using (public.is_admin());
drop policy if exists "Admin gerencia oracoes" on public.pedidos_oracao;
create policy "Admin gerencia oracoes" on public.pedidos_oracao for all using (public.is_admin());
drop policy if exists "Admin gerencia visitantes" on public.visitantes;
create policy "Admin gerencia visitantes" on public.visitantes for all using (public.is_admin());
drop policy if exists "Admin le inscricoes_eventos" on public.inscricoes_eventos;
create policy "Admin le inscricoes_eventos" on public.inscricoes_eventos for select using (public.is_admin());
drop policy if exists "Admin le inscricoes_celulas" on public.inscricoes_celulas;
create policy "Admin le inscricoes_celulas" on public.inscricoes_celulas for select using (public.is_admin());
drop policy if exists "Admin le feedbacks" on public.feedbacks_app;
create policy "Admin le feedbacks" on public.feedbacks_app for select using (public.is_admin());

-- ============================================================================
-- 9. SEED DE 8 USUÁRIOS DE TESTE (Senha padrão de todos: Ibpm@2026)
--    Inclui SuperAdmin (Matheus), Pastor, Secretaria, Líderes e Membros!
-- ============================================================================
create or replace function pg_temp.seed_user(
  p_email text,
  p_password text,
  p_nome text,
  p_telefone text,
  p_role text,
  p_ministerio text
) returns void language plpgsql as $$
declare
  v_uid uuid;
begin
  select id into v_uid from auth.users where email = p_email;

  if v_uid is null then
    v_uid := gen_random_uuid();
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at,
      confirmation_token, recovery_token,
      email_change, email_change_token_new, email_change_token_current,
      phone_change, phone_change_token, reauthentication_token
    ) values (
      '00000000-0000-0000-0000-000000000000',
      v_uid,
      'authenticated',
      'authenticated',
      p_email,
      crypt(p_password, gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      jsonb_build_object('nome_completo', p_nome, 'telefone', p_telefone, 'role_inicial', p_role, 'ministerio', p_ministerio),
      now(),
      now(),
      '', '', '', '', '', '', '', ''
    );

    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(),
      v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', p_email),
      'email',
      v_uid::text,
      now(),
      now(),
      now()
    ) on conflict do nothing;
  end if;

  insert into public.perfis (id, nome_completo, telefone, role, ministerio, membro_desde)
  values (v_uid, p_nome, p_telefone, p_role, p_ministerio, '2024')
  on conflict (id) do update
    set nome_completo = excluded.nome_completo,
        role = excluded.role,
        ministerio = excluded.ministerio;
end;
$$;

select pg_temp.seed_user('matheus@ibpmcr.org.br',     'Ibpm@2026', 'Matheus Barbosa (SuperAdmin)', '(21) 99782-7859', 'admin',  'SuperAdmin & Mídia');
select pg_temp.seed_user('pastor@ibpmcr.org.br',      'Ibpm@2026', 'Pr. Anderson Medeiros',        '(21) 96431-4263', 'admin',  'Pastorado');
select pg_temp.seed_user('secretaria@ibpmcr.org.br',  'Ibpm@2026', 'Carla Souza (Secretaria)',     '(21) 96431-4263', 'admin',  'Secretaria');
select pg_temp.seed_user('lider.celula@ibpmcr.org.br','Ibpm@2026', 'Ev. Bruno Chagas',             '(21) 98811-2233', 'lider',  'Células');
select pg_temp.seed_user('lider.louvor@ibpmcr.org.br','Ibpm@2026', 'Larissa Liz',                  '(21) 98822-3344', 'lider',  'Louvor & Adoração');
select pg_temp.seed_user('lider.kids@ibpmcr.org.br',  'Ibpm@2026', 'Patrícia Lima',                '(21) 98833-4455', 'lider',  'IBPM Kids');
select pg_temp.seed_user('ana.membro@ibpmcr.org.br',  'Ibpm@2026', 'Ana Paula Ferreira',           '(21) 98844-5566', 'membro', 'Intercessão');
select pg_temp.seed_user('lucas.membro@ibpmcr.org.br','Ibpm@2026', 'Lucas Oliveira',               '(21) 98855-6677', 'membro', 'Jovens');

-- ============================================================================
-- 10. DADOS DE EXEMPLO REALISTAS (Escalas, Oração Sigilosa, Visitantes, Kids)
-- ============================================================================
insert into public.escalas (titulo_culto, data_hora, ministerio, voluntario_nome, status) values
('Domingo de Celebração', 'Domingo • 18:00', 'Louvor & Adoração', 'Larissa Liz', 'confirmado'),
('Domingo de Celebração', 'Domingo • 18:00', 'Mídia & Transmissão', 'Matheus Barbosa', 'confirmado'),
('Domingo de Celebração', 'Domingo • 18:00', 'IBPM Kids', 'Patrícia Lima', 'pendente'),
('Quarta Profética', 'Quarta • 19:30', 'Recepção & Acolhimento', 'Ana Paula Ferreira', 'pendente');

insert into public.pedidos_oracao (autor, pedido, privado, orando_count) values
('Ana Paula Ferreira', '[Saúde] Peço oração pela recuperação completa da minha mãe esta semana.', false, 7),
('Lucas Oliveira', '[Gratidão] Agradeço a Deus pela porta de emprego aberta!', false, 12),
('Irmã Maria (Sigilo)', '[Família] Pastor, peço oração em sigilo pela restauração do meu casamento.', true, 0);

insert into public.visitantes (nome, whatsapp, como_conheceu) values
('Rafael Mendes', '21991234567', 'Convite de um amigo do trabalho'),
('Juliana Costa', '21992345678', 'Assistiu a Quarta Profética no YouTube');

insert into public.checkin_kids (codigo_seguranca, nome_crianca, turma, responsavel_nome, responsavel_whatsapp, alergias) values
('CR-4821', 'Davi Lucas (5 anos)', 'Maternal (3 a 5 anos)', 'Ana Paula Ferreira', '21988445566', 'Nenhuma alergia'),
('CR-7390', 'Sofia Vitória (8 anos)', 'Primários (6 a 8 anos)', 'Carla Souza', '21964314263', 'Intolerância à lactose');
