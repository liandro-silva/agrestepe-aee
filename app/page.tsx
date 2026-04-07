'use client'
import { useState, useEffect, useMemo, useCallback } from 'react'
import {
  Search, ExternalLink, TrendingUp, School, Users, MapPin,
  ChevronUp, ChevronDown, Filter, Target, RefreshCw, Building2,
  TreePine, Activity
} from 'lucide-react'
import type { MunicipioComCenso, SummaryStats } from '@/types'
import { REGIOES, PRIORIDADES } from '@/lib/constants'

const TOP_OPTIONS: (number | 'todos')[] = [3, 5, 10, 15, 20, 'todos']

// ─── Sub-components ────────────────────────────────────────────────────────

function MetricCard({ icon: Icon, label, value, sub, color, highlight = false }: {
  icon: React.ElementType, label: string, value: string | number, sub?: string, color: string, highlight?: boolean
}) {
  return (
    <div style={{
      background: highlight ? `${color}10` : 'var(--surface)',
      border: `0.5px solid ${highlight ? color + '50' : 'var(--border)'}`,
      borderRadius: 14, padding: '20px 22px',
      display: 'flex', flexDirection: 'column', gap: 10, transition: 'all 0.2s',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={16} color={color} />
        </div>
        <span style={{ fontSize: 11, color: 'var(--text2)', fontFamily: 'var(--font-dm-mono)', letterSpacing: '0.05em' }}>{label}</span>
      </div>
      <div>
        <div style={{ fontSize: 26, fontWeight: 800, color: highlight ? color : 'var(--text)', lineHeight: 1 }}>{value}</div>
        {sub && <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 5, fontFamily: 'var(--font-dm-mono)' }}>{sub}</div>}
      </div>
    </div>
  )
}

function SkeletonCard() {
  return (
    <div style={{ background: 'var(--surface)', border: '0.5px solid var(--border)', borderRadius: 14, padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="skeleton" style={{ height: 32, width: 32, borderRadius: 8 }} />
      <div className="skeleton" style={{ height: 14, width: '60%', borderRadius: 4 }} />
      <div className="skeleton" style={{ height: 26, width: '40%', borderRadius: 4 }} />
    </div>
  )
}

function PrioTag({ prio }: { prio: keyof typeof PRIORIDADES }) {
  const p = PRIORIDADES[prio]
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11,
      fontFamily: 'var(--font-dm-mono)', padding: '3px 9px', borderRadius: 99,
      background: `${p.cor}18`, color: p.cor, border: `0.5px solid ${p.cor}40`,
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: p.cor, display: 'inline-block' }} />
      {p.label}
    </span>
  )
}

function RegBadge({ reg }: { reg: keyof typeof REGIOES }) {
  const r = REGIOES[reg]
  return <span style={{ fontSize: 10, fontFamily: 'var(--font-dm-mono)', color: r.cor, opacity: 0.85 }}>{r.label.replace('Agreste ', '')}</span>
}

function MiniBar({ value, max }: { value: number, max: number }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{ fontFamily: 'var(--font-dm-mono)', fontSize: 13, minWidth: 28 }}>{value}</span>
      <div style={{ flex: 1, height: 4, borderRadius: 2, background: 'var(--border2)' }}>
        <div style={{ width: `${pct}%`, height: '100%', borderRadius: 2, background: 'var(--accent)', opacity: 0.8 }} />
      </div>
    </div>
  )
}

// ─── Main Page ──────────────────────────────────────────────────────────────

