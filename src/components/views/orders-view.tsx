'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { useGesKit } from '@/context/geskit-context'
import { getItemName } from '@/data/mock-data'
import { matchesOrderFilter } from '@/lib/orders'
import {
  goldActionClass,
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '@/lib/styles'
import { ORDER_FILTERS, type OrderFilter } from '@/types/geskit'
import { PageHeader } from '@/components/layout/page-header'
import { OrdersTable } from '@/components/orders/orders-table'
import { Icon } from '@/components/ui/icon'
import { SearchInput } from '@/components/ui/search-input'

function parseFilterParam(raw: string | null): OrderFilter {
  if (raw && (ORDER_FILTERS as readonly string[]).includes(raw)) {
    return raw as OrderFilter
  }
  return 'Todos'
}

export function OrdersView() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const activeFilter = parseFilterParam(searchParams.get('filtro'))

  const { today, orders, openModal, openOrderDetails } = useGesKit()
  const [query, setQuery] = useState('')

  const setFilter = (next: OrderFilter) => {
    const params = new URLSearchParams(searchParams.toString())
    if (next === 'Todos') {
      params.delete('filtro')
    } else {
      params.set('filtro', next)
    }
    const qs = params.toString()
    router.replace(qs ? `/pedidos?${qs}` : '/pedidos', { scroll: false })
  }

  const normalizedQuery = query.trim().toLowerCase()
  const filtered = orders.filter(
    (o) =>
      (today ? matchesOrderFilter(o, activeFilter, today) : activeFilter === 'Todos') &&
      `${o.id} ${o.person} ${o.items.map(getItemName).join(' ')} ${o.items.join(' ')}`
        .toLowerCase()
        .includes(normalizedQuery),
  )

  return (
    <>
      <PageHeader
        title="Pedidos"
        description="Consulte e acompanhe os pedidos de empréstimo do DTI."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={secondaryButtonClass}
              onClick={() => openModal('receive')}
            >
              <Icon name="receive" size={18} />
              Receber equipamento
            </button>
            <button
              type="button"
              className={primaryButtonClass}
              onClick={() => openModal('new')}
            >
              <Icon name="plus" size={18} />
              Registar pedido
            </button>
          </div>
        }
      />

      <section className={panelClass}>
        <div className="space-y-3 border-b border-line p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Pesquisar por código ou equipamento…"
            />
            <span className="text-muted" aria-live="polite">
              {filtered.length} registos
            </span>
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Filtrar pedidos">
            {ORDER_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={f === activeFilter}
                onClick={() => setFilter(f)}
                className={`min-h-11 rounded-full border px-3.5 font-semibold ${
                  f === activeFilter
                    ? `border-transparent ${goldActionClass}`
                    : 'border-line hover:bg-canvas'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <OrdersTable rows={filtered} onOpen={openOrderDetails} />
      </section>
    </>
  )
}
