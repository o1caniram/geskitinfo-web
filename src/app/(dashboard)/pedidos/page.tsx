import type { Metadata } from 'next'
import { Suspense } from 'react'
import { OrdersView } from '@/components/views/orders-view'

export const metadata: Metadata = {
  title: 'Pedidos',
}

export default function PedidosPage() {
  return (
    <Suspense fallback={<p className="p-5 text-muted">A carregar pedidos…</p>}>
      <OrdersView />
    </Suspense>
  )
}
