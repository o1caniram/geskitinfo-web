import type { Metadata } from 'next'
import { NotificationsView } from '@/components/views/notifications-view'

export const metadata: Metadata = {
  title: 'Notificações',
}

export default function NotificacoesPage() {
  return <NotificationsView />
}
