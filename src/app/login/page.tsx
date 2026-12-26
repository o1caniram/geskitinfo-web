'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Brand } from '@/components/ui/brand'
import { setAuthData } from '@/lib/auth'
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google'

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleGoogleSuccess = async (credentialResponse: any) => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('http://localhost:8080/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: credentialResponse.credential })
      })

      if (res.ok) {
        const data = await res.json()
        if (data.user.role !== 'ADMIN') {
          setError(`A sua conta (${data.user.email}) tem perfil de ${data.user.role}. O acesso a este painel é restrito a Administradores.`)
          return
        }
        setAuthData(data.accessToken, data.user)
        router.push('/')
      } else {
        const errData = await res.json().catch(() => null)
        setError(errData?.message || 'Falha ao autenticar. Verifique o console ou contacte o administrador.')
      }
    } catch (err) {
      setError('Servidor indisponível. Verifique se o backend está a correr.')
    } finally {
      setLoading(false)
    }
  }

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '180933697003-ejd7v3tak0i5p6fh3h76gdc1hkfd90sp.apps.googleusercontent.com'

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#f8f9fa] p-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl shadow-black/5 ring-1 ring-black/5">
          <div className="mb-8 flex justify-center">
            <Brand />
          </div>

          <div className="mb-8 text-center">
            <h1 className="text-2xl font-bold text-ink">Acesso Reservado</h1>
            <p className="mt-2 text-sm text-muted">Autenticação necessária para acesso ao painel de administração.</p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-900 border border-red-200 text-center">
              {error}
            </div>
          )}

          <div className="flex justify-center my-4">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setError('A autenticação com Google falhou')}
              useOneTap
            />
          </div>

          {loading && (
             <p className="mt-4 text-center text-sm font-medium text-muted">A verificar credenciais no servidor...</p>
          )}

          <p className="mt-8 text-center text-xs text-muted">
            Acesso restrito ao perfil de Administrador do sistema DTI.
          </p>
        </div>
      </div>
    </GoogleOAuthProvider>
  )
}
