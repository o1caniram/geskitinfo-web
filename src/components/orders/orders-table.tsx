'use client'

import { useGesKit } from '@/context/geskit-context'
import { getItemName } from '@/data/mock-data'
import { formatShortDate } from '@/lib/date'
import { isOrderLate } from '@/lib/orders'
import type { Order } from '@/types/geskit'
import { AssetIcon } from '@/components/ui/asset-icon'
import { OrderBadge } from '@/components/ui/badge'
import { Icon } from '@/components/ui/icon'

export function OrdersTable({
  rows,
  onOpen,
  compact = false,
}: {
  rows: Order[]
  onOpen: (id: string) => void
  compact?: boolean
}) {
  const { today } = useGesKit()
  if (!rows.length) {
    return <p className="p-5 text-muted">Nenhum pedido corresponde à pesquisa.</p>
  }

  const columns = compact
    ? ['Pedido', 'Solicitante', 'Prazo', 'Estado']
    : ['Pedido', 'Equipamentos', 'Solicitante', 'Prazo', 'Estado']

  return (
    <>
      <table
        className={`${compact ? 'hidden lg:table' : 'hidden md:table'} w-full border-collapse text-left`}
      >
        <caption className="sr-only">
          {compact ? 'Operações recentes' : 'Pedidos de empréstimo'}
        </caption>
        <thead className="border-y border-line bg-[#f8f9fc] text-muted">
          <tr>
            {columns.map((name) => (
              <th
                key={name}
                scope="col"
                className={`px-2.5 py-3 font-semibold first:pl-5 ${name === 'Prazo' && compact ? 'hidden xl:table-cell' : ''}`}
              >
                {name}
              </th>
            ))}
            <th scope="col" className="w-14">
              <span className="sr-only">Acções</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((o) => (
            <tr key={o.id} className="hover:bg-[#fafbfc]">
              <th scope="row" className="py-2 pl-5 pr-2.5 font-normal">
                <button
                  type="button"
                  onClick={() => onOpen(o.id)}
                  className="min-h-11 rounded text-left font-semibold text-[#765611] hover:underline"
                >
                  {o.id}
                </button>
              </th>
              {!compact && (
                <td className="px-2.5 py-2">
                  {o.items.map(getItemName).join(' + ')}
                </td>
              )}
              <td className="px-2.5 py-2">
                <span className="block font-semibold">{o.person}</span>
                <span className="block text-muted">
                  {compact
                    ? `${o.items.length} ${o.items.length === 1 ? 'equipamento' : 'equipamentos'}`
                    : o.department}
                </span>
              </td>
              <td
                className={`px-2.5 py-2 ${compact ? 'hidden xl:table-cell' : ''} ${today && isOrderLate(o, today) ? 'text-red-800' : 'text-muted'}`}
              >
                <time dateTime={o.due}>{formatShortDate(o.due)}</time>
              </td>
              <td className="px-2.5 py-2">
                <OrderBadge order={o} today={today} />
              </td>
              <td className="pr-2.5">
                <button
                  type="button"
                  aria-label={`Ver detalhes de ${o.id}`}
                  onClick={() => onOpen(o.id)}
                  className="grid size-11 place-items-center rounded-lg text-muted hover:bg-slate-100 hover:text-ink"
                >
                  <Icon name="right" size={17} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className={`divide-y divide-line ${compact ? 'lg:hidden' : 'md:hidden'}`}>
        {rows.map((o) => {
          const late = Boolean(today && isOrderLate(o, today))
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => onOpen(o.id)}
              className="flex min-h-[68px] w-full flex-wrap items-center gap-3 px-4 py-3 text-left hover:bg-canvas"
            >
              {compact && (
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-lg ${
                    o.status === 'Devolvido'
                      ? 'bg-[#198153]'
                      : o.status === 'Repassado'
                        ? 'bg-[#285dd4]'
                        : late
                          ? 'bg-[#ac313d] text-white'
                          : 'bg-[#a75906]'
                  }`}
                >
                  {late ? (
                    <Icon name="alert" size={17} />
                  ) : (
                    <AssetIcon
                      name={
                        o.status === 'Devolvido'
                          ? 'returned'
                          : o.status === 'Repassado'
                            ? 'transferred'
                            : 'pending'
                      }
                    />
                  )}
                </span>
              )}
              <span className="min-w-[115px] flex-1">
                <strong className="block">
                  {compact ? o.person : o.items.map(getItemName).join(' + ')}
                </strong>
                <span className="block text-muted">
                  {o.id}
                  {!compact && ` · ${o.person}`}
                </span>
              </span>
              <OrderBadge order={o} today={today} />
            </button>
          )
        })}
      </div>
    </>
  )
}
