import type { Metadata } from 'next'
import { OverviewView } from '@/components/views/overview-view'

export const metadata: Metadata = {
  title: 'Visão geral',
}

export default function HomePage() {
  return <OverviewView />
}
