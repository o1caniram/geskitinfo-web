'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useGesKit } from '@/context/geskit-context'
import { DEPARTMENTS, PEOPLE, getItemName } from '@/data/mock-data'
import { formatShortDate, getDayIso } from '@/lib/date'
import { formatOrderCode, isOrderActive } from '@/lib/orders'
import {
  fieldClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '@/lib/styles'
import type { PlaceMode } from '@/types/geskit'
import { OrderBadge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { Icon } from '@/components/ui/icon'

const MODAL_TITLES = {
  new: 'Registar novo pedido',
  receive: 'Receber equipamento',
  place: 'Registar local',
  details: 'Detalhes do pedido',
} as const

export function GesKitModals() {
  const {
    today: contextToday,
    orders,
    modal,
    editingPlace,
    currentOrder,
    availableDevices,
    closeModal,
    openOrderDetails,
    addOrder,
    updateOrder,
    addPlace,
    updatePlace,
  } = useGesKit()

  const [error, setError] = useState('')
  const [placeMode, setPlaceMode] = useState<PlaceMode>('GPS')
  const [detailForm, setDetailForm] = useState<'repasse' | 'ocorrência' | null>(
    null,
  )

  useEffect(() => {
    if (modal === 'place') {
      setPlaceMode(editingPlace?.mode === 'Wi-Fi' || editingPlace?.mode === 'WIFI' ? 'Wi-Fi' : 'GPS')
      setError('')
    }
  }, [modal, editingPlace])

  if (!modal) return null

  const today = contextToday || getDayIso()

  const handleClose = () => {
    setError('')
    setDetailForm(null)
    closeModal()
  }

  function handleAddOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const values = new FormData(e.currentTarget)
    const items = values.getAll('item').map(String)
    if (!items.length) {
      setError('Seleccione pelo menos um equipamento.')
      return
    }
    const personIndex = Number(values.get('person'))
    setError('')
    setDetailForm(null)
    addOrder({
      personIndex,
      due: String(values.get('due')),
      items,
    })
  }

  function handleReceiveSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const code = String(new FormData(e.currentTarget).get('code'))
      .trim()
      .toUpperCase()
    const found = orders.find(
      (o) =>
        (o.id === code || o.id.split('-').at(-1) === code.padStart(4, '0')) &&
        isOrderActive(o),
    )
    if (found) {
      setError('')
      setDetailForm(null)
      openOrderDetails(found.id)
    } else {
      setError('Nenhum empréstimo activo encontrado com este código.')
    }
  }

  function handleAddPlace(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const name = String(data.get('name')).trim()
    const value =
      placeMode === 'GPS'
        ? `${data.get('lat')}, ${data.get('lon')} · raio de ${data.get('radius')} m`
        : String(data.get('wifi')).trim()

    if (!name || !value) {
      setError('Preencha os dados do local.')
      return
    }
    setError('')
    if (editingPlace) {
      updatePlace(editingPlace.id, { name, mode: placeMode, value })
    } else {
      addPlace({ name, mode: placeMode, value })
    }
  }

  const dialogTitle =
    modal === 'place' && editingPlace ? 'Editar local' : MODAL_TITLES[modal]

  return (
    <Dialog key={`${modal}-${editingPlace?.id ?? 'new'}`} title={dialogTitle} close={handleClose}>
      {modal === 'new' && (
        <form className="space-y-4" onSubmit={handleAddOrder}>
          <label className="block font-semibold">
            Solicitante
            <select
              className={`${fieldClass} mt-1 font-normal`}
              name="person"
              required
            >
              {PEOPLE.map((p, i) => (
                <option key={p} value={i}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          <label className="block font-semibold">
            Data prevista de devolução
            <input
              className={`${fieldClass} mt-1 font-normal`}
              type="date"
              name="due"
              min={today}
              defaultValue={getDayIso(2)}
              required
            />
          </label>
          <fieldset className="rounded-xl border border-line px-3">
            <legend className="px-1 font-semibold">
              Equipamentos disponíveis
            </legend>
            <div className="max-h-44 overflow-y-auto">
              {availableDevices.map(([id, name]) => (
                <label key={id} className="flex min-h-11 items-center gap-2">
                  <input
                    type="checkbox"
                    name="item"
                    value={id}
                    className="size-4 accent-[#a57100]"
                  />
                  {name}
                </label>
              ))}
              {availableDevices.length === 0 && (
                <p className="py-2 text-muted">Sem equipamentos disponíveis.</p>
              )}
            </div>
          </fieldset>
          {error && (
            <p role="alert" className="text-red-800">
              {error}
            </p>
          )}
          <button
            type="submit"
            className={primaryButtonClass}
            disabled={!availableDevices.length}
          >
            <Icon name="plus" size={17} />
            Registar pedido
          </button>
        </form>
      )}

      {modal === 'receive' && (
        <form className="space-y-4" onSubmit={handleReceiveSearch}>
          <p className="text-muted">
            Introduza o código apresentado presencialmente pelo solicitante.
          </p>
          <label className="block font-semibold">
            Código do pedido
            <input
              name="code"
              className={`${fieldClass} mt-1 font-normal`}
              placeholder={orders.find(isOrderActive)?.id ?? formatOrderCode(412)}
              required
            />
          </label>
          {error && (
            <p role="alert" className="text-red-800">
              {error}
            </p>
          )}
          <button type="submit" className={primaryButtonClass}>
            Pesquisar pedido
          </button>
        </form>
      )}

      {modal === 'place' && (
        <form className="space-y-4" onSubmit={handleAddPlace}>
          <label className="block font-semibold">
            Nome do local
            <input
              className={`${fieldClass} mt-1`}
              name="name"
              defaultValue={editingPlace?.name ?? ''}
              required
            />
          </label>
          <label className="block font-semibold">
            Tipo de detecção
            <select
              className={`${fieldClass} mt-1`}
              value={placeMode}
              onChange={(e) => setPlaceMode(e.target.value as PlaceMode)}
            >
              <option value="GPS">GPS</option>
              <option value="Wi-Fi">Wi-Fi</option>
            </select>
          </label>
          {placeMode === 'GPS' ? (
            <div className="grid grid-cols-2 gap-3">
              <label>
                Latitude
                <input
                  className={`${fieldClass} mt-1`}
                  type="number"
                  step="any"
                  min="-90"
                  max="90"
                  name="lat"
                  defaultValue={editingPlace?.latitude ?? ''}
                  required
                />
              </label>
              <label>
                Longitude
                <input
                  className={`${fieldClass} mt-1`}
                  type="number"
                  step="any"
                  min="-180"
                  max="180"
                  name="lon"
                  defaultValue={editingPlace?.longitude ?? ''}
                  required
                />
              </label>
              <label className="col-span-2">
                Raio (metros)
                <input
                  className={`${fieldClass} mt-1`}
                  type="number"
                  min="1"
                  name="radius"
                  defaultValue={editingPlace?.radius ?? ''}
                  required
                />
              </label>
            </div>
          ) : (
            <label>
              Identificadores Wi-Fi (SSID)
              <input
                className={`${fieldClass} mt-1`}
                name="wifi"
                defaultValue={editingPlace?.wifiSsids?.join(', ') ?? ''}
                required
              />
            </label>
          )}
          {error && (
            <p role="alert" className="text-red-800">
              {error}
            </p>
          )}
          <button type="submit" className={primaryButtonClass}>
            {editingPlace ? 'Guardar alterações' : 'Guardar local'}
          </button>
        </form>
      )}

      {modal === 'details' && currentOrder && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-canvas p-3">
            <strong className="font-code">{currentOrder.id}</strong>
            <OrderBadge order={currentOrder} today={today} />
          </div>

          <dl className="grid grid-cols-2 gap-3">
            {[
              ['Solicitante', currentOrder.person],
              ['Departamento', currentOrder.department],
              ['Data do pedido', formatShortDate(currentOrder.created)],
              ['Devolução prevista', formatShortDate(currentOrder.due)],
              ['Técnico DTI', 'Hélcio da Silva'],
              ['Local de devolução', 'Gabinete DTI – Bloco B'],
              ...(currentOrder.from
                ? [['Repassado por', currentOrder.from]]
                : []),
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-muted">{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="border-t border-line pt-3">
            <h3 className="font-bold">
              Equipamentos ({currentOrder.items.length})
            </h3>
            <ul className="mt-1 space-y-1 text-muted">
              {currentOrder.items.map((id) => (
                <li key={id}>
                  {getItemName(id)} · {id}
                </li>
              ))}
            </ul>
          </div>

          {currentOrder.note && (
            <div className="break-words rounded-xl bg-amber-50 p-3">
              <strong>Ocorrência</strong>
              <p>{currentOrder.note}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {currentOrder.status === 'Aguardando levantamento' && (
              <button
                type="button"
                className={primaryButtonClass}
                onClick={() => {
                  updateOrder(
                    currentOrder.id,
                    { status: 'Pendente' },
                    'Levantamento confirmado nesta sessão.',
                  )
                  setDetailForm(null)
                }}
              >
                Confirmar levantamento
              </button>
            )}
            {isOrderActive(currentOrder) && (
              <>
                <button
                  type="button"
                  className={primaryButtonClass}
                  onClick={() => {
                    updateOrder(
                      currentOrder.id,
                      {
                        status:
                          currentOrder.status === 'Repassado'
                            ? 'Arquivado'
                            : 'Devolvido',
                      },
                      'Recepção realizada com sucesso nesta sessão.',
                    )
                    setDetailForm(null)
                  }}
                >
                  Confirmar recepção
                </button>
                <button
                  type="button"
                  className={secondaryButtonClass}
                  aria-expanded={detailForm === 'repasse'}
                  onClick={() =>
                    setDetailForm(detailForm === 'repasse' ? null : 'repasse')
                  }
                >
                  Repassar pedido
                </button>
              </>
            )}
            {(isOrderActive(currentOrder) ||
              currentOrder.status === 'Aguardando levantamento') && (
              <button
                type="button"
                className={secondaryButtonClass}
                aria-expanded={detailForm === 'ocorrência'}
                onClick={() =>
                  setDetailForm(
                    detailForm === 'ocorrência' ? null : 'ocorrência',
                  )
                }
              >
                Reportar problema
              </button>
            )}
          </div>

          {detailForm === 'repasse' && (
            <form
              className="space-y-3 rounded-xl bg-canvas p-3"
              onSubmit={(e) => {
                e.preventDefault()
                const personIndex = Number(
                  new FormData(e.currentTarget).get('recipient'),
                )
                updateOrder(
                  currentOrder.id,
                  {
                    status: 'Repassado',
                    from: currentOrder.person,
                    person: PEOPLE[personIndex],
                    department: DEPARTMENTS[personIndex % DEPARTMENTS.length],
                  },
                  'Repasse registado nesta sessão.',
                )
                setDetailForm(null)
              }}
            >
              <label className="block font-semibold">
                Novo responsável
                <select
                  name="recipient"
                  className={`${fieldClass} mt-1`}
                  required
                >
                  {PEOPLE.map(
                    (p, i) =>
                      p !== currentOrder.person && (
                        <option key={p} value={i}>
                          {p}
                        </option>
                      ),
                  )}
                </select>
              </label>
              <button type="submit" className={primaryButtonClass}>
                Confirmar repasse
              </button>
            </form>
          )}

          {detailForm === 'ocorrência' && (
            <form
              className="space-y-3 rounded-xl bg-canvas p-3"
              onSubmit={(e) => {
                e.preventDefault()
                const note = String(
                  new FormData(e.currentTarget).get('note'),
                ).trim()
                if (note) {
                  updateOrder(
                    currentOrder.id,
                    { note },
                    'Ocorrência registada nesta sessão.',
                  )
                  setDetailForm(null)
                }
              }}
            >
              <label className="block font-semibold">
                Descrição do problema
                <textarea
                  className={`${fieldClass} mt-1 py-2`}
                  name="note"
                  rows={3}
                  defaultValue={currentOrder.note}
                  required
                />
              </label>
              <button type="submit" className={primaryButtonClass}>
                Guardar ocorrência
              </button>
            </form>
          )}
        </div>
      )}
    </Dialog>
  )
}
