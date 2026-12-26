'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/layout/page-header'
import { panelClass } from '@/lib/styles'
import { fetchWithAuth } from '@/lib/auth'

export default function PerfilPage() {
  const [profile, setProfile] = useState<{name: string, role: string, initials: string, email: string} | null>(null)

  useEffect(() => {
    fetchWithAuth('http://localhost:8080/api/users/me')
      .then(res => res.json())
      .then(data => {
        if (data && data.name) {
          const initials = data.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase()
          setProfile({
            name: data.name,
            email: data.email,
            role: data.role === 'TECNICO_DTI' ? 'Técnico DTI' : data.role === 'ADMIN' ? 'Administrador' : 'Funcionário',
            initials
          })
        }
      })
      .catch(err => {
        console.error('Failed to fetch profile', err)
      })
  }, [])

  return (
    <>
      <PageHeader
        title="Perfil"
        description="Consulte os dados do seu perfil no sistema."
      />
      <section className={`${panelClass} max-w-xl p-5`}>
        {profile ? (
          <>
            <div className="flex items-center gap-4">
              <span className="grid size-14 place-items-center rounded-full bg-amber-100 font-bold text-xl text-amber-900">
                {profile.initials}
              </span>
              <div>
                <h2 className="font-bold text-lg">{profile.name}</h2>
                <p className="text-muted">{profile.role} · {profile.email}</p>
              </div>
            </div>
            <p className="mt-4 border-t border-line pt-4 text-muted">
              Você está autenticado no sistema. Em breve será possível alterar a sua imagem de perfil.
            </p>
          </>
        ) : (
          <p className="py-4 text-muted">A carregar dados do perfil...</p>
        )}
      </section>
    </>
  )
}
