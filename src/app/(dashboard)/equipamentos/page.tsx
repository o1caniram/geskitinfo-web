import type { Metadata } from 'next'
import { EquipmentView } from '@/components/views/equipment-view'

export const metadata: Metadata = {
  title: 'Equipamentos',
}

export default function EquipamentosPage() {
  return <EquipmentView />
}
