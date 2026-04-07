#!/usr/bin/env node
/**
 * ANNUAL CENSO UPDATE SCRIPT
 * Run once per year after INEP releases new Censo Escolar data
 *
 * Usage: node scripts/update-censo.mjs --ano=2025
 *
 * What it does:
 *   1. Downloads the official INEP microdata ZIP for the given year
 *   2. Extracts and parses the school-level CSV
 *   3. Filters for Pernambuco (CO_UF = 26) + Agreste municipalities
 *   4. Aggregates data per municipality
 *   5. Upserts into Supabase
 *
 * Requires:
 *   npm install unzipper csv-parse  (only needed for this script)
 *   NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY env vars
 */

import { createClient } from '@supabase/supabase-js'
import { createWriteStream, createReadStream } from 'fs'
import { mkdir, rm } from 'fs/promises'
import { pipeline } from 'stream/promises'
import path from 'path'
import os from 'os'
import { getSupabaseEnv } from './load-env.mjs'
import { MUNICIPIOS_AGRESTE } from '../lib/constants.js'

// Parse CLI args
const args = Object.fromEntries(
  process.argv.slice(2).map(a => a.replace('--', '').split('='))
)
const ANO = parseInt(args.ano || new Date().getFullYear())

console.log(`\n🏫 Agreste PE — Censo Escolar Update Script`)
console.log(`📅 Target year: ${ANO}`)
console.log(`─────────────────────────────────────────\n`)

const AGRESTE_IBGE = MUNICIPIOS_AGRESTE.map(m => m.codigo_ibge)

const { supabaseUrl, serviceKey } = getSupabaseEnv()

const supabase = createClient(supabaseUrl, serviceKey)

function getInepMicrodataUrls(ano) {
  return [
    // Current pattern linked by the official INEP microdados page.
    `https://download.inep.gov.br/dados_abertos/microdados_censo_escolar_${ano}.zip`,
    // 2025 is published with a trailing underscore in the official catalog link.
    `https://download.inep.gov.br/dados_abertos/microdados_censo_escolar_${ano}_.zip`,
    // Legacy pattern kept as fallback for older years or catalog changes.
    `https://download.inep.gov.br/microdados/microdados_educacao_basica_${ano}.zip`,
  ]
}

