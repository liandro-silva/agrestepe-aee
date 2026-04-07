# Agreste PE — Educação Especial

Dashboard de inteligência de mercado para escolas com AEE no Agreste pernambucano.  
Stack: **Next.js 14** + **Supabase** (PostgreSQL) + **Vercel**

---

## Setup completo (primeira vez)

### 1. Criar projeto no Supabase
1. Acesse [supabase.com](https://supabase.com) → "New project"
2. Vá em **Settings → API** e copie:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role secret` → `SUPABASE_SERVICE_ROLE_KEY`

### 2. Criar tabelas no Supabase
1. No Supabase → **SQL Editor** → cole `scripts/migration.sql` → Run

### 3. Variáveis de ambiente
```bash
cp .env.example .env.local
# Edite com suas chaves
```

### 4. Instalar e popular
```bash
npm install
node scripts/seed.mjs
```

### 5. Rodar
```bash
npm run dev
```

---

## Deploy na Vercel

```bash
npm i -g vercel && vercel
# Adicione as 3 env vars do Supabase quando solicitado
```

Ou via GitHub: importe o repo na Vercel e adicione as env vars em Settings.

---

## Atualização anual do Censo

```bash
npm install unzipper csv-parse   # só na primeira vez
node scripts/update-censo.mjs --ano=2025
```

Após isso, redeploy na Vercel (automático se estiver conectado ao GitHub).

---

Bloom Health · Inteligência de Mercado
