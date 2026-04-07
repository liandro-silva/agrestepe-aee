#!/usr/bin/env node
/**
 * SEED SCRIPT — Run once after creating the Supabase tables
 * Usage: node scripts/seed.mjs
 *
 * Requires environment variables:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 */

import { createClient } from '@supabase/supabase-js'
import { MUNICIPIOS_AGRESTE, CENSO_SEED_2024 } from '../lib/constants.js'
import { getSupabaseEnv } from './load-env.mjs'

function findDuplicates(rows, field) {
  const counts = new Map()

  for (const row of rows) {
    const value = row[field]
    counts.set(value, (counts.get(value) || 0) + 1)
  }

  return [...counts.entries()]
    .filter(([, count]) => count > 1)
    .map(([value]) => value)
}

function validateSeedData() {
  const duplicateIbge = findDuplicates(MUNICIPIOS_AGRESTE, 'codigo_ibge')
  const duplicateSlugs = findDuplicates(MUNICIPIOS_AGRESTE, 'slug_qedu')
  const duplicateCensoRows = findDuplicates(
    CENSO_SEED_2024.map(row => ({ key: `${row.municipio_ibge}:${row.ano}` })),
    'key'
  )

  if (!duplicateIbge.length && !duplicateSlugs.length && !duplicateCensoRows.length) return

  console.error('❌ Invalid seed data in MUNICIPIOS_AGRESTE')

  if (duplicateIbge.length) {
    console.error(`   Duplicate codigo_ibge: ${duplicateIbge.join(', ')}`)
  }

  if (duplicateSlugs.length) {
    console.error(`   Duplicate slug_qedu: ${duplicateSlugs.join(', ')}`)
  }

  if (duplicateCensoRows.length) {
    console.error(`   Duplicate censo keys (municipio_ibge:ano): ${duplicateCensoRows.join(', ')}`)
  }

  process.exit(1)
}

const { supabaseUrl, serviceKey } = getSupabaseEnv()

const supabase = createClient(supabaseUrl, serviceKey)

function explainSupabaseError(step, error, tableName) {
  const message = error?.message || 'Unknown Supabase error'

  console.error(`❌ Error ${step}:`, message)

  if (message.includes(`Could not find the table 'public.${tableName}'`)) {
    console.error('')
    console.error('💡 The database tables have not been created in this Supabase project yet.')
    console.error('   Run the SQL from scripts/migration.sql in the Supabase SQL Editor, then retry:')
    console.error('   1. Open Supabase -> SQL Editor')
    console.error('   2. Paste scripts/migration.sql')
    console.error('   3. Click Run')
  }

  process.exit(1)
}

async function seed() {
  validateSeedData()
  console.log('🌱 Seeding municipalities...')

  const { error: mErr } = await supabase
    .from('municipios')
    .upsert(MUNICIPIOS_AGRESTE, { onConflict: 'codigo_ibge' })

  if (mErr) {
    explainSupabaseError('seeding municipios', mErr, 'municipios')
  }

  const { data: municipios, error: selectErr } = await supabase
    .from('municipios')
    .select('id, codigo_ibge')
    .in('codigo_ibge', MUNICIPIOS_AGRESTE.map(m => m.codigo_ibge))

  if (selectErr) {
    explainSupabaseError('fetching seeded municipios', selectErr, 'municipios')
  }

  console.log(`✅ ${municipios.length} municipalities seeded`)

  // Build ibge → id map
  const ibgeToId = Object.fromEntries(municipios.map(m => [m.codigo_ibge, m.id]))

  console.log('📊 Seeding censo 2024 data...')

  const censoRows = CENSO_SEED_2024
    .filter(row => ibgeToId[row.municipio_ibge])
    .map(({ municipio_ibge, ...rest }) => ({
      municipio_id: ibgeToId[municipio_ibge],
      ...rest,
    }))

  const { error: cErr } = await supabase
    .from('censo_escolas')
    .upsert(censoRows, { onConflict: 'municipio_id,ano' })

  if (cErr) {
    explainSupabaseError('seeding censo', cErr, 'censo_escolas')
  }

  console.log(`✅ ${censoRows.length} censo records seeded`)
  console.log('🎉 Seed complete!')
}

seed()