async function downloadFile(url, destPath) {
  console.log(`⬇️  Downloading: ${url}`)
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status} — ${url}`)
  await pipeline(res.body, createWriteStream(destPath))
  console.log(`✅ Downloaded to ${destPath}`)
}

async function downloadFirstAvailable(urls, destPath) {
  const errors = []

  for (const url of urls) {
    try {
      await downloadFile(url, destPath)
      return url
    } catch (error) {
      errors.push(error.message)
    }
  }

  throw new Error(errors.join('\n'))
}

async function run() {
  // Check if unzipper and csv-parse are available
  let unzipper, csvParse
  try {
    unzipper = (await import('unzipper')).default
    const { parse } = await import('csv-parse')
    csvParse = parse
  } catch {
    console.error('❌ Missing dependencies. Run: npm install unzipper csv-parse')
    console.log('\n💡 Alternative: manually download the INEP microdata and use --local flag')
    process.exit(1)
  }

  const tmpDir = path.join(os.tmpdir(), `censo-${ANO}`)
  await mkdir(tmpDir, { recursive: true })

  const zipPath = path.join(tmpDir, `censo_${ANO}.zip`)
  const candidateUrls = getInepMicrodataUrls(ANO)

  try {
    const downloadedFrom = await downloadFirstAvailable(candidateUrls, zipPath)
    console.log(`🔗 Source URL: ${downloadedFrom}`)
  } catch (e) {
    console.error(`❌ Download failed: ${e.message}`)
    console.log(`\n💡 Manual alternative:`)
    console.log(`   1. Download from: https://www.gov.br/inep/pt-br/acesso-a-informacao/dados-abertos/microdados/censo-escolar`)
    console.log(`   2. Save as: ${zipPath}`)
    console.log(`   3. Re-run this script`)
    process.exit(1)
  }

  console.log('\n📦 Extracting ZIP...')
  const extractDir = path.join(tmpDir, 'extracted')
  await mkdir(extractDir, { recursive: true })

  await new Promise((resolve, reject) => {
    createReadStream(zipPath)
      .pipe(unzipper.Extract({ path: extractDir }))
      .on('close', resolve)
      .on('error', reject)
  })

  // Find the school CSV (usually named ESCOLAS.CSV or escolas.csv)
  const { glob } = await import('glob')
  const csvFiles = await glob(`${extractDir}/**/{ESCOLAS,escolas}.{csv,CSV}`)

  if (!csvFiles.length) {
    console.error('❌ Could not find ESCOLAS.csv in the ZIP')
    process.exit(1)
  }

  const escolasCSV = csvFiles[0]
  console.log(`📄 Found: ${path.basename(escolasCSV)}`)

  // Aggregate data per municipality
  const aggregated = {}

  await new Promise((resolve, reject) => {
    const parser = csvParse({ delimiter: ';', columns: true, bom: true })

    createReadStream(escolasCSV)
      .pipe(parser)
      .on('data', (row) => {
        // Filter: Pernambuco (CO_UF = 26) + in Agreste
        if (row.CO_UF !== '26') return
        const ibge = row.CO_MUNICIPIO
        if (!AGRESTE_IBGE.includes(ibge)) return

        // Only active schools with AEE
        const temAEE = row.IN_AEE === '1' || row.QT_MAT_ESP > 0
        if (!temAEE) return

        if (!aggregated[ibge]) {
          aggregated[ibge] = {
            municipio_ibge: ibge,
            ano: ANO,
            total_escolas: 0,
            total_alunos_aee: 0,
            escolas_com_srm: 0,
            escolas_municipais: 0,
            escolas_estaduais: 0,
            escolas_federais: 0,
            escolas_privadas: 0,
            escolas_urbanas: 0,
            escolas_rurais: 0,
            alunos_tea: 0,
            alunos_di: 0,
            alunos_fisica: 0,
            alunos_outros: 0,
          }
        }

        const m = aggregated[ibge]
        m.total_escolas++
        m.total_alunos_aee += parseInt(row.QT_MAT_ESP || 0)
        if (row.IN_SALA_ATENDIMENTO_ESPECIAL === '1') m.escolas_com_srm++

        // Network type (CO_DEPENDENCIA: 1=federal, 2=estadual, 3=municipal, 4=privada)
        const dep = row.CO_DEPENDENCIA
        if (dep === '1') m.escolas_federais++
        else if (dep === '2') m.escolas_estaduais++
        else if (dep === '3') m.escolas_municipais++
        else if (dep === '4') m.escolas_privadas++

        // Location (CO_LOCALIZACAO: 1=urbana, 2=rural)
        if (row.CO_LOCALIZACAO === '1') m.escolas_urbanas++
        else m.escolas_rurais++

        // Disability types
        m.alunos_tea += parseInt(row.QT_MAT_ESP_TGD || 0)
        m.alunos_di += parseInt(row.QT_MAT_ESP_DEF_INTELECTUAL || 0)
        m.alunos_fisica += parseInt(row.QT_MAT_ESP_DEF_FISICA || 0)

        const outros =
          parseInt(row.QT_MAT_ESP || 0) -
          parseInt(row.QT_MAT_ESP_TGD || 0) -
          parseInt(row.QT_MAT_ESP_DEF_INTELECTUAL || 0) -
          parseInt(row.QT_MAT_ESP_DEF_FISICA || 0)
        m.alunos_outros += Math.max(0, outros)
      })
      .on('end', resolve)
      .on('error', reject)
  })

  const rows = Object.values(aggregated)
  console.log(`\n📊 Aggregated data for ${rows.length} municipalities`)

  if (!rows.length) {
    console.error('❌ No data found for Agreste municipalities. Check CSV column names.')
    process.exit(1)
  }

  // Get municipio IDs from Supabase
  const { data: muns } = await supabase
    .from('municipios')
    .select('id, codigo_ibge')

  const ibgeToId = Object.fromEntries(muns.map(m => [m.codigo_ibge, m.id]))

  const censoRows = rows
    .filter(r => ibgeToId[r.municipio_ibge])
    .map(({ municipio_ibge, ...rest }) => ({
      municipio_id: ibgeToId[municipio_ibge],
      fonte: `INEP/Censo Escolar ${ANO}`,
      ...rest,
    }))

  console.log(`\n⬆️  Upserting ${censoRows.length} rows to Supabase...`)

  const { error } = await supabase
    .from('censo_escolas')
    .upsert(censoRows, { onConflict: 'municipio_id,ano' })

  if (error) {
    console.error('❌ Supabase upsert error:', error.message)
    process.exit(1)
  }

  // Cleanup
  await rm(tmpDir, { recursive: true, force: true })

  console.log(`\n✅ Done! ${censoRows.length} municipalities updated for ${ANO}`)
  console.log(`🔗 Redeploy your Vercel app and the new data will appear automatically\n`)
}

run().catch(e => {
  console.error('Fatal error:', e)
  process.exit(1)
})
