import type { Device, Order, OrderStatus, Place } from '@/types/geskit'
import { getDayIso } from '@/lib/date'
import { formatOrderCode } from '@/lib/orders'

export const PEOPLE = [
  'Prof. Mateus Domingos',
  'Eng.ª Carla Neto',
  'Dr. Paulo Bumba',
  'Prof.ª Beatriz Maxima',
  'Eng.º Kiluanji Ferreira',
  'Prof.ª Marisa Costa',
] as const

export const DEPARTMENTS = [
  'Engenharia Informática',
  'Engenharia Electrotécnica',
  'Ciências Aplicadas',
] as const

export const DEVICES: readonly Device[] = [
  ['DTI-NB-004', 'Portátil Dell Latitude 5430', 'Portáteis'],
  ['DTI-PJ-019', 'Projector Epson EB-X49', 'Projectores'],
  ['DTI-TB-011', 'Tablet Samsung Galaxy Tab S9', 'Tablets'],
  ['DTI-CM-007', 'Câmara Logitech Brio 4K', 'Acessórios'],
  ['DTI-TP-002', 'Tripé Manfrotto', 'Acessórios'],
  ['DTI-NB-012', 'Portátil Lenovo ThinkPad E14', 'Portáteis'],
  ['DTI-PJ-023', 'Projector BenQ MW560', 'Projectores'],
  ['DTI-TB-018', 'Tablet Lenovo Tab M10', 'Tablets'],
  ...Array.from({ length: 22 }, (_, i): Device => [
    `DTI-NB-${100 + i}`,
    `Portátil HP ProBook 450 · ${100 + i}`,
    'Portáteis',
  ]),
]

export function getItemName(code: string): string {
  return DEVICES.find(([id]) => id === code)?.[1] ?? code
}

function createMockOrder(
  num: number,
  personIdx: number,
  itemIndices: number[],
  createdOffset: number,
  dueOffset: number,
  status: OrderStatus,
  from?: string,
): Order {
  return {
    id: formatOrderCode(num),
    person: PEOPLE[personIdx],
    department: DEPARTMENTS[personIdx % DEPARTMENTS.length],
    items: itemIndices.map((idx) => DEVICES[idx][0]),
    created: getDayIso(createdOffset),
    due: getDayIso(dueOffset),
    status,
    from,
  }
}

export const INITIAL_ORDERS: Order[] = [
  createMockOrder(412, 0, [0, 6], 0, 2, 'Pendente'),
  createMockOrder(408, 1, [5], -1, -1, 'Devolvido'),
  createMockOrder(405, 3, [2], -2, 3, 'Repassado', PEOPLE[2]),
  createMockOrder(389, 2, [1], -5, -2, 'Pendente'),
  createMockOrder(371, 4, [3, 4], -8, -6, 'Devolvido'),
  ...Array.from({ length: 15 }, (_, i) =>
    createMockOrder(
      370 - i,
      i % PEOPLE.length,
      [8 + i],
      -9 - i,
      i === 0 ? -1 : i < 4 ? 0 : i + 1,
      'Pendente',
    ),
  ),
  ...Array.from({ length: 4 }, (_, i) =>
    createMockOrder(
      330 - i,
      (i + 1) % PEOPLE.length,
      [23 + i],
      0,
      6,
      'Aguardando levantamento',
    ),
  ),
]

export const INITIAL_PLACES: Place[] = [
  {
    id: 1,
    name: 'Campus ISPTEC – Talatona',
    mode: 'GPS',
    value: '-8.9220, 13.1843 · raio de 250 m',
  },
  {
    id: 2,
    name: 'Gabinete DTI – Bloco B',
    mode: 'Wi-Fi',
    value: 'ISPTEC-DTI, ISPTEC-STAFF',
  },
]