export default function HomePage() {
  const [municipios, setMunicipios] = useState<MunicipioComCenso[]>([])
  const [summary, setSummary] = useState<SummaryStats | null>(null)
  const [anosDisponiveis, setAnosDisponiveis] = useState<number[]>([2024])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  // Filters
  const [ano, setAno] = useState(2024)
  const [search, setSearch] = useState('')
  const [regiao, setRegiao] = useState('')
  const [prioridade, setPrioridade] = useState('')
  const [rede, setRede] = useState('')
  const [localizacao, setLocalizacao] = useState('')
  const [topN, setTopN] = useState<number | 'todos'>(10)
  const [sortCol, setSortCol] = useState<string>('total_escolas')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [showFilters, setShowFilters] = useState(false)

  // Fetch anos available
  useEffect(() => {
    fetch('/api/censo')
      .then(r => r.json())
      .then(d => { if (d.anos?.length) setAnosDisponiveis(d.anos) })
      .catch(() => {})
  }, [])

  // Fetch data
  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams({ ano: String(ano) })
      if (regiao) params.set('regiao', regiao)
      if (prioridade) params.set('prioridade', prioridade)
      if (rede) params.set('rede', rede)
      if (localizacao) params.set('localizacao', localizacao)

      const [mRes, sRes] = await Promise.all([
        fetch(`/api/municipios?${params}`),
        fetch(`/api/summary?ano=${ano}`),
      ])

      if (!mRes.ok || !sRes.ok) throw new Error('Erro ao carregar dados')

      const [mData, sData] = await Promise.all([mRes.json(), sRes.json()])
      setMunicipios(mData)
      setSummary(sData)
      setLastUpdated(new Date())
    } catch (e: any) {
      setError(e.message || 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }, [ano, regiao, prioridade, rede, localizacao])

  useEffect(() => { fetchData() }, [fetchData])

  // Client-side filtering + sorting
  const filtered = useMemo(() => {
    let r = municipios.filter(m =>
      m.nome.toLowerCase().includes(search.toLowerCase())
    )
    r = [...r].sort((a, b) => {
      const av = (sortCol in (a.censo || {}) ? (a.censo as any)?.[sortCol] : (a as any)[sortCol]) ?? 0
      const bv = (sortCol in (b.censo || {}) ? (b.censo as any)?.[sortCol] : (b as any)[sortCol]) ?? 0
      if (typeof av === 'string') return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av)
      return sortDir === 'asc' ? av - bv : bv - av
    })
    return r
  }, [municipios, search, sortCol, sortDir])

  const displayed = useMemo(() =>
    topN === 'todos' ? filtered : filtered.slice(0, topN),
    [filtered, topN]
  )

  const maxEsc = useMemo(() => Math.max(...filtered.map(m => m.censo?.total_escolas || 0), 1), [filtered])

  // Dynamic metrics from displayed slice
  const metrics = useMemo(() => ({
    municipios: displayed.length,
    escolas: displayed.reduce((s, m) => s + (m.censo?.total_escolas || 0), 0),
    alunos: displayed.reduce((s, m) => s + (m.censo?.total_alunos_aee || 0), 0),
    altos: displayed.filter(m => m.prioridade === 'alto').length,
    srm: displayed.reduce((s, m) => s + (m.censo?.escolas_com_srm || 0), 0),
  }), [displayed])

  const scopeLabel = useMemo(() => {
    const parts: string[] = []
    if (regiao) parts.push(REGIOES[regiao as keyof typeof REGIOES]?.label.replace('Agreste ', '') || regiao)
    if (prioridade) parts.push(`prioridade ${PRIORIDADES[prioridade as keyof typeof PRIORIDADES]?.label.toLowerCase()}`)
    if (rede) parts.push(rede)
    if (search) parts.push(`"${search}"`)
    const base = parts.length ? parts.join(' · ') : 'Agreste PE'
    return topN === 'todos' ? `${base} — todos (${filtered.length})` : `${base} — top ${topN}`
  }, [regiao, prioridade, rede, search, topN, filtered.length])

  function toggleSort(col: string) {
    setSortDir(d => sortCol === col ? (d === 'desc' ? 'asc' : 'desc') : 'desc')
    setSortCol(col)
  }

  const SortIcon = ({ col }: { col: string }) => {
    if (sortCol !== col) return <ChevronUp size={12} style={{ opacity: 0.2 }} />
    return sortDir === 'desc' ? <ChevronDown size={12} color="var(--accent)" /> : <ChevronUp size={12} color="var(--accent)" />
  }

  const cols = [
    { key: 'nome', label: 'Município', w: '20%' },
    { key: 'regiao', label: 'Sub-região', w: '14%' },
    { key: 'total_escolas', label: 'Escolas AEE', w: '18%' },
    { key: 'total_alunos_aee', label: 'Alunos', w: '12%' },
    { key: 'escolas_com_srm', label: 'c/ SRM', w: '10%' },
    { key: 'prioridade', label: 'Prioridade', w: '13%' },
    { key: null, label: 'QEdu', w: '13%' },
  ]

  const activeFilters = [regiao, prioridade, rede, localizacao].filter(Boolean).length

  return (
    <div style={{ minHeight: 'calc(100vh - 56px)', background: 'var(--bg)' }}>
      <div style={{ maxWidth: 1160, margin: '0 auto', padding: '36px 32px' }}>

        {/* Title + controls */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 34, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: 8 }}>
              Mapeamento de mercado<br />
              <span style={{ color: 'var(--accent)' }}>educação especial</span>
            </h1>
            <p style={{ fontSize: 13, color: 'var(--text2)', maxWidth: 480, lineHeight: 1.6 }}>
              Escolas com AEE nos municípios do Agreste pernambucano. Fonte: Censo Escolar INEP.
            </p>
          </div>

          {/* Year selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-dm-mono)' }}>ANO</span>
            <div style={{ display: 'flex', gap: 4 }}>
              {anosDisponiveis.map(a => (
                <button key={a} onClick={() => setAno(a)} style={{
                  height: 32, padding: '0 12px', borderRadius: 6, fontSize: 12,
                  fontFamily: 'var(--font-dm-mono)',
                  border: `0.5px solid ${ano === a ? 'var(--accent)' : 'var(--border2)'}`,
                  background: ano === a ? 'var(--accent)' : 'transparent',
                  color: ano === a ? '#0c0c0c' : 'var(--text3)',
                  fontWeight: ano === a ? 700 : 400, transition: 'all 0.12s',
                }}>{a}</button>
              ))}
            </div>
            <button onClick={fetchData} title="Atualizar" style={{
              width: 32, height: 32, borderRadius: 6, border: '0.5px solid var(--border2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: loading ? 'var(--accent)' : 'var(--text3)',
            }}>
              <RefreshCw size={13} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
            </button>
          </div>
        </div>

        {/* Scope pill */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 12px', borderRadius: 99, border: '0.5px solid var(--border2)', marginBottom: 16 }}>
          <Target size={12} color="var(--accent)" />
          <span style={{ fontSize: 12, fontFamily: 'var(--font-dm-mono)', color: 'var(--text2)' }}>{scopeLabel}</span>
        </div>

        {/* Error state */}
        {error && (
          <div style={{ background: '#f0604c18', border: '0.5px solid #f0604c50', borderRadius: 10, padding: '14px 18px', marginBottom: 20, fontSize: 13, color: 'var(--danger)' }}>
            ⚠️ {error} — verifique as variáveis de ambiente do Supabase.
          </div>
        )}

        {/* Metrics */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0,1fr))', gap: 10, marginBottom: 28 }}>
          {loading ? (
            Array(5).fill(0).map((_, i) => <SkeletonCard key={i} />)
          ) : (
            <>
              <MetricCard icon={MapPin} label="MUNICÍPIOS" value={metrics.municipios} sub="no escopo" color="#d4f04c" />
              <MetricCard icon={School} label="ESCOLAS AEE" value={metrics.escolas.toLocaleString('pt-BR')} sub={`Censo INEP ${ano}`} color="#4c8ef0" highlight />
              <MetricCard icon={Users} label="ALUNOS INCLUÍDOS" value={`~${metrics.alunos.toLocaleString('pt-BR')}`} sub="matrículas estimadas" color="#4cf094" />
              <MetricCard icon={Activity} label="COM SRM" value={metrics.srm} sub="salas de recursos" color="#f0c14c" />
              <MetricCard icon={TrendingUp} label="ALTA PRIORIDADE" value={metrics.altos} sub={`de ${metrics.municipios} no escopo`} color="#f0604c" />
            </>
          )}
        </div>

        {/* Deficiency breakdown */}
        {summary && !loading && (
          <div style={{ background: 'var(--surface)', border: '0.5px solid var(--border)', borderRadius: 14, padding: '18px 22px', marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontFamily: 'var(--font-dm-mono)', color: 'var(--text3)', letterSpacing: '0.06em', marginBottom: 14 }}>PERFIL DE DEFICIÊNCIAS — {ano}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 16 }}>
              {[
                { label: 'TEA (Autismo)', value: summary.alunos_tea, color: '#f0c14c' },
                { label: 'Deficiência Intelectual', value: summary.alunos_di, color: '#4c8ef0' },
                { label: 'Def. Física', value: summary.alunos_fisica, color: '#4cf094' },
                { label: 'Outras', value: summary.alunos_outros, color: '#8a8680' },
              ].map(({ label, value, color }) => {
                const total = summary.alunos_tea + summary.alunos_di + summary.alunos_fisica + summary.alunos_outros
                const pct = total > 0 ? Math.round((value / total) * 100) : 0
                return (
                  <div key={label}>
                    <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-dm-mono)', marginBottom: 6 }}>{label}</div>
                    <div style={{ fontSize: 20, fontWeight: 700, color, marginBottom: 6 }}>{value.toLocaleString('pt-BR')}</div>
                    <div style={{ height: 3, borderRadius: 2, background: 'var(--border2)' }}>
                      <div style={{ width: `${pct}%`, height: '100%', borderRadius: 2, background: color }} />
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'var(--font-dm-mono)', marginTop: 4 }}>{pct}% do total</div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Rede + localização breakdown */}
        {summary && !loading && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
            <div style={{ background: 'var(--surface)', border: '0.5px solid var(--border)', borderRadius: 14, padding: '18px 22px' }}>
              <div style={{ fontSize: 11, fontFamily: 'var(--font-dm-mono)', color: 'var(--text3)', letterSpacing: '0.06em', marginBottom: 14 }}>
                <Building2 size={11} style={{ display: 'inline', marginRight: 6 }} />REDE DE ENSINO
              </div>
              {[
                { label: 'Municipal', value: summary.escolas_municipais, color: '#4c8ef0' },
                { label: 'Estadual', value: summary.escolas_estaduais, color: '#d4f04c' },
                { label: 'Privada', value: summary.escolas_privadas, color: '#8a8680' },
              ].map(({ label, value, color }) => {
                const total = summary.escolas_municipais + summary.escolas_estaduais + summary.escolas_privadas
                const pct = total > 0 ? Math.round((value / total) * 100) : 0
                return (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <span style={{ fontSize: 12, color: 'var(--text2)', width: 72 }}>{label}</span>
                    <div style={{ flex: 1, height: 4, borderRadius: 2, background: 'var(--border2)' }}>
                      <div style={{ width: `${pct}%`, height: '100%', borderRadius: 2, background: color }} />
                    </div>
                    <span style={{ fontSize: 12, fontFamily: 'var(--font-dm-mono)', color: 'var(--text3)', minWidth: 32, textAlign: 'right' }}>{value}</span>
                  </div>
                )
              })}
            </div>

            <div style={{ background: 'var(--surface)', border: '0.5px solid var(--border)', borderRadius: 14, padding: '18px 22px' }}>
              <div style={{ fontSize: 11, fontFamily: 'var(--font-dm-mono)', color: 'var(--text3)', letterSpacing: '0.06em', marginBottom: 14 }}>
                <TreePine size={11} style={{ display: 'inline', marginRight: 6 }} />LOCALIZAÇÃO
              </div>
              {[
                { label: 'Urbana', value: summary.escolas_urbanas, color: '#4c8ef0' },
                { label: 'Rural', value: summary.escolas_rurais, color: '#4cf094' },
              ].map(({ label, value, color }) => {
                const total = summary.escolas_urbanas + summary.escolas_rurais
                const pct = total > 0 ? Math.round((value / total) * 100) : 0
                return (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <span style={{ fontSize: 12, color: 'var(--text2)', width: 72 }}>{label}</span>
                    <div style={{ flex: 1, height: 4, borderRadius: 2, background: 'var(--border2)' }}>
                      <div style={{ width: `${pct}%`, height: '100%', borderRadius: 2, background: color }} />
                    </div>
                    <span style={{ fontSize: 12, fontFamily: 'var(--font-dm-mono)', color: 'var(--text3)', minWidth: 32, textAlign: 'right' }}>{value}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Toolbar */}
        <div style={{
          background: 'var(--surface)', border: '0.5px solid var(--border)',
          borderRadius: showFilters ? '14px 14px 0 0' : 14,
          padding: '13px 18px', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap',
        }}>
          <div style={{ flex: 1, minWidth: 160, display: 'flex', alignItems: 'center', gap: 10, background: 'var(--surface2)', borderRadius: 8, border: '0.5px solid var(--border)', padding: '0 12px', height: 36 }}>
            <Search size={13} color="var(--text3)" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar município..."
              style={{ background: 'none', border: 'none', outline: 'none', color: 'var(--text)', fontSize: 13, width: '100%', fontFamily: 'inherit' }} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 11, fontFamily: 'var(--font-dm-mono)', color: 'var(--text3)' }}>EXIBIR</span>
            <div style={{ display: 'flex', gap: 4 }}>
              {TOP_OPTIONS.map(v => (
                <button key={String(v)} onClick={() => setTopN(v)} style={{
                  height: 30, padding: '0 9px', borderRadius: 6, fontSize: 12,
                  fontFamily: 'var(--font-dm-mono)',
                  border: `0.5px solid ${topN === v ? 'var(--accent)' : 'var(--border2)'}`,
                  background: topN === v ? 'var(--accent)' : 'transparent',
                  color: topN === v ? '#0c0c0c' : 'var(--text3)',
                  fontWeight: topN === v ? 700 : 400, transition: 'all 0.12s',
                }}>{v === 'todos' ? 'todos' : `top ${v}`}</button>
              ))}
            </div>
          </div>

          <button onClick={() => setShowFilters(v => !v)} style={{
            display: 'flex', alignItems: 'center', gap: 7, height: 36, padding: '0 14px',
            background: showFilters ? 'var(--accent)' : 'var(--surface2)',
            color: showFilters ? '#0c0c0c' : 'var(--text2)',
            border: '0.5px solid var(--border2)', borderRadius: 8, fontSize: 13, fontFamily: 'inherit', fontWeight: 500, transition: 'all 0.15s',
          }}>
            <Filter size={13} />
            Filtros
            {activeFilters > 0 && (
              <span style={{ width: 18, height: 18, borderRadius: '50%', background: showFilters ? '#0c0c0c' : 'var(--accent)', color: showFilters ? 'var(--accent)' : '#0c0c0c', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                {activeFilters}
              </span>
            )}
          </button>

          <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-dm-mono)', marginLeft: 'auto' }}>
            {displayed.length} / {filtered.length} municípios
            {lastUpdated && <span style={{ marginLeft: 8, opacity: 0.6 }}>· {lastUpdated.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>}
          </div>
        </div>

        {/* Filters panel */}
        {showFilters && (
          <div style={{ background: 'var(--surface)', border: '0.5px solid var(--border)', borderTop: 'none', borderRadius: '0 0 14px 14px', padding: '16px 18px 20px', display: 'flex', gap: 24, flexWrap: 'wrap' }}>
            {[
              { label: 'SUB-REGIÃO', state: regiao, setState: setRegiao, options: [{ v: '', l: 'Todas' }, ...Object.entries(REGIOES).map(([v, r]) => ({ v, l: r.label.replace('Agreste ', '') }))] },
              { label: 'PRIORIDADE', state: prioridade, setState: setPrioridade, options: [{ v: '', l: 'Todas' }, ...Object.entries(PRIORIDADES).map(([v, p]) => ({ v, l: p.label }))] },
              { label: 'REDE', state: rede, setState: setRede, options: [{ v: '', l: 'Todas' }, { v: 'municipal', l: 'Municipal' }, { v: 'estadual', l: 'Estadual' }, { v: 'privada', l: 'Privada' }] },
              { label: 'LOCALIZAÇÃO', state: localizacao, setState: setLocalizacao, options: [{ v: '', l: 'Todas' }, { v: 'urbana', l: 'Urbana' }, { v: 'rural', l: 'Rural' }] },
            ].map(({ label, state, setState, options }) => (
              <div key={label}>
                <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-dm-mono)', marginBottom: 8, letterSpacing: '0.06em' }}>{label}</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {options.map(({ v, l }) => (
                    <button key={v} onClick={() => setState(v)} style={{
                      padding: '5px 12px', borderRadius: 6, fontSize: 12, fontFamily: 'var(--font-dm-mono)', border: '0.5px solid',
                      borderColor: state === v ? 'var(--accent)' : 'var(--border2)',
                      background: state === v ? 'var(--accent)' : 'transparent',
                      color: state === v ? '#0c0c0c' : 'var(--text2)',
                      fontWeight: state === v ? 700 : 400, transition: 'all 0.12s',
                    }}>{l}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Table */}
        <div style={{ background: 'var(--surface)', border: '0.5px solid var(--border)', borderRadius: 14, overflow: 'hidden', marginTop: 14 }}>
          {/* Header */}
          <div style={{ display: 'grid', gridTemplateColumns: cols.map(c => c.w).join(' '), borderBottom: '0.5px solid var(--border)', background: 'var(--surface2)' }}>
            {cols.map(col => (
              <div key={col.key || 'link'} onClick={col.key ? () => toggleSort(col.key!) : undefined}
                style={{ padding: '10px 16px', fontSize: 11, fontFamily: 'var(--font-dm-mono)', color: sortCol === col.key ? 'var(--accent)' : 'var(--text3)', letterSpacing: '0.06em', cursor: col.key ? 'pointer' : 'default', display: 'flex', alignItems: 'center', gap: 5, userSelect: 'none', transition: 'color 0.12s' }}>
                {col.label.toUpperCase()}
                {col.key && <SortIcon col={col.key} />}
              </div>
            ))}
          </div>

          {/* Rows */}
          {loading ? (
            Array(8).fill(0).map((_, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: cols.map(c => c.w).join(' '), borderBottom: '0.5px solid var(--border)', padding: '14px 16px', gap: 16 }}>
                {cols.map((c, j) => <div key={j} className="skeleton" style={{ height: 16, borderRadius: 4 }} />)}
              </div>
            ))
          ) : displayed.map((m, i) => (
            <div key={m.id} className="fade-in"
              style={{ display: 'grid', gridTemplateColumns: cols.map(c => c.w).join(' '), borderBottom: i < displayed.length - 1 ? '0.5px solid var(--border)' : 'none', transition: 'background 0.1s' }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--surface2)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
            >
              <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 20, height: 20, borderRadius: '50%', flexShrink: 0, background: i === 0 ? 'var(--accent)' : 'var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontFamily: 'var(--font-dm-mono)', fontWeight: 700, color: i === 0 ? '#0c0c0c' : 'var(--text3)' }}>{i + 1}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>{m.nome}</div>
                  {m.destaque && <div style={{ fontSize: 10, color: 'var(--accent)', fontFamily: 'var(--font-dm-mono)', opacity: 0.85 }}>{m.destaque}</div>}
                </div>
              </div>
              <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center' }}><RegBadge reg={m.regiao as keyof typeof REGIOES} /></div>
              <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center' }}><MiniBar value={m.censo?.total_escolas || 0} max={maxEsc} /></div>
              <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', fontFamily: 'var(--font-dm-mono)', fontSize: 12, color: 'var(--text2)' }}>~{(m.censo?.total_alunos_aee || 0).toLocaleString('pt-BR')}</div>
              <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', fontFamily: 'var(--font-dm-mono)', fontSize: 12, color: 'var(--text2)' }}>{m.censo?.escolas_com_srm || 0}</div>
              <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center' }}><PrioTag prio={m.prioridade as keyof typeof PRIORIDADES} /></div>
              <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center' }}>
                <a href={`https://qedu.org.br/municipio/${m.slug_qedu}/censo-escolar`} target="_blank" rel="noopener noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, fontFamily: 'var(--font-dm-mono)', color: 'var(--text3)', border: '0.5px solid var(--border2)', padding: '4px 10px', borderRadius: 6, transition: 'all 0.12s' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = 'var(--text)'; (e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'var(--text3)'; (e.currentTarget as HTMLElement).style.borderColor = 'var(--border2)' }}>
                  QEdu <ExternalLink size={10} />
                </a>
              </div>
            </div>
          ))}

          {/* "Ver mais" nudge */}
          {topN !== 'todos' && typeof topN === 'number' && filtered.length > topN && (
            <div style={{ padding: '12px 16px', borderTop: '0.5px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-dm-mono)' }}>+ {filtered.length - topN} municípios ocultos</span>
              <button onClick={() => setTopN('todos')} style={{ fontSize: 12, fontFamily: 'var(--font-dm-mono)', cursor: 'pointer', color: 'var(--accent)', background: 'none', border: '0.5px solid var(--accent)', padding: '4px 12px', borderRadius: 6 }}>ver todos</button>
            </div>
          )}

          {!loading && displayed.length === 0 && (
            <div style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--text3)', fontFamily: 'var(--font-dm-mono)', fontSize: 13 }}>
              Nenhum município encontrado com os filtros atuais.
            </div>
          )}
        </div>

        {/* Footer notes */}
        <div style={{ marginTop: 24, fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-dm-mono)', textAlign: 'center', lineHeight: 1.8 }}>
          Bloom Health · Inteligência de Mercado · Censo INEP {ano}<br />
          Dados atualizados manualmente a cada edição do Censo Escolar · <a href="/metodologia" style={{ color: 'var(--accent)' }}>ver metodologia completa</a>
        </div>
      </div>
    </div>
  )
}
