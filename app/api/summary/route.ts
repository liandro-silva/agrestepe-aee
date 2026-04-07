import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const ano = parseInt(searchParams.get('ano') || '2024')

  const { data, error } = await supabase
    .from('censo_escolas')
    .select('*, municipio:municipios(regiao, prioridade)')
    .eq('ano', ano)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const rows = data || []
  const summary = {
    ano,
    total_municipios: rows.length,
    total_escolas: rows.reduce((s, r) => s + (r.total_escolas || 0), 0),
    total_alunos: rows.reduce((s, r) => s + (r.total_alunos_aee || 0), 0),
    total_srm: rows.reduce((s, r) => s + (r.escolas_com_srm || 0), 0),
    escolas_municipais: rows.reduce((s, r) => s + (r.escolas_municipais || 0), 0),
    escolas_estaduais: rows.reduce((s, r) => s + (r.escolas_estaduais || 0), 0),
    escolas_privadas: rows.reduce((s, r) => s + (r.escolas_privadas || 0), 0),
    escolas_urbanas: rows.reduce((s, r) => s + (r.escolas_urbanas || 0), 0),
    escolas_rurais: rows.reduce((s, r) => s + (r.escolas_rurais || 0), 0),
    alunos_tea: rows.reduce((s, r) => s + (r.alunos_tea || 0), 0),
    alunos_di: rows.reduce((s, r) => s + (r.alunos_di || 0), 0),
    alunos_fisica: rows.reduce((s, r) => s + (r.alunos_fisica || 0), 0),
    alunos_outros: rows.reduce((s, r) => s + (r.alunos_outros || 0), 0),
    por_regiao: {
      central: rows.filter(r => r.municipio?.regiao === 'central').reduce((s, r) => s + (r.total_escolas || 0), 0),
      meridional: rows.filter(r => r.municipio?.regiao === 'meridional').reduce((s, r) => s + (r.total_escolas || 0), 0),
      setentrional: rows.filter(r => r.municipio?.regiao === 'setentrional').reduce((s, r) => s + (r.total_escolas || 0), 0),
    }
  }

  return NextResponse.json(summary, {
    headers: { 'Cache-Control': 's-maxage=3600, stale-while-revalidate=86400' }
  })
}
