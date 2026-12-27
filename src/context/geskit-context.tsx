'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import {
  DEPARTMENTS,
  DEVICES,
  INITIAL_ORDERS,
  PEOPLE,
} from '@/data/mock-data'
import { getDayIso } from '@/lib/date'
import { formatOrderCode, isOrderActive, isOrderLate } from '@/lib/orders'
import { fetchWithAuth } from '@/lib/auth'
import type { Equipment, ModalState, Order, Place, PlaceMode } from '@/types/geskit'

interface CreateOrderInput {
  personIndex: number
  due: string
  items: string[]
}

interface CreatePlaceInput {
  name: string
  mode: PlaceMode
  value: string
}

interface SaveEquipmentInput {
  code: string
  name: string
  category: string
  brandModel?: string
  description?: string
  physicalState: string
  available: boolean
}

interface GesKitContextValue {
  today: string
  orders: Order[]
  places: Place[]
  equipments: Equipment[]
  readAlerts: string[]
  modal: ModalState
  editingPlace: Place | null
  editingEquipment: Equipment | null
  selectedOrderId: string
  currentOrder: Order | undefined
  notice: string
  alerts: Order[]
  unreadCount: number
  usedDeviceCodes: Set<string>
  availableDevices: (typeof DEVICES)[number][]
  openModal: (next: ModalState) => void
  startEditPlace: (place: Place) => void
  startEditEquipment: (equipment: Equipment) => void
  closeModal: () => void
  openOrderDetails: (id: string) => void
  addOrder: (input: CreateOrderInput) => Order
  updateOrder: (id: string, change: Partial<Order>, message: string) => void
  addPlace: (input: CreatePlaceInput) => Promise<void>
  updatePlace: (id: string | number, input: CreatePlaceInput) => Promise<void>
  removePlace: (id: string | number) => Promise<void>
  refreshPlaces: () => Promise<void>
  addEquipment: (input: SaveEquipmentInput) => Promise<void>
  updateEquipment: (id: string, input: SaveEquipmentInput) => Promise<void>
  removeEquipment: (id: string) => Promise<void>
  refreshEquipments: () => Promise<void>
  markAllAlertsRead: () => void
  openAlert: (order: Order) => void
  showNotice: (message: string) => void
}

const GesKitContext = createContext<GesKitContextValue | null>(null)

const emptySubscribe = () => () => {}
const getServerToday = () => ''

