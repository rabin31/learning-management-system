'use client'

import { useEffect, useState } from 'react'
import { ChevronRight, Search, CheckCircle, Clock, BookOpen, TrendingUp, User, RefreshCw, AlertCircle, GraduationCap } from 'lucide-react'

interface Enrollment {
  _id: string
  student: { _id: string; name: string; email: string; profilePicture?: string }
  course: { _id: string; title: string; thumbnail?: string; lessons: { _id: string; title: string }[] }
  progress: number
  completed: boolean
  completedAt?: string
  lastAccessed?: string
  totalWatchTime?: number
  enrolledAt: string
  paymentDetails?: { method: string; amount: number }
}

export default function AdminProgressPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [filtered, setFiltered] = useState<Enrollment[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'in-progress' | 'not-started'>('all')

  const getToken = () => typeof window !== 'undefined' ? localStorage.getItem('admin_token') : ''

  useEffect(() => { fetchProgress() }, [])

  useEffect(() => {
    let result = enrollments
    if (search) {
      const q = search.toLowerCase()
      result = result.filter(e =>
        e.student?.name?.toLowerCase().includes(q) ||
        e.student?.email?.toLowerCase().includes(q) ||
        e.course?.title?.toLowerCase().includes(q)
      )
    }
    if (statusFilter === 'completed') result = result.filter(e => e.completed)
    else if (statusFilter === 'in-progress') result = result.filter(e => !e.completed && e.progress > 0)
    else if (statusFilter === 'not-started') result = result.filter(e => e.progress === 0)
    setFiltered(result)
  }, [search, statusFilter, enrollments])

  const fetchProgress = async () => {
    try {
      setLoading(true)
      setError(null)
      const token = getToken()
      
      if (!token) {
        setError('Please log in as admin')
        setEnrollments([])
        setFiltered([])
        setLoading(false)
        setRefreshing(false)
        return
      }

      console.log('Fetching progress data...')

      const res = await fetch('http://localhost:3000/api/admin/progress', {
        method: 'GET',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      console.log('Response status:', res.status)

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        console.error('Error response:', errorData)
        throw new Error(errorData.error || `Server error (${res.status})`)
      }

      const data = await res.json()
      console.log('Response data:', data)
      
      if (data.success) { 
        const enrollmentsData = data.data || []
        console.log('Enrollments count:', enrollmentsData.length)
        setEnrollments(Array.isArray(enrollmentsData) ? enrollmentsData : [])
        setFiltered(Array.isArray(enrollmentsData) ? enrollmentsData : [])
      } else {
        throw new Error(data.error || 'Failed to fetch progress')
      }
    } catch (e: any) {
      console.error('Error fetching progress:', e)
      const errorMessage = e.message || 'Failed to load progress data'
      setError(errorMessage)
      setEnrollments([])
      setFiltered([])
    } finally { 
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    setError(null)
    fetchProgress()
  }

  const formatTime = (seconds?: number) => {
    if (!seconds || seconds === 0) return '0m'
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    return h > 0 ? `${h}h ${m}m` : `${m}m`
  }

  const formatDate = (d?: string) => {
    if (!d) return 'Not yet'
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const completedCount = enrollments.filter(e => e.completed).length
  const inProgressCount = enrollments.filter(e => !e.completed && e.progress > 0).length
  const notStartedCount = enrollments.filter(e => e.progress === 0).length
  const avgProgress = enrollments.length > 0
    ? Math.round(enrollments.reduce((s, e) => s + e.progress, 0) / enrollments.length)
    : 0

  if (loading && !refreshing) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading progress data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white p-6 border-b">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Student Progress</h1>
              <p className="text-gray-600 mt-1">
                {enrollments.length} total enrollments · platform avg {avgProgress}% completion
              </p>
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
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-md p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FD7623] rounded-md">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{enrollments.length}</p>
                <p className="text-sm text-gray-600">Total Enrollments</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-md p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FD7623] rounded-md">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-800">{completedCount}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-md p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FD7623] rounded-md">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">In Progress</p>
                <p className="text-2xl font-bold text-gray-800">{inProgressCount}</p>
              </div>
            </div>
          </div>

          <div className="bg-[#FD7623] rounded-xl p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-lg">
                <GraduationCap className="h-6 w-6 text-[#FD7623]" />
              </div>
              <div>
                <p className="text-sm text-gray-100">Not Started</p>
                <p className="text-2xl font-bold text-white">{notStartedCount}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by student or course…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FD7623]/30 focus:border-[#FD7623]"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {[
              { key: 'all', label: 'All' },
              { key: 'completed', label: 'Completed' },
              { key: 'in-progress', label: 'In Progress' },
              { key: 'not-started', label: 'Not Started' },
            ].map(f => (
              <button
                key={f.key}
                onClick={() => setStatusFilter(f.key as typeof statusFilter)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all
                  ${statusFilter === f.key ? 'bg-[#FD7623] text-white shadow-sm' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Section Title */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800">
            {filtered.length === 0 ? 'No Progress Data' : 'Student Enrollments'}
          </h2>
          {filtered.length > 0 && (
            <p className="text-sm text-gray-600">
              {filtered.length} enrollment{filtered.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* Cards Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center hover:shadow-lg transition-shadow">
            <TrendingUp className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No Progress Data Found</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto text-sm">
              {error
                ? 'Error loading progress data. Please try refreshing.'
                : search || statusFilter !== 'all'
                ? 'No enrollments match your current filters'
                : 'No student enrollments have been recorded yet'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filtered.map((enrollment) => {
              const student = enrollment.student || {}
              const course = enrollment.course || {}
              const totalLessons = Array.isArray(course.lessons) ? course.lessons.length : 0

              return (
                <div
                  key={enrollment._id}
                  className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {/* Thumbnail/Header */}
                  <div className="relative">
                    {course.thumbnail ? (
                      <img
                        src={`http://localhost:3000${course.thumbnail}`}
                        alt={course.title}
                        className="w-full h-48 object-cover"
                        onError={(e) => {
                          e.currentTarget.src = '/placeholder-course.jpg'
                        }}
                      />
                    ) : (
                      <div className="w-full h-48 flex items-center justify-center bg-gray-100">
                        <BookOpen className="h-16 w-16 text-gray-300" />
                      </div>
                    )}

                    {/* Status Badge */}
                    <div className="absolute top-3 right-3">
                      <span className={`px-2 py-1 rounded text-xs font-semibold border ${
                        enrollment.completed
                          ? 'bg-white text-green-600 border-green-300'
                          : enrollment.progress > 0
                          ? 'bg-white text-orange-500 border-orange-300'
                          : 'bg-white text-gray-600 border-gray-300'
                      }`}>
                        {enrollment.completed
                          ? 'Completed'
                          : enrollment.progress > 0
                          ? `${enrollment.progress}%`
                          : 'Not Started'}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 sm:p-5">
                    {/* Student Info */}
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                        {student.name?.charAt(0)?.toUpperCase() ?? '?'}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-base font-semibold text-gray-800 truncate">
                          {student.name ?? 'Unknown Student'}
                        </div>
                        <div className="text-xs text-gray-500 truncate">{student.email}</div>
                      </div>
                    </div>

                    {/* Course Title */}
                    <h3 className="text-lg text-black font-semibold mb-3 line-clamp-2">
                      {course.title || 'Untitled Course'}
                    </h3>

                    {/* Course Info Tags */}
                    <div className="flex gap-2 mb-3 flex-wrap">
                      <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-black border border-gray-300 rounded flex items-center gap-1">
                        <BookOpen className="h-3 w-3" />
                        {totalLessons} lessons
                      </span>
                      <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-black border border-gray-300 rounded flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatTime(enrollment.totalWatchTime)}
                      </span>
                    </div>

                    {/* Enrollment Date */}
                    <div className="flex items-center gap-2 mb-3">
                      <User className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-[#505050]">
                        Enrolled: {formatDate(enrollment.enrolledAt)}
                      </span>
                    </div>

                    {/* Last Accessed */}
                    {enrollment.lastAccessed && (
                      <p className="text-orange-500 text-xs sm:text-sm mb-3">
                        Last accessed: {formatDate(enrollment.lastAccessed)}
                      </p>
                    )}

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                        <span>Progress</span>
                        <span>{enrollment.progress}%</span>
                      </div>
                      <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            enrollment.completed ? 'bg-green-500' : 'bg-orange-500'
                          }`}
                          style={{ width: `${enrollment.progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Status Info */}
                    <div className="pt-3 border-t border-gray-100">
                      {enrollment.completed ? (
                        <div className="flex items-center gap-2 text-sm text-green-600">
                          <CheckCircle className="h-4 w-4" />
                          <span className="font-medium">Completed on {formatDate(enrollment.completedAt)}</span>
                        </div>
                      ) : enrollment.progress > 0 ? (
                        <div className="flex items-center gap-2 text-sm text-orange-500">
                          <TrendingUp className="h-4 w-4" />
                          <span className="font-medium">In Progress</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <GraduationCap className="h-4 w-4" />
                          <span className="font-medium">Not Started Yet</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}