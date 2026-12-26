import type { Metadata } from 'next'
import { Suspense } from 'react'
import { PlacesView } from '@/components/views/places-view'

export const metadata: Metadata = {
  title: 'Locais',
}

export default function LocaisPage() {
  return (
    <Suspense fallback={<p className="p-5 text-muted">A carregar locais…</p>}>
      <PlacesView />
    </Suspense>
  )
}
