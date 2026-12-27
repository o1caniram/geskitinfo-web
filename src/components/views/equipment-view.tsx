'use client'

import { useEffect, useState } from 'react'
import { useGesKit } from '@/context/geskit-context'
import { panelClass, primaryButtonClass, secondaryButtonClass } from '@/lib/styles'
import { PageHeader } from '@/components/layout/page-header'
import { AssetIcon } from '@/components/ui/asset-icon'
import { StatusBadge } from '@/components/ui/badge'
import { Icon } from '@/components/ui/icon'
import { SearchInput } from '@/components/ui/search-input'

export function EquipmentView() {
  const {
    equipments,
    openModal,
    startEditEquipment,
    removeEquipment,
    refreshEquipments,
  } = useGesKit()
  const [query, setQuery] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  useEffect(() => {
    refreshEquipments()
  }, [refreshEquipments])

  const normalizedQuery = query.trim().toLowerCase()
  const visibleEquipments = equipments.filter(
    (eq) =>
      !normalizedQuery ||
      eq.name.toLowerCase().includes(normalizedQuery) ||
      eq.code.toLowerCase().includes(normalizedQuery) ||
      eq.category.toLowerCase().includes(normalizedQuery),
  )

  const availableCount = equipments.filter((eq) => eq.available).length

  return (
    <>
      <PageHeader
        title="Equipamentos"
        description="Consulte o inventário e a disponibilidade de cada equipamento."
        actions={
          <button
            type="button"
            className={primaryButtonClass}
            onClick={() => openModal('equipment')}
          >
            <Icon name="plus" size={18} />
            Registar equipamento
          </button>
        }
      />

      <section className={panelClass}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4 sm:p-5">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Pesquisar equipamento…"
          />
          <span className="text-muted">
            {availableCount} de {equipments.length} disponíveis
          </span>
        </div>

        {visibleEquipments.length ? (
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
                <th scope="col" className="px-4 py-3 text-right font-semibold sm:px-5">
                  Acções
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visibleEquipments.map((eq) => (
                <tr key={eq.id} className="hover:bg-[#fafbfc]">
                  <th
                    scope="row"
                    className="px-4 py-3 text-left font-normal sm:px-5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="hidden size-10 shrink-0 place-items-center rounded-xl bg-canvas sm:grid">
                        <AssetIcon name="devices" />
                      </span>
                      <div>
                        <strong className="block">{eq.name}</strong>
                        <span className="text-muted md:hidden">
                          {eq.code} · {eq.category}
                        </span>
                      </div>
                    </div>
                  </th>
                  <td className="hidden p-3 font-code text-muted md:table-cell">
                    {eq.code}
                  </td>
                  <td className="hidden p-3 text-muted md:table-cell">
                    {eq.category}
                  </td>
                  <td className="px-4 py-3 sm:px-5">
                    <StatusBadge
                      color={eq.available ? 'bg-emerald-700' : 'bg-[#946600]'}
                    >
                      {eq.available ? 'Disponível' : 'Indisponível'}
                    </StatusBadge>
                  </td>
                  <td className="px-4 py-3 text-right sm:px-5">
                    {confirmDeleteId === eq.id ? (
                      <div className="inline-flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          className={secondaryButtonClass}
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          className="min-h-10 rounded-lg bg-red-800 px-3 font-semibold text-white"
                          onClick={() => {
                            removeEquipment(eq.id)
                            setConfirmDeleteId(null)
                          }}
                        >
                          Confirmar
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          className={secondaryButtonClass}
                          onClick={() => startEditEquipment(eq)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className={secondaryButtonClass}
                          onClick={() => setConfirmDeleteId(eq.id)}
                        >
                          <Icon name="trash" size={16} />
                          Eliminar
                        </button>
                      </div>
                    )}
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
