import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  const { data, error } = await supabase
    .from('censo_escolas')
    .select('ano')
    .order('ano', { ascending: false })

  if (error) {
    return NextResponse.json({ anos: [2024] }, { status: 200 })
  }

  const anos = [...new Set((data || []).map(r => r.ano))]
  return NextResponse.json({ anos }, {
    headers: { 'Cache-Control': 's-maxage=86400' }
  })
}
