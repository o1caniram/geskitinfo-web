'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { useGesKit } from '@/context/geskit-context'
import { formatLongDate } from '@/lib/date'
import { isOrderLate, matchesOrderFilter } from '@/lib/orders'
import { panelClass } from '@/lib/styles'
import type { OrderFilter } from '@/types/geskit'
import { PageHeader } from '@/components/layout/page-header'
import { OrdersTable } from '@/components/orders/orders-table'
import { ASSET_FILES, AssetIcon } from '@/components/ui/asset-icon'
import { Icon, type IconName } from '@/components/ui/icon'
import { SectionTitle } from '@/components/ui/section-title'

const METRICS: {
  title: string
  filter: OrderFilter
  icon: IconName
  sub: string
}[] = [
  {
    title: 'Levantamentos pendentes',
    filter: 'Levantamentos',
    icon: 'clock',
    sub: 'A aguardar confirmação',
  },
  {
    title: 'Empréstimos activos',
    filter: 'Activos',
    icon: 'box',
    sub: 'Com os solicitantes',
  },
  {
    title: 'Devoluções pendentes',
    filter: 'Devoluções de hoje',
    icon: 'receive',
    sub: 'Previstas para hoje',
  },
  {
    title: 'Em atraso',
    filter: 'Em atraso',
    icon: 'alert',
    sub: 'Requerem atenção',
  },
]

