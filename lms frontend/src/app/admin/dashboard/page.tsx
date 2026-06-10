"use client"

import { useEffect, useState } from 'react'
import {
  Users, BookOpen, TrendingUp, DollarSign, GraduationCap,
  Award, Loader2, AlertCircle, RefreshCw, CheckCircle, Clock
} from 'lucide-react'

interface Stats {
  users: { total: number; students: number; instructors: number; admins: number }
  courses: { total: number; lessons: number }
  enrollments: { total: number }
  revenue: { total: number }
  recentEnrollments: any[]
  recentUsers: any[]
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('admin_token')
      const res = await fetch('http://localhost:3000/api/admin/stats', {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      if (data.success) {
        setStats(data.data)
        setError('')
      } else {
        setError(data.error)
      }
    } catch {
      setError('Failed to load dashboard data')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    setError('')
    fetchStats()
  }

  if (loading && !refreshing) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-orange-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white p-6 border-b">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
              <p className="text-gray-600 mt-1">Welcome back — here's what's happening on your platform</p>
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

      {/* Body */}
      <div className="max-w-7xl mx-auto px-6 py-6 bg-gray-50">
        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-md p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FD7623] rounded-md">
                <Users className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{stats?.users.total ?? 0}</p>
                <p className="text-sm text-gray-600">Total Users</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {stats?.users.students ?? 0} students · {stats?.users.instructors ?? 0} instructors
            </p>
          </div>

          <div className="bg-white rounded-md p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FD7623] rounded-md">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{stats?.courses.total ?? 0}</p>
                <p className="text-sm text-gray-600">Total Courses</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {stats?.courses.lessons ?? 0} lessons across all courses
            </p>
          </div>

          <div className="bg-white rounded-md p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FD7623] rounded-md">
                <GraduationCap className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{stats?.enrollments.total ?? 0}</p>
                <p className="text-sm text-gray-600">Enrollments</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">Total student enrollments</p>
          </div>

          <div className="bg-[#FD7623] rounded-xl p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-lg">
                <DollarSign className="h-6 w-6 text-[#FD7623]" />
              </div>
              <div>
                <p className="text-sm text-gray-100">Total Revenue</p>
                <p className="text-2xl font-bold text-white">
                  Rs. {(stats?.revenue.total ?? 0).toLocaleString()}
                </p>
              </div>
            </div>
            <p className="text-xs text-orange-100 mt-2">From paid enrollments (eSewa)</p>
          </div>
        </div>

        {/* Bottom Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Recent Users */}
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-orange-500" />
                <h2 className="font-semibold text-gray-800 text-sm">Recent Users</h2>
              </div>
              <a
                href="/admin/users"
                className="text-xs text-orange-500 hover:text-orange-600 font-medium"
              >
                View all
              </a>
            </div>
            <div className="divide-y divide-gray-100">
              {(!stats?.recentUsers || stats.recentUsers.length === 0) && (
                <div className="px-6 py-8 text-center text-gray-400 text-sm">No users yet</div>
              )}
              {stats?.recentUsers.map((user: any) => (
                <div key={user._id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 transition-colors">
                  <div className="w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-800 truncate">{user.name}</div>
                    <div className="text-xs text-gray-500 truncate">{user.email}</div>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-semibold border capitalize
                    ${user.role === 'admin' ? 'bg-white text-orange-500 border-orange-300' :
                      user.role === 'instructor' ? 'bg-white text-gray-700 border-gray-300' :
                      'bg-white text-green-600 border-green-300'}`}>
                    {user.role}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Enrollments */}
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-orange-500" />
                <h2 className="font-semibold text-gray-800 text-sm">Recent Enrollments</h2>
              </div>
              <a
                href="/admin/progress"
                className="text-xs text-orange-500 hover:text-orange-600 font-medium"
              >
                View all
              </a>
            </div>
            <div className="divide-y divide-gray-100">
              {stats?.recentEnrollments.length === 0 && (
                <div className="px-6 py-8 text-center text-gray-400 text-sm">No enrollments yet</div>
              )}
              {stats?.recentEnrollments.map((enrollment: any) => (
                <div key={enrollment._id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 transition-colors">
                  <div className="w-9 h-9 rounded-md bg-orange-100 flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-4 h-4 text-orange-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-800 truncate">
                      {enrollment.student?.name ?? 'Unknown'}
                    </div>
                    <div className="text-xs text-gray-500 truncate">
                      {enrollment.course?.title ?? 'Unknown course'}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-semibold text-gray-800">
                      {enrollment.course?.price > 0 ? `Rs. ${enrollment.course.price}` : 'Free'}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(enrollment.createdAt || enrollment.enrolledAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Platform at a Glance */}
          <div className="bg-white border border-gray-200 rounded-lg p-5 lg:col-span-2 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-2 mb-5">
              <Award className="w-4 h-4 text-orange-500" />
              <h2 className="font-semibold text-gray-800 text-sm">Platform at a Glance</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {[
                { label: 'Students', value: stats?.users.students, icon: GraduationCap },
                { label: 'Instructors', value: stats?.users.instructors, icon: Users },
                { label: 'Lessons', value: stats?.courses.lessons, icon: BookOpen },
                { label: 'Admins', value: stats?.users.admins, icon: CheckCircle },
              ].map(item => {
                const ItemIcon = item.icon
                return (
                  <div
                    key={item.label}
                    className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center hover:border-orange-300 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-md bg-[#FD7623] flex items-center justify-center mx-auto mb-2">
                      <ItemIcon className="w-5 h-5 text-white" />
                    </div>
                    <p className="text-2xl font-bold text-gray-800">{item.value ?? 0}</p>
                    <p className="text-xs text-gray-600 mt-0.5">{item.label}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
