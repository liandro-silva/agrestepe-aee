import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const ano = parseInt(searchParams.get('ano') || '2024')
  const regiao = searchParams.get('regiao') || ''
  const prioridade = searchParams.get('prioridade') || ''
  const rede = searchParams.get('rede') || ''
  const localizacao = searchParams.get('localizacao') || ''

  let query = supabase
    .from('municipios')
    .select(`
      *,
      censo:censo_escolas!inner(
        id, ano, total_escolas, total_alunos_aee, escolas_com_srm,
        escolas_municipais, escolas_estaduais, escolas_federais, escolas_privadas,
        escolas_urbanas, escolas_rurais,
        alunos_tea, alunos_di, alunos_fisica, alunos_outros, fonte
      )
    `)
    .eq('censo.ano', ano)
    .order('nome')

  if (regiao) query = query.eq('regiao', regiao)
  if (prioridade) query = query.eq('prioridade', prioridade)

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  let result = (data || []).map(m => ({
    ...m,
    censo: Array.isArray(m.censo) ? m.censo[0] : m.censo,
  }))

  // Filter by rede (network type) post-query since it's a derived filter
  if (rede === 'municipal') result = result.filter(m => (m.censo?.escolas_municipais || 0) > 0)
  if (rede === 'estadual') result = result.filter(m => (m.censo?.escolas_estaduais || 0) > 0)
  if (rede === 'privada') result = result.filter(m => (m.censo?.escolas_privadas || 0) > 0)

  if (localizacao === 'urbana') result = result.filter(m => (m.censo?.escolas_urbanas || 0) > 0)
  if (localizacao === 'rural') result = result.filter(m => (m.censo?.escolas_rurais || 0) > 0)

  return NextResponse.json(result, {
    headers: { 'Cache-Control': 's-maxage=3600, stale-while-revalidate=86400' }
  })
}