export function OverviewView() {
  const { today, orders, alerts, openModal, openOrderDetails, openAlert } =
    useGesKit()
  const [heroError, setHeroError] = useState(false)

  const quickActions = [
    {
      title: 'Registar pedido',
      description: 'Criar um empréstimo',
      icon: null,
      onClick: () => openModal('new'),
      href: null,
    },
    {
      title: 'Receber equipamento',
      description: 'Confirmar uma devolução',
      icon: 'receive' as const,
      onClick: () => openModal('receive'),
      href: null,
    },
    {
      title: 'Equipamentos',
      description: 'Consultar inventário',
      icon: 'devices' as const,
      onClick: null,
      href: '/equipamentos',
    },
    {
      title: 'Locais institucionais',
      description: 'Consultar e registar locais',
      icon: 'pin' as const,
      onClick: null,
      href: '/locais',
    },
  ]

  const topAlerts = [...alerts]
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, 2)

  return (
    <>
      <PageHeader
        eyebrow="GESTÃO DE EMPRÉSTIMOS"
        title="Visão geral"
        description="Acompanhe os empréstimos, devoluções e actividades do DTI."
        actions={
          today ? (
            <span className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-line bg-white px-3.5 text-muted">
              <Icon name="calendar" size={17} />
              <time dateTime={today}>
                {formatLongDate(new Date(`${today}T12:00:00`))}
              </time>
            </span>
          ) : null
        }
      />

      <section
        aria-labelledby="resumo"
        className="relative isolate overflow-hidden rounded-[20px] bg-[#151820] p-4 text-white shadow-[0_4px_9px_#1721321a] sm:p-6"
      >
        {!heroError && (
          <Image
            aria-hidden="true"
            alt=""
            src={`/assets/${ASSET_FILES.hero}`}
            width={690}
            height={460}
            onError={() => setHeroError(true)}
            className="pointer-events-none absolute -top-[95%] -right-[7%] -z-10 w-[min(63%,690px)] max-w-none opacity-30"
          />
        )}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="resumo"
              className="font-bold text-[20px] tracking-[-0.2px]"
            >
              Resumo operacional
            </h2>
            <p className="mt-0.5 text-[#c4cbd7]">
              Acompanhe o estado dos pedidos e das devoluções.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#262b34] px-3 py-1.5 text-xs font-semibold text-white">
            <span className="size-1.5 rounded-full bg-gold" />
            DO DTI · ISPTEC
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 lg:gap-3">
          {METRICS.map((m, i) => (
            <Link
              key={m.title}
              href={`/pedidos?filtro=${encodeURIComponent(m.filter)}`}
              className={`flex min-w-0 flex-col items-start rounded-xl border p-3 text-left sm:p-4 ${
                i === 3
                  ? 'border-[#80343d] bg-[#622b34]/95 hover:bg-[#773641]'
                  : 'border-white/13 bg-[#242831]/90 hover:bg-[#353a45]'
              }`}
            >
              <span className="flex w-full items-center justify-between gap-2">
                <span className="font-bold text-[30px] leading-9 tabular-nums">
                  {today
                    ? orders.filter((o) =>
                        matchesOrderFilter(o, m.filter, today),
                      ).length
                    : 0}
                </span>
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-[9px] ${
                    i === 3
                      ? 'bg-[#803d46] text-[#ffd4da]'
                      : 'bg-[#3e382e] text-[#ffda73]'
                  }`}
                >
                  <Icon name={m.icon} size={17} />
                </span>
              </span>
              <span className="mt-1 font-semibold">{m.title}</span>
              <span
                className={`mt-0.5 ${i === 3 ? 'text-[#ffdae0]' : 'text-[#c4cbd7]'}`}
              >
                {m.sub}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_258px] xl:grid-cols-[minmax(0,1fr)_300px] 2xl:grid-cols-[minmax(0,1fr)_330px]">
        <section className={panelClass}>
          <div className="border-b border-line px-4 py-3.5 sm:px-5 lg:border-b-0">
            <SectionTitle
              title="Operações recentes"
              caption="Últimos movimentos de equipamentos"
              action={
                <Link
                  href="/pedidos"
                  className="flex min-h-11 items-center gap-1.5 rounded-md font-semibold text-[#765611] hover:underline"
                >
                  Ver todos <Icon name="arrow" size={16} />
                </Link>
              }
            />
          </div>
          <OrdersTable
            rows={orders.slice(0, 6)}
            onOpen={openOrderDetails}
            compact
          />
        </section>

        <div className="grid min-w-0 items-start gap-4 md:grid-cols-2 lg:grid-cols-1">
          <section className={panelClass}>
            <div className="border-b border-line px-4 py-3.5">
              <SectionTitle title="Acções rápidas" />
            </div>
            <div className="divide-y divide-line">
              {quickActions.map((item) => {
                const content = (
                  <>
                    <span
                      className={`grid size-9 shrink-0 place-items-center rounded-lg ${
                        item.icon ? 'bg-[#f0f3f7]' : 'bg-gold'
                      }`}
                    >
                      {item.icon ? (
                        <AssetIcon name={item.icon} />
                      ) : (
                        <Icon name="plus" size={18} />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <strong className="block leading-5">{item.title}</strong>
                      <span className="block text-muted">
                        {item.description}
                      </span>
                    </span>
                    <span className="text-muted group-hover:text-ink">
                      <Icon name="right" size={16} />
                    </span>
                  </>
                )

                return item.href ? (
                  <Link
                    key={item.title}
                    href={item.href}
                    className="group flex min-h-[58px] w-full items-center gap-2.5 px-4 py-2 text-left hover:bg-canvas"
                  >
                    {content}
                  </Link>
                ) : (
                  <button
                    key={item.title}
                    type="button"
                    onClick={item.onClick ?? undefined}
                    className="group flex min-h-[58px] w-full items-center gap-2.5 px-4 py-2 text-left hover:bg-canvas"
                  >
                    {content}
                  </button>
                )
              })}
            </div>
          </section>

          <section className={panelClass}>
            <div className="border-b border-line px-4 py-3.5 sm:px-5">
              <SectionTitle
                title="Alertas de devolução"
                caption="Prazos que requerem atenção"
                action={
                  <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-800">
                    {alerts.length} alertas
                  </span>
                }
              />
            </div>
            <div className="divide-y divide-line">
              {topAlerts.map((o) => {
                const late = isOrderLate(o, today)
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => openAlert(o)}
                    className="flex min-h-[72px] w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-canvas sm:px-5"
                  >
                    <span
                      className={`grid size-9 shrink-0 place-items-center rounded-[9px] ${
                        late
                          ? 'bg-red-50 text-red-800'
                          : 'bg-amber-50 text-amber-900'
                      }`}
                    >
                      <Icon name={late ? 'alert' : 'clock'} size={17} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">
                        {late
                          ? 'Devolução em atraso'
                          : 'Devolução prevista para hoje'}
                      </span>
                      <span className="block break-words text-muted">
                        {o.id} · {o.person}
                      </span>
                    </span>
                  </button>
                )
              })}
              {!alerts.length && (
                <p className="px-5 py-4 text-muted">
                  Não há devoluções que requerem atenção.
                </p>
              )}
            </div>
            <Link
              href="/notificacoes"
              className="flex min-h-11 w-full items-center justify-center gap-2 border-t border-line px-3 font-semibold text-[#765611] hover:bg-amber-50"
            >
              Ver notificações <Icon name="arrow" size={16} />
            </Link>
          </section>
        </div>
      </div>
    </>
  )
}
