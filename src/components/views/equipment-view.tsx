'use client'

import { useState } from 'react'
import { useGesKit } from '@/context/geskit-context'
import { DEVICES } from '@/data/mock-data'
import { panelClass } from '@/lib/styles'
import { PageHeader } from '@/components/layout/page-header'
import { AssetIcon } from '@/components/ui/asset-icon'
import { StatusBadge } from '@/components/ui/badge'
import { SearchInput } from '@/components/ui/search-input'

export function EquipmentView() {
  const { availableDevices, usedDeviceCodes } = useGesKit()
  const [query, setQuery] = useState('')

  const normalizedQuery = query.trim().toLowerCase()
  const visibleDevices = DEVICES.filter((device) =>
    device.join(' ').toLowerCase().includes(normalizedQuery),
  )

  return (
    <>
      <PageHeader
        title="Equipamentos"
        description="Consulte o inventário e a disponibilidade de cada equipamento."
      />

      <section className={panelClass}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4 sm:p-5">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Pesquisar equipamento…"
          />
          <span className="text-muted">
            {availableDevices.length} de {DEVICES.length} disponíveis
          </span>
        </div>

        {visibleDevices.length ? (
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Inventário de equipamentos</caption>
            <thead className="border-b border-line bg-[#f8f9fc] text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold sm:px-5">
                  Equipamento
                </th>
                <th
                  scope="col"
                  className="hidden p-3 font-semibold md:table-cell"
                >
                  Código
                </th>
                <th
                  scope="col"
                  className="hidden p-3 font-semibold md:table-cell"
                >
                  Categoria
                </th>
                <th scope="col" className="px-4 py-3 font-semibold sm:px-5">
                  Estado
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visibleDevices.map(([id, name, type]) => (
                <tr key={id} className="hover:bg-[#fafbfc]">
                  <th
                    scope="row"
                    className="px-4 py-3 text-left font-normal sm:px-5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="hidden size-10 shrink-0 place-items-center rounded-xl bg-canvas sm:grid">
                        <AssetIcon name="devices" />
                      </span>
                      <div>
                        <strong className="block">{name}</strong>
                        <span className="text-muted md:hidden">
                          {id} · {type}
                        </span>
                      </div>
                    </div>
                  </th>
                  <td className="hidden p-3 font-code text-muted md:table-cell">
                    {id}
                  </td>
                  <td className="hidden p-3 text-muted md:table-cell">{type}</td>
                  <td className="px-4 py-3 sm:px-5">
                    <StatusBadge
                      color={
                        usedDeviceCodes.has(id)
                          ? 'bg-[#946600]'
                          : 'bg-emerald-700'
                      }
                    >
                      {usedDeviceCodes.has(id) ? 'Indisponível' : 'Disponível'}
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="p-5 text-muted">Nenhum equipamento encontrado.</p>
        )}
      </section>
    </>
  )
}
