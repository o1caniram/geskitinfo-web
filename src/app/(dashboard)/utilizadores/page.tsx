'use client'

import { useState, useEffect } from 'react'
import { PageHeader } from '@/components/layout/page-header'
import { Icon } from '@/components/ui/icon'
import { fetchWithAuth } from '@/lib/auth'

type UserRole = 'FUNCIONARIO' | 'TECNICO_DTI' | 'ADMIN'

interface User {
  id: string
  name: string
  email: string
  departmentName?: string
  role: UserRole
}

export default function UtilizadoresPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const response = await fetchWithAuth('http://localhost:8080/api/users')
      if (response.ok) {
        const data = await response.json()
        setUsers(data)
      } else {
        setUsers([])
      }
    } catch (error) {
      console.error('Failed to fetch users', error)
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    try {
      const response = await fetchWithAuth(`http://localhost:8080/api/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ role: newRole })
      })

      if (response.ok) {
        setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u))
      } else {
        alert('Erro ao alterar permissão do utilizador')
      }
    } catch (error) {
      console.error('Error updating role', error)
      alert('Falha ao comunicar com o servidor')
    }
  }

  return (
    <>
      <PageHeader
        title="Gestão de Utilizadores"
        description="Controle os acessos e defina as permissões dos utilizadores (Técnicos, Funcionários e Administradores)."
      />

      <div className="rounded-xl border border-line bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f8f9fa] border-b border-line font-medium text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Nome</th>
                <th className="px-4 py-3 font-medium">Email institucional</th>
                <th className="px-4 py-3 font-medium">Departamento</th>
                <th className="px-4 py-3 font-medium">Permissão</th>
                <th className="px-4 py-3 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted">A carregar utilizadores...</td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted">Nenhum utilizador encontrado.</td>
                </tr>
              ) : (
                users.map(user => (
                  <tr key={user.id} className="hover:bg-canvas/50">
                    <td className="px-4 py-3 font-medium text-ink">{user.name}</td>
                    <td className="px-4 py-3 text-muted">{user.email}</td>
                    <td className="px-4 py-3 text-muted">{user.departmentName || 'Não definido'}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                        user.role === 'ADMIN' ? 'bg-red-50 text-red-700 ring-red-600/20' :
                        user.role === 'TECNICO_DTI' ? 'bg-blue-50 text-blue-700 ring-blue-600/20' :
                        'bg-gray-50 text-gray-600 ring-gray-500/20'
                      }`}>
                        {user.role === 'TECNICO_DTI' ? 'TÉCNICO DTI' : user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <select
                        className="rounded-md border border-line bg-white px-2 py-1 text-sm shadow-sm hover:bg-canvas focus:outline-none focus:ring-2 focus:ring-primary"
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                      >
                        <option value="FUNCIONARIO">Tornar Funcionário</option>
                        <option value="TECNICO_DTI">Tornar Técnico DTI</option>
                        <option value="ADMIN">Tornar Admin</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}