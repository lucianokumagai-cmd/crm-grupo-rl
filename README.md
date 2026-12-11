# CRM Grupo RL

CRM da RL Ambiental (licenciamento ambiental) e da Geomapa (georreferenciamento).

- **Painel:** resumo do funil das duas empresas e licenças a vencer.
- **Funil:** kanban por empresa (Contato → Visita → Proposta → Fechado ganho/perdido).
- **Clientes:** cadastro único do grupo, com histórico de contatos.
- **Licenças:** pós-venda com data de vencimento e filtros de 30/60/90 dias.
- **Usuários:** a Diretoria cria acessos e define cargos (até 15).

Valores monetários só aparecem para Diretoria, Supervisão e Analista A. O bloqueio é feito no banco (RLS do Supabase), na tabela `negocio_valores`.

## Stack

Next.js 16 (App Router) + Supabase (Postgres, Auth, RLS) + Vercel.

## Rodar localmente

```bash
cp .env.example .env.local   # preencha SUPABASE_SERVICE_ROLE_KEY
npm install
npm run dev
```

## Publicar na Vercel

1. Importe este repositório em https://vercel.com/new.
2. Em *Environment Variables*, adicione as três variáveis do `.env.example`.
   A `SUPABASE_SERVICE_ROLE_KEY` fica em Supabase > Project Settings > API Keys (chave secreta).
3. Deploy. No primeiro acesso, a tela de login pede para criar a conta da Diretoria.
4. No Supabase, em Authentication > URL Configuration, coloque o endereço da Vercel em *Site URL*.

## Banco de dados

As migrações ficam em `supabase/migrations/` e já foram aplicadas no projeto Supabase "CRM Grupo RL".
