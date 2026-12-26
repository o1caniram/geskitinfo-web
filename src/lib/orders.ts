import type { Order, OrderFilter } from '@/types/geskit'
import { getDayIso } from './date'

export function formatOrderCode(num: number, referenceYear = getDayIso().slice(0, 4)): string {
  return `REQ-${referenceYear}-${String(num).padStart(4, '0')}`
}

export function isOrderActive(order: Order): boolean {
  return order.status === 'Pendente' || order.status === 'Repassado'
}

export function isOrderLate(order: Order, today = getDayIso()): boolean {
  return isOrderActive(order) && order.due < today
}

export function matchesOrderFilter(
  order: Order,
  filter: OrderFilter,
  today = getDayIso(),
): boolean {
  if (filter === 'Todos') return true
  if (filter === 'Activos') return isOrderActive(order)
  if (filter === 'Levantamentos') return order.status === 'Aguardando levantamento'
  if (filter === 'Devoluções de hoje') return isOrderActive(order) && order.due === today
  if (filter === 'Em atraso') return isOrderLate(order, today)
  return `${order.status}s` === filter
}
