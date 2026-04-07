-- Run this SQL in your Supabase SQL Editor to set up the database

-- 1. Municipalities table
CREATE TABLE IF NOT EXISTS municipios (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  codigo_ibge TEXT UNIQUE NOT NULL,
  slug_qedu TEXT NOT NULL,
  regiao TEXT NOT NULL CHECK (regiao IN ('central', 'meridional', 'setentrional')),
  populacao INTEGER,
  prioridade TEXT NOT NULL CHECK (prioridade IN ('alto', 'medio', 'baixo')),
  destaque TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Censo data table (one row per municipality per year)
CREATE TABLE IF NOT EXISTS censo_escolas (
  id SERIAL PRIMARY KEY,
  municipio_id INTEGER REFERENCES municipios(id) ON DELETE CASCADE,
  ano INTEGER NOT NULL,
  total_escolas INTEGER DEFAULT 0,
  total_alunos_aee INTEGER DEFAULT 0,
  escolas_com_srm INTEGER DEFAULT 0,
  escolas_municipais INTEGER DEFAULT 0,
  escolas_estaduais INTEGER DEFAULT 0,
  escolas_federais INTEGER DEFAULT 0,
  escolas_privadas INTEGER DEFAULT 0,
  escolas_urbanas INTEGER DEFAULT 0,
  escolas_rurais INTEGER DEFAULT 0,
  alunos_tea INTEGER DEFAULT 0,
  alunos_di INTEGER DEFAULT 0,
  alunos_fisica INTEGER DEFAULT 0,
  alunos_outros INTEGER DEFAULT 0,
  fonte TEXT DEFAULT 'INEP/Censo Escolar',
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(municipio_id, ano)
);

-- 3. Enable Row Level Security (read-only for anon)
ALTER TABLE municipios ENABLE ROW LEVEL SECURITY;
ALTER TABLE censo_escolas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read municipios" ON municipios FOR SELECT USING (true);
CREATE POLICY "Public read censo" ON censo_escolas FOR SELECT USING (true);

-- 4. Indexes for performance
CREATE INDEX IF NOT EXISTS idx_censo_municipio_ano ON censo_escolas(municipio_id, ano);
CREATE INDEX IF NOT EXISTS idx_municipios_ibge ON municipios(codigo_ibge);
CREATE INDEX IF NOT EXISTS idx_municipios_regiao ON municipios(regiao);