export function GesKitProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS)
  const [places, setPlaces] = useState<Place[]>([])
  const [equipments, setEquipments] = useState<Equipment[]>([])
  const [readAlerts, setReadAlerts] = useState<string[]>([])
  const [modal, setModal] = useState<ModalState>(null)
  const [editingPlace, setEditingPlace] = useState<Place | null>(null)
  const [editingEquipment, setEditingEquipment] = useState<Equipment | null>(null)
  const [selectedOrderId, setSelectedOrderId] = useState('')
  const [notice, setNotice] = useState('')

  const today = useSyncExternalStore(emptySubscribe, getDayIso, getServerToday)

  const mapLocationToPlace = useCallback((loc: any): Place => ({
    id: loc.id,
    name: loc.name,
    mode: loc.type === 'WIFI' ? 'Wi-Fi' : 'GPS',
    value:
      loc.type === 'WIFI'
        ? `SSID: ${loc.wifiSsids?.join(', ') || '—'}`
        : loc.latitude != null && loc.longitude != null
          ? `${loc.latitude}, ${loc.longitude} · Raio ${loc.radius ?? 0}m`
          : 'Coordenadas não definidas',
    latitude: loc.latitude ?? null,
    longitude: loc.longitude ?? null,
    radius: loc.radius ?? null,
    wifiSsids: Array.isArray(loc.wifiSsids) ? loc.wifiSsids : null,
  }), [])

  const refreshPlaces = useCallback(async () => {
    try {
      const res = await fetchWithAuth('http://localhost:8080/api/locations')
      const data = await res.json()
      if (Array.isArray(data)) {
        setPlaces(data.map(mapLocationToPlace))
      }
    } catch (err) {
      console.error('Failed to fetch locations', err)
    }
  }, [mapLocationToPlace])

  const refreshEquipments = useCallback(async () => {
    try {
      const res = await fetchWithAuth('http://localhost:8080/api/equipments')
      const data = await res.json()
      if (Array.isArray(data)) {
        setEquipments(data)
      }
    } catch (err) {
      console.error('Failed to fetch equipments', err)
    }
  }, [])

  useEffect(() => {
    refreshPlaces()
    refreshEquipments()
  }, [refreshPlaces, refreshEquipments])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 5000)
    return () => window.clearTimeout(timer)
  }, [notice])

  const openModal = useCallback((next: ModalState) => {
    setEditingPlace(null)
    setEditingEquipment(null)
    setModal(next)
  }, [])

  const startEditPlace = useCallback((place: Place) => {
    setEditingEquipment(null)
    setEditingPlace(place)
    setModal('place')
  }, [])

  const startEditEquipment = useCallback((equipment: Equipment) => {
    setEditingPlace(null)
    setEditingEquipment(equipment)
    setModal('equipment')
  }, [])

  const closeModal = useCallback(() => {
    setEditingPlace(null)
    setEditingEquipment(null)
    setModal(null)
  }, [])

  const openOrderDetails = useCallback((id: string) => {
    setSelectedOrderId(id)
    setModal('details')
  }, [])

  const addOrder = useCallback(
    ({ personIndex, due, items }: CreateOrderInput): Order => {
      const nextNum =
        Math.max(
          ...orders.map((o) => Number(o.id.split('-').at(-1)) || 0),
          0,
        ) + 1
      const currentDay = today || getDayIso()
      const newOrder: Order = {
        id: formatOrderCode(nextNum),
        person: PEOPLE[personIndex],
        department: DEPARTMENTS[personIndex % DEPARTMENTS.length],
        items,
        created: currentDay,
        due,
        status: 'Aguardando levantamento',
      }
      setOrders((prev) => [newOrder, ...prev])
      setSelectedOrderId(newOrder.id)
      setModal('details')
      setNotice(`Pedido ${newOrder.id} registado nesta sessão.`)
      return newOrder
    },
    [orders, today],
  )

  const updateOrder = useCallback(
    (id: string, change: Partial<Order>, message: string) => {
      setOrders((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...change } : item)),
      )
      setNotice(message)
    },
    [],
  )

  const buildLocationPayload = ({ name, mode, value }: CreatePlaceInput) => {
    const type = mode === 'Wi-Fi' || mode === 'WIFI' ? 'WIFI' : 'GPS'

    let latitude = null, longitude = null, radius = null, wifiSsids = null

    if (type === 'GPS') {
      const [coords, rad] = value.split('·').map(s => s.trim())
      const [lat, lng] = coords.split(',').map(s => parseFloat(s.trim()))
      latitude = lat
      longitude = lng
      radius = parseFloat(rad?.replace(/[^0-9.]/g, '') || '0')
    } else {
      wifiSsids = value.replace('SSID:', '').split(',').map(s => s.trim()).filter(Boolean)
    }

    return { name, type, latitude, longitude, radius, wifiSsids }
  }

  const addPlace = useCallback(async (input: CreatePlaceInput) => {
    try {
      const payload = buildLocationPayload(input)
      const res = await fetchWithAuth('http://localhost:8080/api/locations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        const loc = await res.json()
        setPlaces((prev) => [...prev, mapLocationToPlace(loc)])
        setEditingPlace(null)
        setModal(null)
        setNotice('Local registado no servidor.')
      } else {
        const errBody = await res.json().catch(() => null)
        throw new Error(errBody?.message || 'Falha ao registar local.')
      }
    } catch (e: any) {
      console.error(e)
      setNotice(e?.message || 'Erro ao comunicar com o servidor.')
    }
  }, [mapLocationToPlace])

  const updatePlace = useCallback(async (id: string | number, input: CreatePlaceInput) => {
    try {
      const payload = buildLocationPayload(input)
      const res = await fetchWithAuth(`http://localhost:8080/api/locations/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        const loc = await res.json()
        const updated = mapLocationToPlace(loc)
        setPlaces((prev) => prev.map((p) => (p.id === id ? updated : p)))
        setEditingPlace(null)
        setModal(null)
        setNotice('Local actualizado no servidor.')
      } else {
        const errBody = await res.json().catch(() => null)
        throw new Error(errBody?.message || 'Falha ao actualizar local.')
      }
    } catch (e: any) {
      console.error(e)
      setNotice(e?.message || 'Erro ao comunicar com o servidor.')
    }
  }, [mapLocationToPlace])

  const removePlace = useCallback(async (id: string | number) => {
    try {
      if (typeof id === 'string') {
        const res = await fetchWithAuth(`http://localhost:8080/api/locations/${id}`, { method: 'DELETE' })
        if (res.ok) {
          setPlaces((prev) => prev.filter((place) => place.id !== id))
          setNotice('Local eliminado.')
        } else {
          throw new Error('Falha ao eliminar')
        }
      } else {
        setPlaces((prev) => prev.filter((place) => place.id !== id))
        setNotice('Local eliminado.')
      }
    } catch (e) {
      console.error(e)
      setNotice('Erro ao comunicar com o servidor.')
    }
  }, [])

  const addEquipment = useCallback(async (input: SaveEquipmentInput) => {
    try {
      const res = await fetchWithAuth('http://localhost:8080/api/equipments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      if (res.ok) {
        const created: Equipment = await res.json()
        setEquipments((prev) => [...prev, created])
        setEditingEquipment(null)
        setModal(null)
        setNotice('Equipamento registado no servidor.')
      } else {
        const errBody = await res.json().catch(() => null)
        throw new Error(errBody?.message || 'Falha ao registar equipamento.')
      }
    } catch (e: any) {
      console.error(e)
      setNotice(e?.message || 'Erro ao comunicar com o servidor.')
    }
  }, [])

  const updateEquipment = useCallback(async (id: string, input: SaveEquipmentInput) => {
    try {
      const res = await fetchWithAuth(`http://localhost:8080/api/equipments/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      if (res.ok) {
        const updated: Equipment = await res.json()
        setEquipments((prev) => prev.map((eq) => (eq.id === id ? updated : eq)))
        setEditingEquipment(null)
        setModal(null)
        setNotice('Equipamento actualizado no servidor.')
      } else {
        const errBody = await res.json().catch(() => null)
        throw new Error(errBody?.message || 'Falha ao actualizar equipamento.')
      }
    } catch (e: any) {
      console.error(e)
      setNotice(e?.message || 'Erro ao comunicar com o servidor.')
    }
  }, [])

  const removeEquipment = useCallback(async (id: string) => {
    try {
      const res = await fetchWithAuth(`http://localhost:8080/api/equipments/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setEquipments((prev) => prev.filter((eq) => eq.id !== id))
        setNotice('Equipamento eliminado.')
      } else {
        throw new Error('Falha ao eliminar equipamento.')
      }
    } catch (e: any) {
      console.error(e)
      setNotice(e?.message || 'Erro ao comunicar com o servidor.')
    }
  }, [])

  const alerts = useMemo(
    () =>
      today
        ? orders.filter(
            (o) =>
              isOrderLate(o, today) || (isOrderActive(o) && o.due === today),
          )
        : [],
    [orders, today],
  )

  const unreadCount = useMemo(
    () => alerts.filter((o) => !readAlerts.includes(o.id)).length,
    [alerts, readAlerts],
  )

  const markAllAlertsRead = useCallback(() => {
    setReadAlerts(alerts.map((o) => o.id))
  }, [alerts])

  const openAlert = useCallback((order: Order) => {
    setReadAlerts((prev) =>
      prev.includes(order.id) ? prev : [...prev, order.id],
    )
    setSelectedOrderId(order.id)
    setModal('details')
  }, [])

  const usedDeviceCodes = useMemo(
    () =>
      new Set(
        orders
          .filter(
            (o) => isOrderActive(o) || o.status === 'Aguardando levantamento',
          )
          .flatMap((o) => o.items),
      ),
    [orders],
  )

  const availableDevices = useMemo(
    () => DEVICES.filter(([id]) => !usedDeviceCodes.has(id)),
    [usedDeviceCodes],
  )

  const currentOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId),
    [orders, selectedOrderId],
  )

  const value = useMemo<GesKitContextValue>(
    () => ({
      today,
      orders,
      places,
      equipments,
      readAlerts,
      modal,
      editingPlace,
      editingEquipment,
      selectedOrderId,
      currentOrder,
      notice,
      alerts,
      unreadCount,
      usedDeviceCodes,
      availableDevices,
      openModal,
      startEditPlace,
      startEditEquipment,
      closeModal,
      openOrderDetails,
      addOrder,
      updateOrder,
      addPlace,
      updatePlace,
      removePlace,
      refreshPlaces,
      addEquipment,
      updateEquipment,
      removeEquipment,
      refreshEquipments,
      markAllAlertsRead,
      openAlert,
      showNotice: setNotice,
    }),
    [
      today,
      orders,
      places,
      equipments,
      readAlerts,
      modal,
      editingPlace,
      editingEquipment,
      selectedOrderId,
      currentOrder,
      notice,
      alerts,
      unreadCount,
      usedDeviceCodes,
      availableDevices,
      openModal,
      startEditPlace,
      startEditEquipment,
      closeModal,
      openOrderDetails,
      addOrder,
      updateOrder,
      addPlace,
      updatePlace,
      removePlace,
      refreshPlaces,
      addEquipment,
      updateEquipment,
      removeEquipment,
      refreshEquipments,
      markAllAlertsRead,
      openAlert,
    ],
  )

  return (
    <GesKitContext.Provider value={value}>{children}</GesKitContext.Provider>
  )
}

export function useGesKit(): GesKitContextValue {
  const ctx = useContext(GesKitContext)
  if (!ctx) {
    throw new Error('useGesKit must be used within a GesKitProvider')
  }
  return ctx
}
