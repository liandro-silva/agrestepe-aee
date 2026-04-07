export type Regiao = 'central' | 'meridional' | 'setentrional'
export type Prioridade = 'alto' | 'medio' | 'baixo'
export type Rede = 'municipal' | 'estadual' | 'federal' | 'privada'
export type Localizacao = 'urbana' | 'rural'

export interface Municipio {
  id: number
  nome: string
  codigo_ibge: string
  slug_qedu: string
  regiao: Regiao
  populacao: number
  prioridade: Prioridade
  destaque: string | null
}

export interface CensoEscola {
  id: number
  municipio_id: number
  ano: number
  total_escolas: number
  total_alunos_aee: number
  escolas_com_srm: number
  escolas_municipais: number
  escolas_estaduais: number
  escolas_federais: number
  escolas_privadas: number
  escolas_urbanas: number
  escolas_rurais: number
  alunos_tea: number
  alunos_di: number
  alunos_fisica: number
  alunos_outros: number
  municipio?: Municipio
}

export interface MunicipioComCenso extends Municipio {
  censo: CensoEscola | null
}

export interface SummaryStats {
  ano: number
  total_municipios: number
  total_escolas: number
  total_alunos: number
  total_srm: number
  escolas_municipais: number
  escolas_estaduais: number
  escolas_privadas: number
  escolas_urbanas: number
  escolas_rurais: number
  alunos_tea: number
  alunos_di: number
  alunos_fisica: number
  alunos_outros: number
}

export interface FiltrosState {
  regiao: string
  prioridade: string
  rede: string
  localizacao: string
  topN: number | 'todos'
  search: string
  ano: number
  sortCol: keyof CensoEscola | keyof Municipio
  sortDir: 'asc' | 'desc'
}
