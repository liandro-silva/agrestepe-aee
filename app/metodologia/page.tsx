import { PNE_METAS, PNE_ESTRATEGIAS_TECH, PRIORIDADES } from '@/lib/constants'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Metodologia — Agreste PE Educação Especial',
  description: 'Metodologia de coleta, estimação e análise dos dados de educação especial no Agreste pernambucano.',
}

function Section({ children, title }: { children: React.ReactNode, title: string }) {
  return (
    <section style={{ marginBottom: 48 }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)', marginBottom: 20, paddingBottom: 12, borderBottom: '0.5px solid var(--border)' }}>
        {title}
      </h2>
      {children}
    </section>
  )
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ background: 'var(--surface)', border: '0.5px solid var(--border)', borderRadius: 12, padding: '20px 24px', marginBottom: 14 }}>
      {children}
    </div>
  )
}

function Tag({ text, color = 'var(--accent)' }: { text: string, color?: string }) {
  return (
    <span style={{ display: 'inline-block', fontSize: 10, fontFamily: 'var(--font-dm-mono)', padding: '2px 8px', borderRadius: 99, background: `${color}18`, color, border: `0.5px solid ${color}40`, marginRight: 6, marginBottom: 4 }}>
      {text}
    </span>
  )
}

export default function MetodologiaPage() {
  return (
    <div style={{ maxWidth: 860, margin: '0 auto', padding: '48px 32px 80px' }}>

      {/* Header */}
      <div style={{ marginBottom: 52 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 12px', borderRadius: 99, border: '0.5px solid var(--border2)', marginBottom: 20, fontSize: 11, fontFamily: 'var(--font-dm-mono)', color: 'var(--text3)' }}>
          Documento vivo · atualizado a cada Censo Escolar
        </div>
        <h1 style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: 16 }}>
          Metodologia<br /><span style={{ color: 'var(--accent)' }}>e base de dados</span>
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.8, maxWidth: 600 }}>
          Esta página documenta como os dados são coletados, estimados e atualizados, além de registrar o contexto regulatório do PNE 2024-2034 que embasa o mercado.
        </p>
      </div>

      {/* 1. Fonte primária */}
      <Section title="1. Fonte primária dos dados">
        <Card>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
            <div style={{ flexShrink: 0 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: '#4c8ef020', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>📊</div>
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>Censo Escolar da Educação Básica — INEP/MEC</div>
              <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.7, marginBottom: 10 }}>
                O Censo Escolar é a pesquisa estatística anual obrigatória realizada pelo INEP em todos os estabelecimentos públicos e privados de educação básica do Brasil. Os dados declarados pelas escolas incluem matrículas, infraestrutura, docentes e modalidades de atendimento.
              </p>
              <Tag text="Censo 2024" color="#4c8ef0" />
              <Tag text="Dados públicos" color="#4cf094" />
              <Tag text="Atualização anual" color="#d4f04c" />
              <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-dm-mono)' }}>
                Microdados disponíveis em: inep.gov.br/microdados · dados.gov.br
              </div>
            </div>
          </div>
        </Card>
        <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.8 }}>
          Os dados são obtidos dos <strong>microdados oficiais do Censo Escolar</strong> (arquivo ESCOLAS.csv), filtrados para Pernambuco (CO_UF = 26) e para os municípios do Agreste mapeados neste sistema. Os registros passam por agregação por município antes de serem carregados no banco de dados.
        </p>
      </Section>

      {/* 2. O que conta como "escola com AEE" */}
      <Section title="2. Definição de escola com AEE">
        <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.8, marginBottom: 16 }}>
          O sistema contabiliza como <strong>escola com AEE</strong> todo estabelecimento que declarou ao menos uma matrícula de estudante público-alvo da educação especial (PAEE) em classe comum, conforme o campo <code style={{ fontFamily: 'var(--font-dm-mono)', fontSize: 11, background: 'var(--surface2)', padding: '2px 6px', borderRadius: 4 }}>IN_AEE = 1</code> ou <code style={{ fontFamily: 'var(--font-dm-mono)', fontSize: 11, background: 'var(--surface2)', padding: '2px 6px', borderRadius: 4 }}>QT_MAT_ESP &gt; 0</code> nos microdados.
        </p>
        <Card>
          <div style={{ fontSize: 11, fontFamily: 'var(--font-dm-mono)', color: 'var(--text3)', letterSpacing: '0.06em', marginBottom: 12 }}>PÚBLICO-ALVO CONTEMPLADO (PAEE)</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[
              { label: 'TEA — Transtorno do Espectro Autista', campo: 'QT_MAT_ESP_TGD', cor: '#f0c14c' },
              { label: 'Deficiência Intelectual', campo: 'QT_MAT_ESP_DEF_INTELECTUAL', cor: '#4c8ef0' },
              { label: 'Deficiência Física', campo: 'QT_MAT_ESP_DEF_FISICA', cor: '#4cf094' },
              { label: 'Baixa visão, surdez, cegueira, outras', campo: 'campos somados', cor: '#8a8680' },
            ].map(({ label, campo, cor }) => (
              <div key={label} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: cor, flexShrink: 0, marginTop: 5 }} />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 2 }}>{label}</div>
                  <div style={{ fontSize: 10, fontFamily: 'var(--font-dm-mono)', color: 'var(--text3)' }}>{campo}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <div style={{ background: '#f0c14c10', border: '0.5px solid #f0c14c30', borderRadius: 10, padding: '14px 18px', fontSize: 13, color: 'var(--text2)', lineHeight: 1.7 }}>
          ⚠️ <strong>Escolas exclusivamente substitutivas</strong> (escolas especiais sem inclusão) são contabilizadas separadamente pelo Censo e não entram neste mapeamento, pois o foco é no modelo inclusivo previsto no PNE 2024-2034.
        </div>
      </Section>

      {/* 3. Estimativas */}
      <Section title="3. Estimativas e suas limitações">
        <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.8, marginBottom: 16 }}>
          Embora os dados de escolas e tipo de rede sejam extraídos diretamente dos microdados, <strong>os números de alunos por tipo de deficiência são estimados</strong> com base nas proporções estaduais do Censo para municípios de porte equivalente, quando os microdados municipais não estão disponíveis na granularidade necessária.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
          {[
            { titulo: 'Dado direto', desc: 'Número de escolas com AEE, rede de ensino, localização e presença de SRM — extraídos diretamente dos microdados.', cor: '#4cf094' },
            { titulo: 'Dado estimado', desc: 'Contagem de alunos por tipo de deficiência — estimada via proporções estaduais do Censo quando microdados municipais são insuficientes.', cor: '#f0c14c' },
            { titulo: 'Não incluído', desc: 'Escolas exclusivamente substitutivas, EJA especial, e matrículas em classes especiais dentro de escolas regulares.', cor: '#f0604c' },
          ].map(({ titulo, desc, cor }) => (
            <div key={titulo} style={{ background: 'var(--surface)', border: `0.5px solid ${cor}30`, borderRadius: 10, padding: '16px 18px' }}>
              <div style={{ fontSize: 11, fontFamily: 'var(--font-dm-mono)', color: cor, marginBottom: 8 }}>{titulo.toUpperCase()}</div>
              <p style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.6 }}>{desc}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* 4. Classificação de prioridade */}
      <Section title="4. Classificação de prioridade de mercado">
        <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.8, marginBottom: 16 }}>
          Os municípios são classificados em três faixas com base no número de escolas com AEE, que é o melhor proxy disponível para o tamanho de mercado endereçável a curto prazo.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {Object.entries(PRIORIDADES).map(([k, v]) => (
            <div key={k} style={{ background: 'var(--surface)', border: `0.5px solid ${v.cor}30`, borderRadius: 10, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: v.cor, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: v.cor, marginBottom: 3 }}>{v.label}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)' }}>{v.criterio}</div>
              </div>
            </div>
          ))}
        </div>
        <p style={{ fontSize: 12, color: 'var(--text3)', lineHeight: 1.7, marginTop: 16 }}>
          O corte de 27 escolas corresponde ao ponto onde uma cidade sustenta ciclo de vendas recorrente sem deslocamentos frequentes, considerando a densidade de escolas por km² dos municípios do Agreste e o custo médio de visita comercial.
        </p>
      </Section>

      {/* 5. Atualização anual */}
      <Section title="5. Processo de atualização anual">
        <Card>
          <div style={{ fontSize: 11, fontFamily: 'var(--font-dm-mono)', color: 'var(--text3)', letterSpacing: '0.06em', marginBottom: 16 }}>FLUXO DE ATUALIZAÇÃO (EXECUTAR APÓS CADA CENSO)</div>
          {[
            { n: '01', titulo: 'INEP publica os microdados', desc: 'Geralmente em março/abril do ano seguinte. Disponível em inep.gov.br/microdados.', prazo: 'Março–Abril' },
            { n: '02', titulo: 'Executar o script de atualização', desc: 'node scripts/update-censo.mjs --ano=2025 — baixa, filtra, agrega e sobe ao Supabase automaticamente.', prazo: '~30 min' },
            { n: '03', titulo: 'Verificar dados no Supabase', desc: 'Conferir no painel do Supabase se os registros foram inseridos corretamente para os 30 municípios.', prazo: '5 min' },
            { n: '04', titulo: 'Redeploy na Vercel', desc: 'git push ou redeploy manual — o seletor de ano no dashboard atualiza automaticamente.', prazo: '2 min' },
          ].map(({ n, titulo, desc, prazo }) => (
            <div key={n} style={{ display: 'flex', gap: 16, marginBottom: 18, paddingBottom: 18, borderBottom: n !== '04' ? '0.5px solid var(--border)' : 'none' }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: 'var(--surface2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontFamily: 'var(--font-dm-mono)', color: 'var(--accent)', fontWeight: 700, flexShrink: 0 }}>{n}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{titulo}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.6 }}>{desc}</div>
              </div>
              <div style={{ fontSize: 10, fontFamily: 'var(--font-dm-mono)', color: 'var(--text3)', flexShrink: 0, marginTop: 4 }}>{prazo}</div>
            </div>
          ))}
        </Card>
      </Section>

      {/* 6. Contexto legal — PNE */}
      <Section title="6. Contexto regulatório — PNE 2024-2034">
        <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.8, marginBottom: 20 }}>
          O Projeto de Lei nº 2.614/2024 (PNE 2024-2034) estabelece no <strong>Objetivo 9</strong> a universalização do AEE para todos os estudantes público-alvo da educação especial. Estas metas são o vento estrutural que sustenta o crescimento do mercado endereçável ao longo da próxima década.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
          {PNE_METAS.map(meta => (
            <div key={meta.id} style={{ background: 'var(--surface)', border: '0.5px solid var(--border)', borderRadius: 12, padding: '18px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 10, fontFamily: 'var(--font-dm-mono)', color: 'var(--accent)', background: '#d4f04c18', padding: '2px 8px', borderRadius: 4, flexShrink: 0 }}>Meta {meta.id}</span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{meta.titulo}</span>
                </div>
                <span style={{ fontSize: 10, fontFamily: 'var(--font-dm-mono)', color: 'var(--text3)', flexShrink: 0 }}>até {meta.prazo}</span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.7 }}>{meta.texto}</p>
            </div>
          ))}
        </div>

        {/* Estratégia de tecnologia */}
        <div style={{ background: '#4c8ef010', border: '0.5px solid #4c8ef030', borderRadius: 12, padding: '20px 24px' }}>
          <div style={{ fontSize: 10, fontFamily: 'var(--font-dm-mono)', color: '#4c8ef0', marginBottom: 8 }}>ESTRATÉGIA {PNE_ESTRATEGIAS_TECH.id} — TECNOLOGIAS PARA DEFICIÊNCIA</div>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>{PNE_ESTRATEGIAS_TECH.titulo}</div>
          <p style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.7 }}>{PNE_ESTRATEGIAS_TECH.texto}</p>
        </div>

        <div style={{ marginTop: 20, fontSize: 12, color: 'var(--text3)', lineHeight: 1.7, fontFamily: 'var(--font-dm-mono)' }}>
          Fonte: PL nº 2.614/2024 · Apresentação: 27/06/2024 · Assinado por Camilo Santana (MEC), Fernando Haddad (MF) e Simone Tebet (MPO)
        </div>
      </Section>

      {/* 7. Limitações */}
      <Section title="7. Limitações e ressalvas">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            'Os dados são estimativas de ordem de grandeza para orientar prospecção, não auditoria escola-a-escola.',
            'O QEdu não disponibiliza API pública. Os links do dashboard apontam para as páginas públicas do QEdu para validação manual dos dados por município.',
            'O script de atualização anual depende da estabilidade do formato dos microdados do INEP (nomes de colunas). Se o INEP mudar a nomenclatura, o script precisará de ajuste.',
            'Municípios com código IBGE duplicado no dataset (Alagoinha e Águas Belas compartilhavam o código 2600500 nos dados originais) foram corrigidos manualmente.',
            'Crescimento de 58,7% nas matrículas de educação especial (2024 vs. histórico) indica que os valores absolutos podem variar significativamente entre edições do Censo.',
          ].map((text, i) => (
            <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '12px 16px', background: 'var(--surface)', border: '0.5px solid var(--border)', borderRadius: 10 }}>
              <span style={{ fontSize: 10, fontFamily: 'var(--font-dm-mono)', color: 'var(--text3)', flexShrink: 0, marginTop: 2 }}>{String(i + 1).padStart(2, '0')}</span>
              <p style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.7 }}>{text}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Footer */}
      <div style={{ borderTop: '0.5px solid var(--border)', paddingTop: 24, fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-dm-mono)', lineHeight: 1.8 }}>
        Bloom Health · Documento de metodologia · Atualizado com Censo Escolar 2024 (INEP/MEC, divulgado em abril de 2025)<br />
        Fontes: INEP · QEdu · Instituto Rodrigo Mendes · Todos Pela Educação · PL nº 2.614/2024
      </div>
    </div>
  )
}
