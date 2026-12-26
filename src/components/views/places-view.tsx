'use client'

import { useEffect, useState } from 'react'
import { useGesKit } from '@/context/geskit-context'
import {
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '@/lib/styles'
import { PageHeader } from '@/components/layout/page-header'
import { AssetIcon } from '@/components/ui/asset-icon'
import { Icon } from '@/components/ui/icon'
import { SearchInput } from '@/components/ui/search-input'

export function PlacesView() {
  const { places, openModal, startEditPlace, removePlace, refreshPlaces } = useGesKit()
  const [query, setQuery] = useState('')
  const [expandedPlace, setExpandedPlace] = useState<string | number | null>(null)
  const [confirmPlace, setConfirmPlace] = useState<string | number | null>(null)

  useEffect(() => {
    refreshPlaces()
  }, [refreshPlaces])

  const normalizedQuery = query.trim().toLowerCase()
  const filteredPlaces = places.filter(
    (p) =>
      !normalizedQuery ||
      p.name.toLowerCase().includes(normalizedQuery) ||
      p.mode.toLowerCase().includes(normalizedQuery) ||
      p.value.toLowerCase().includes(normalizedQuery),
  )

  return (
    <>
      <PageHeader
        title="Locais"
        description="Consulte os locais institucionais associados aos empréstimos."
        actions={
          <button
            type="button"
            className={primaryButtonClass}
            onClick={() => openModal('place')}
          >
            <Icon name="plus" size={18} />
            Registar local
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Pesquisar por nome, tipo ou Wi-Fi…"
        />
        <span className="text-muted" aria-live="polite">
          {filteredPlaces.length} locais
        </span>
      </div>

      <section className="grid gap-4 xl:grid-cols-2">
        {filteredPlaces.map((p) => (
          <article key={p.id} className={`${panelClass} p-4 sm:p-5`}>
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-amber-50">
                <AssetIcon name="pin" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-bold text-base">{p.name}</h2>
                <p className="text-muted">{p.mode}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className={secondaryButtonClass}
                aria-expanded={expandedPlace === p.id}
                onClick={() =>
                  setExpandedPlace(expandedPlace === p.id ? null : p.id)
                }
              >
                {expandedPlace === p.id ? 'Ocultar detalhes' : 'Ver detalhes'}
              </button>
              <button
                type="button"
                className={secondaryButtonClass}
                onClick={() => startEditPlace(p)}
              >
                Editar
              </button>
              <button
                type="button"
                className={secondaryButtonClass}
                onClick={() => setConfirmPlace(p.id)}
              >
                <Icon name="trash" size={17} />
                Eliminar
              </button>
            </div>
            {expandedPlace === p.id && (
              <p className="mt-3 break-words text-muted">{p.value}</p>
            )}
            {confirmPlace === p.id && (
              <div className="mt-3 rounded-lg bg-red-50 p-3">
                <p className="mb-2 text-red-900">
                  Eliminar este local?
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={secondaryButtonClass}
                    onClick={() => setConfirmPlace(null)}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    className="min-h-11 rounded-lg bg-red-800 px-3 font-semibold text-white"
                    onClick={() => {
                      removePlace(p.id)
                      setConfirmPlace(null)
                    }}
                  >
                    Confirmar eliminação
                  </button>
                </div>
              </div>
            )}
          </article>
        ))}
        {filteredPlaces.length === 0 && (
          <p className={`${panelClass} p-5 text-muted`}>
            {normalizedQuery
              ? `Nenhum local encontrado para "${query.trim()}".`
              : 'Nenhum local registado.'}
          </p>
        )}
      </section>
    </>
  )
}
