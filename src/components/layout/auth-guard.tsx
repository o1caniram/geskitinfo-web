'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getAuthToken, getAuthUser } from '@/lib/auth'

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [authorized, setAuthorized] = useState(false)

  useEffect(() => {
    const token = getAuthToken()
    const user = getAuthUser()

    if (!token || !user) {
      router.push('/login')
    } else if (user.role !== 'ADMIN') {
      // Opcional: Se for necessário apenas ADMIN
      router.push('/login')
    } else {
      setAuthorized(true)
    }
  }, [router])

  if (!authorized) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <p className="text-muted">A verificar autenticação...</p>
      </div>
    )
  }

  return <>{children}</>
}
