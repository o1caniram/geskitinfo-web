import type { ReactNode } from 'react'
import { isOrderLate } from '@/lib/orders'
import type { Order, OrderStatus } from '@/types/geskit'

export function StatusBadge({
  children,
  color,
}: {
  children: ReactNode
  color: string
}) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-white ${color}`}
    >
      {children}
    </span>
  )
}

const STATUS_CONFIG: Record<OrderStatus, readonly [label: string, color: string]> = {
  'Aguardando levantamento': ['Por levantar', 'bg-[#946600]'],
  Pendente: ['Pendente', 'bg-[#a75906]'],
  Devolvido: ['Devolvido', 'bg-emerald-700'],
  Repassado: ['Repassado', 'bg-blue-700'],
  Arquivado: ['Arquivado', 'bg-slate-600'],
}

export function OrderBadge({
  order,
  today = '',
}: {
  order: Order
  today?: string
}) {
  const [label, color] =
    today && isOrderLate(order, today)
      ? ['Em atraso', 'bg-red-700']
      : STATUS_CONFIG[order.status]

  return <StatusBadge color={color}>{label}</StatusBadge>
}
