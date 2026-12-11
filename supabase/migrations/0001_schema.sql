-- CRM Grupo RL: schema inicial
-- Empresas: RL Ambiental (rl) e Geomapa (geomapa)

create type public.empresa as enum ('rl', 'geomapa');
create type public.cargo as enum ('diretoria', 'supervisao', 'analista_a', 'analista_b', 'assistente');
create type public.etapa as enum ('contato', 'visita', 'proposta', 'ganho', 'perdido');

-- Perfis de usuário ---------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null default '',
  email text not null default '',
  cargo public.cargo not null default 'assistente',
  ativo boolean not null default false,
  created_at timestamptz not null default now()
);

-- O primeiro usuário criado vira Diretoria e já fica ativo.
-- Os demais são criados pela Diretoria na tela de Usuários.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  primeiro boolean;
begin
  select not exists (select 1 from public.profiles) into primeiro;
  insert into public.profiles (id, nome, email, cargo, ativo)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nome', split_part(new.email, '@', 1)),
    new.email,
    case when primeiro then 'diretoria'::public.cargo else 'assistente'::public.cargo end,
    primeiro
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Funções auxiliares de permissão -------------------------------------------
create or replace function public.usuario_ativo()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and ativo);
$$;

-- Acesso a valores monetários: Diretoria, Supervisão e Analista A
create or replace function public.ve_valores()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and ativo
      and cargo in ('diretoria', 'supervisao', 'analista_a')
  );
$$;

create or replace function public.is_diretoria()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and ativo and cargo = 'diretoria'
  );
$$;

-- Usado pela tela de login para permitir criar o primeiro usuário
create or replace function public.precisa_configuracao()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (select 1 from public.profiles);
$$;
grant execute on function public.precisa_configuracao() to anon, authenticated;

