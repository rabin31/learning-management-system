"use client"

import { useEffect, useState } from 'react'
import {
  Users, Search, Pencil, Trash2, X, Check, Shield,
  GraduationCap, BookOpen, Loader2, AlertCircle, RefreshCw
} from 'lucide-react'

interface User {
  _id: string
  name: string
  email: string
  role: 'student' | 'instructor' | 'admin'
  profilePicture?: string
}

const ROLE_STYLES: Record<string, { label: string; className: string; icon: React.ReactNode }> = {
  admin: {
    label: 'Admin',
    className: 'bg-white text-orange-500 border-orange-300',
    icon: <Shield className="w-3 h-3" />,
  },
  instructor: {
    label: 'Instructor',
    className: 'bg-white text-gray-700 border-gray-300',
    icon: <BookOpen className="w-3 h-3" />,
  },
  student: {
    label: 'Student',
    className: 'bg-white text-green-600 border-green-300',
    icon: <GraduationCap className="w-3 h-3" />,
  },
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [filtered, setFiltered] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [editUser, setEditUser] = useState<User | null>(null)
  const [editForm, setEditForm] = useState({ name: '', email: '', role: '' })
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  const getToken = () => typeof window !== 'undefined' ? localStorage.getItem('admin_token') : ''

  useEffect(() => { fetchUsers() }, [])

  useEffect(() => {
    let result = users
    if (search) result = result.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
    if (roleFilter !== 'all') result = result.filter(u => u.role === roleFilter)
    setFiltered(result)
  }, [search, roleFilter, users])

  const fetchUsers = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/admin/users', {
        headers: { Authorization: `Bearer ${getToken()}` }
      })
      const data = await res.json()
      if (data.success) {
        setUsers(data.data)
        setFiltered(data.data)
        setError('')
      }
    } catch {
      setError('Failed to load users')
      showToast('Failed to load users', 'error')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    setError('')
    fetchUsers()
  }

  const showToast = (msg: string, type: 'success' | 'error') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const openEdit = (user: User) => {
    setEditUser(user)
    setEditForm({ name: user.name, email: user.email, role: user.role })
  }

  const handleSave = async () => {
    if (!editUser) return
    setSaving(true)
    try {
      const res = await fetch(`http://localhost:3000/api/admin/users/${editUser._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify(editForm)
      })
      const data = await res.json()
      if (data.success) {
        setUsers(prev => prev.map(u => u._id === editUser._id ? data.data : u))
        setEditUser(null)
        showToast('User updated successfully', 'success')
      } else showToast(data.error, 'error')
    } catch { showToast('Update failed', 'error') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:3000/api/admin/users/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` }
      })
      const data = await res.json()
      if (data.success) {
        setUsers(prev => prev.filter(u => u._id !== id))
        setDeleteConfirm(null)
        showToast('User deleted', 'success')
      } else showToast(data.error, 'error')
    } catch { showToast('Delete failed', 'error') }
  }

  const handleRoleChange = async (id: string, role: string) => {
    try {
      const res = await fetch(`http://localhost:3000/api/admin/users/${id}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ role })
      })
      const data = await res.json()
      if (data.success) {
        setUsers(prev => prev.map(u => u._id === id ? { ...u, role: role as User['role'] } : u))
        showToast('Role updated', 'success')
      }
    } catch { showToast('Role update failed', 'error') }
  }

  const roleCounts = {
    all: users.length,
    student: users.filter(u => u.role === 'student').length,
    instructor: users.filter(u => u.role === 'instructor').length,
    admin: users.filter(u => u.role === 'admin').length,
  }

  if (loading && !refreshing) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-orange-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading users...</p>
        </div>
      </div>
    )
  }

  const roleCards = [
    { key: 'all', label: 'All Users', icon: Users, highlight: false },
    { key: 'student', label: 'Students', icon: GraduationCap, highlight: false },
    { key: 'instructor', label: 'Instructors', icon: BookOpen, highlight: false },
    { key: 'admin', label: 'Admins', icon: Shield, highlight: true },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-lg shadow-lg text-sm font-medium
          ${toast.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="bg-white p-6 border-b">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">User Management</h1>
              <p className="text-gray-600 mt-1">{users.length} total users registered in the platform</p>
            </div>
            <div className="flex items-center gap-3">
              {error && (
                <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 px-3 py-1.5 rounded-lg">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </div>
              )}
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6 bg-gray-50">
        {/* Role Filter Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {roleCards.map(r => {
            const Icon = r.icon
            const count = roleCounts[r.key as keyof typeof roleCounts]
            const isActive = roleFilter === r.key

            if (r.highlight) {
              return (
                <button
                  key={r.key}
                  onClick={() => setRoleFilter(r.key)}
                  className={`bg-[#FD7623] rounded-xl p-4 shadow-sm border text-left transition-all
                    ${isActive ? 'ring-2 ring-orange-300 ring-offset-2' : 'hover:shadow-md'}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white rounded-lg">
                      <Icon className="h-6 w-6 text-[#FD7623]" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-100">{r.label}</p>
                      <p className="text-2xl font-bold text-white">{count}</p>
                    </div>
                  </div>
                </button>
              )
            }

            return (
              <button
                key={r.key}
                onClick={() => setRoleFilter(r.key)}
                className={`bg-white rounded-md p-4 shadow-sm border text-left transition-all
                  ${isActive ? 'border-orange-300 ring-2 ring-orange-100' : 'hover:shadow-md'}`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-[#FD7623] rounded-md">
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-800">{count}</p>
                    <p className="text-sm text-gray-600">{r.label}</p>
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {/* Search */}
        <div className="bg-white border text-black border-gray-200 rounded-lg p-4 mb-6 hover:shadow-sm transition-shadow">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or email…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
            />
          </div>
        </div>

        {/* Section Title */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800">
            {filtered.length === 0 ? 'No Users Found' : 'Users'}
          </h2>
          {filtered.length > 0 && (
            <p className="text-sm text-gray-600">
              {filtered.length} user{filtered.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* Table */}
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
          {filtered.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <Users className="w-16 h-16 mx-auto mb-3 text-gray-300" />
              <p className="text-sm">No users found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="text-left text-xs font-semibold text-gray-600 px-6 py-3.5 uppercase tracking-wider">User</th>
                    <th className="text-left text-xs font-semibold text-gray-600 px-6 py-3.5 uppercase tracking-wider hidden md:table-cell">Email</th>
                    <th className="text-left text-xs font-semibold text-gray-600 px-6 py-3.5 uppercase tracking-wider">Role</th>
                    <th className="text-left text-xs font-semibold text-gray-600 px-6 py-3.5 uppercase tracking-wider hidden lg:table-cell">Change Role</th>
                    <th className="text-right text-xs font-semibold text-gray-600 px-6 py-3.5 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map(user => {
                    const roleStyle = ROLE_STYLES[user.role]
                    return (
                      <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                              {user.name?.charAt(0)?.toUpperCase()}
                            </div>
                            <span className="font-medium text-gray-800 text-sm">{user.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 hidden md:table-cell">{user.email}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold border ${roleStyle.className}`}>
                            {roleStyle.icon}{roleStyle.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 hidden lg:table-cell">
                          <select
                            value={user.role}
                            onChange={e => handleRoleChange(user._id, e.target.value)}
                            className="text-xs rounded-lg border border-gray-200 text-black px-2 py-1.5 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400 cursor-pointer"
                          >
                            <option value="student">Student</option>
                            <option value="instructor">Instructor</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => openEdit(user)}
                              className="p-2 rounded-lg hover:bg-orange-50 text-gray-400 hover:text-orange-500 transition-colors"
                              title="Edit user"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(user._id)}
                              className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                              title="Delete user"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {editUser && (
        <div className="fixed inset-0 bg-black/40 text-black backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-md border border-gray-200">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="font-semibold text-gray-800 text-lg">Edit User</h3>
              <button
                onClick={() => setEditUser(null)}
                className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {[
                { label: 'Name', key: 'name', type: 'text' },
                { label: 'Email', key: 'email', type: 'email' },
              ].map(field => (
                <div key={field.key}>
                  <label className="text-xs font-semibold text-gray-600 mb-1.5 block uppercase tracking-wide">
                    {field.label}
                  </label>
                  <input
                    type={field.type}
                    value={editForm[field.key as keyof typeof editForm]}
                    onChange={e => setEditForm(f => ({ ...f, [field.key]: e.target.value }))}
                    className="w-full px-4 py-2.5 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
                  />
                </div>
              ))}
              <div>
                <label className="text-xs font-semibold text-gray-600 mb-1.5 block uppercase tracking-wide">Role</label>
                <select
                  value={editForm.role}
                  onChange={e => setEditForm(f => ({ ...f, role: e.target.value }))}
                  className="w-full px-4 py-2.5 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400 bg-white"
                >
                  <option value="student">Student</option>
                  <option value="instructor">Instructor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 px-6 pb-6">
              <button
                onClick={() => setEditUser(null)}
                className="flex-1 px-4 py-2.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 px-4 py-2.5 rounded-lg bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600 disabled:opacity-60 flex items-center justify-center gap-2 transition-colors"
              >
                {saving
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : <Check className="w-4 h-4" />}
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-sm p-6 text-center border border-gray-200">
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-5 h-5 text-red-500" />
            </div>
            <h3 className="font-semibold text-gray-800 mb-1 text-lg">Delete User?</h3>
            <p className="text-sm text-gray-500 mb-6">
              This is permanent. All their enrollments will also be removed.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 px-4 py-2.5 rounded-lg bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
