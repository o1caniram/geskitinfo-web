export type OrderStatus =
  | 'Aguardando levantamento'
  | 'Pendente'
  | 'Devolvido'
  | 'Repassado'
  | 'Arquivado'

export interface Order {
  id: string
  person: string
  department: string
  items: string[]
  created: string
  due: string
  status: OrderStatus
  note?: string
  from?: string
}

export type PlaceMode = 'GPS' | 'Wi-Fi' | 'WIFI'

export interface Place {
  id: string | number
  name: string
  mode: PlaceMode
  value: string
  latitude?: number | null
  longitude?: number | null
  radius?: number | null
  wifiSsids?: string[] | null
}

export type Device = readonly [code: string, name: string, category: string]

export interface Equipment {
  id: string
  code: string
  name: string
  category: string
  brandModel?: string | null
  description?: string | null
  physicalState: string
  available: boolean
  reportedIssues: string[]
}

export type ModalState = 'new' | 'receive' | 'details' | 'place' | 'equipment' | null

export const ORDER_FILTERS = [
  'Todos',
  'Levantamentos',
  'Activos',
  'Devoluções de hoje',
  'Em atraso',
  'Pendentes',
  'Devolvidos',
  'Repassados',
  'Arquivados',
] as const

export type OrderFilter = (typeof ORDER_FILTERS)[number]