-- Clientes (compartilhados entre as duas empresas) ---------------------------
create table public.clientes (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  tipo text not null default 'PJ' check (tipo in ('PF', 'PJ')),
  documento text,
  contato_nome text,
  email text,
  telefone text,
  cidade text,
  uf text,
  observacoes text,
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index clientes_nome_idx on public.clientes (lower(nome));

-- Negócios (funil) -----------------------------------------------------------
create table public.negocios (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes (id) on delete cascade,
  empresa public.empresa not null,
  titulo text not null,
  servico text,
  etapa public.etapa not null default 'contato',
  responsavel_id uuid references public.profiles (id) on delete set null default auth.uid(),
  previsao_fechamento date,
  data_fechamento date,
  motivo_perda text,
  observacoes text,
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index negocios_cliente_idx on public.negocios (cliente_id);
create index negocios_empresa_etapa_idx on public.negocios (empresa, etapa);
create index negocios_responsavel_idx on public.negocios (responsavel_id);

-- Valores ficam numa tabela separada, visível só para quem tem acesso a valores
create table public.negocio_valores (
  negocio_id uuid primary key references public.negocios (id) on delete cascade,
  valor numeric(14, 2) not null default 0,
  updated_at timestamptz not null default now()
);

-- Histórico de interações ----------------------------------------------------
create table public.interacoes (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid references public.negocios (id) on delete cascade,
  cliente_id uuid not null references public.clientes (id) on delete cascade,
  autor_id uuid references public.profiles (id) on delete set null default auth.uid(),
  texto text not null,
  created_at timestamptz not null default now()
);
create index interacoes_negocio_idx on public.interacoes (negocio_id);
create index interacoes_cliente_idx on public.interacoes (cliente_id);
create index interacoes_autor_idx on public.interacoes (autor_id);

-- Licenças (pós-venda) -------------------------------------------------------
create table public.licencas (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes (id) on delete cascade,
  negocio_id uuid references public.negocios (id) on delete set null,
  empresa public.empresa not null default 'rl',
  tipo text not null,
  numero text,
  orgao text,
  processo text,
  empreendimento text,
  data_emissao date,
  data_vencimento date not null,
  responsavel_id uuid references public.profiles (id) on delete set null default auth.uid(),
  observacoes text,
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index licencas_vencimento_idx on public.licencas (data_vencimento);
create index licencas_cliente_idx on public.licencas (cliente_id);
create index licencas_negocio_idx on public.licencas (negocio_id);
create index licencas_responsavel_idx on public.licencas (responsavel_id);
create index clientes_created_by_idx on public.clientes (created_by);
create index negocios_created_by_idx on public.negocios (created_by);
create index licencas_created_by_idx on public.licencas (created_by);

-- updated_at automático
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
create trigger clientes_updated before update on public.clientes for each row execute function public.set_updated_at();
create trigger negocios_updated before update on public.negocios for each row execute function public.set_updated_at();
create trigger licencas_updated before update on public.licencas for each row execute function public.set_updated_at();
create trigger negocio_valores_updated before update on public.negocio_valores for each row execute function public.set_updated_at();

-- Segurança (RLS) ------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.clientes enable row level security;
alter table public.negocios enable row level security;
alter table public.negocio_valores enable row level security;
alter table public.interacoes enable row level security;
alter table public.licencas enable row level security;

-- Perfis: usuários ativos veem todos; cada um edita o próprio nome; Diretoria edita tudo
create policy "perfis visiveis" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.usuario_ativo()));
create policy "diretoria edita perfis" on public.profiles for update to authenticated
  using ((select public.is_diretoria())) with check ((select public.is_diretoria()));

-- Impede que um usuário comum mude o próprio cargo ou se ative
create or replace function public.protege_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (new.cargo is distinct from old.cargo or new.ativo is distinct from old.ativo)
     and not public.is_diretoria()
     and (select auth.uid()) is not null then
    raise exception 'Somente a Diretoria pode alterar cargo ou status';
  end if;
  return new;
end;
$$;
create trigger profiles_protege before update on public.profiles for each row execute function public.protege_perfil();

-- Clientes, negócios, interações e licenças: todos os usuários ativos
create policy "ativos leem clientes" on public.clientes for select to authenticated using ((select public.usuario_ativo()));
create policy "ativos criam clientes" on public.clientes for insert to authenticated with check ((select public.usuario_ativo()));
create policy "ativos editam clientes" on public.clientes for update to authenticated using ((select public.usuario_ativo())) with check ((select public.usuario_ativo()));
create policy "diretoria exclui clientes" on public.clientes for delete to authenticated using ((select public.is_diretoria()));

create policy "ativos leem negocios" on public.negocios for select to authenticated using ((select public.usuario_ativo()));
create policy "ativos criam negocios" on public.negocios for insert to authenticated with check ((select public.usuario_ativo()));
create policy "ativos editam negocios" on public.negocios for update to authenticated using ((select public.usuario_ativo())) with check ((select public.usuario_ativo()));
create policy "diretoria exclui negocios" on public.negocios for delete to authenticated using ((select public.is_diretoria()));

create policy "ativos leem interacoes" on public.interacoes for select to authenticated using ((select public.usuario_ativo()));
create policy "ativos criam interacoes" on public.interacoes for insert to authenticated with check ((select public.usuario_ativo()) and autor_id = (select auth.uid()));
create policy "autor exclui interacao" on public.interacoes for delete to authenticated using (autor_id = (select auth.uid()) or (select public.is_diretoria()));

create policy "ativos leem licencas" on public.licencas for select to authenticated using ((select public.usuario_ativo()));
create policy "ativos criam licencas" on public.licencas for insert to authenticated with check ((select public.usuario_ativo()));
create policy "ativos editam licencas" on public.licencas for update to authenticated using ((select public.usuario_ativo())) with check ((select public.usuario_ativo()));
create policy "diretoria exclui licencas" on public.licencas for delete to authenticated using ((select public.is_diretoria()));

-- Valores: somente Diretoria, Supervisão e Analista A
create policy "valores leitura restrita" on public.negocio_valores for select to authenticated using ((select public.ve_valores()));
create policy "valores insercao restrita" on public.negocio_valores for insert to authenticated with check ((select public.ve_valores()));
create policy "valores edicao restrita" on public.negocio_valores for update to authenticated using ((select public.ve_valores())) with check ((select public.ve_valores()));
create policy "valores exclusao restrita" on public.negocio_valores for delete to authenticated using ((select public.ve_valores()));

revoke execute on function public.handle_new_user() from anon, authenticated, public;
revoke execute on function public.protege_perfil() from anon, authenticated, public;
