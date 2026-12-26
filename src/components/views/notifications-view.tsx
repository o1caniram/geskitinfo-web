'use client'

import { useGesKit } from '@/context/geskit-context'
import { formatShortDate } from '@/lib/date'
import { isOrderLate } from '@/lib/orders'
import { panelClass, secondaryButtonClass } from '@/lib/styles'
import { PageHeader } from '@/components/layout/page-header'
import { Icon } from '@/components/ui/icon'
import { SectionTitle } from '@/components/ui/section-title'

export function NotificationsView() {
  const { today, alerts, readAlerts, unreadCount, markAllAlertsRead, openAlert } =
    useGesKit()

  return (
    <>
      <PageHeader
        title="Notificações"
        description="Acompanhe os prazos de devolução e os pedidos em atraso."
      />

      <section className={panelClass}>
        <div className="border-b border-line p-4 sm:px-5">
          <SectionTitle
            title="Centro de notificações"
            caption={`${unreadCount} por ler`}
            action={
              <button
                type="button"
                className={secondaryButtonClass}
                onClick={markAllAlertsRead}
              >
                Marcar todas como lidas
              </button>
            }
          />
        </div>

        <div className="divide-y divide-line">
          {alerts.map((o) => {
            const late = Boolean(today && isOrderLate(o, today))
            const isRead = readAlerts.includes(o.id)
            return (
              <button
                key={o.id}
                type="button"
                onClick={() => openAlert(o)}
                className="flex min-h-[69px] w-full items-center gap-3 p-4 text-left hover:bg-canvas sm:px-5"
              >
                <span
                  className={`grid size-10 shrink-0 place-items-center rounded-xl ${
                    late
                      ? 'bg-red-50 text-red-800'
                      : 'bg-amber-50 text-amber-900'
                  }`}
                >
                  <Icon name={late ? 'alert' : 'clock'} size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block">
                    {late
                      ? 'Devolução em atraso'
                      : 'Devolução prevista para hoje'}
                  </strong>
                  <span className="block text-muted">
                    {o.id} · {o.person} · {formatShortDate(o.due)}
                  </span>
                </span>
                {!isRead && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">
                    Por ler
                  </span>
                )}
              </button>
            )
          })}
          {alerts.length === 0 && (
            <p className="p-5 text-muted">Sem notificações de devolução.</p>
          )}
        </div>
      </section>
    </>
  )
}
