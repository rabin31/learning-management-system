"use client"

import { useEffect, useState } from 'react'
import {
  BookOpen, Trash2, ChevronDown, ChevronUp, Users, DollarSign,
  PlayCircle, Search, X, Loader2, AlertCircle, RefreshCw
} from 'lucide-react'

interface Lesson {
  _id: string
  title: string
  duration?: number
  videoUrl?: string
}

interface Course {
  _id: string
  title: string
  description?: string
  price: number
  thumbnail?: string
  category?: string
  instructor: { _id: string; name: string; email: string }
  lessons: Lesson[]
  enrollmentCount: number
  revenue: number
  createdAt: string
}

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [filtered, setFiltered] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [expandedCourse, setExpandedCourse] = useState<string | null>(null)
  const [deleteCourseId, setDeleteCourseId] = useState<string | null>(null)
  const [deleteLessonInfo, setDeleteLessonInfo] = useState<{ courseId: string; lessonId: string; title: string } | null>(null)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  const getToken = () => typeof window !== 'undefined' ? localStorage.getItem('admin_token') : ''

  useEffect(() => { fetchCourses() }, [])
  useEffect(() => {
    setFiltered(
      search
        ? courses.filter(c =>
            c.title.toLowerCase().includes(search.toLowerCase()) ||
            c.instructor?.name?.toLowerCase().includes(search.toLowerCase()) ||
            c.category?.toLowerCase().includes(search.toLowerCase()))
        : courses
    )
  }, [search, courses])

  const fetchCourses = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/admin/courses', {
        headers: { Authorization: `Bearer ${getToken()}` }
      })
      const data = await res.json()
      if (data.success) {
        setCourses(data.data)
        setFiltered(data.data)
        setError('')
      }
    } catch {
      setError('Failed to load courses')
      showToast('Failed to load courses', 'error')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    setError('')
    fetchCourses()
  }

  const showToast = (msg: string, type: 'success' | 'error') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleDeleteCourse = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:3000/api/admin/courses/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` }
      })
      const data = await res.json()
      if (data.success) {
        setCourses(prev => prev.filter(c => c._id !== id))
        setDeleteCourseId(null)
        showToast('Course deleted', 'success')
      } else showToast(data.error, 'error')
    } catch { showToast('Delete failed', 'error') }
  }

  const handleDeleteLesson = async (courseId: string, lessonId: string) => {
    try {
      const res = await fetch(`http://localhost:3000/api/admin/courses/${courseId}/lessons/${lessonId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` }
      })
      const data = await res.json()
      if (data.success) {
        setCourses(prev => prev.map(c =>
          c._id === courseId ? { ...c, lessons: c.lessons.filter(l => l._id !== lessonId) } : c
        ))
        setDeleteLessonInfo(null)
        showToast('Lesson deleted', 'success')
      } else showToast(data.error, 'error')
    } catch { showToast('Delete failed', 'error') }
  }

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '—'
    const m = Math.floor(seconds / 60)
    const s = Math.floor(seconds % 60)
    return `${m}:${String(s).padStart(2, '0')}`
  }

  const totalLessons = courses.reduce((s, c) => s + c.lessons.length, 0)
  const totalEnrollments = courses.reduce((s, c) => s + c.enrollmentCount, 0)
  const totalRevenue = courses.reduce((s, c) => s + c.revenue, 0)

  if (loading && !refreshing) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-orange-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading courses...</p>
        </div>
      </div>
    )
  }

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
              <h1 className="text-2xl font-bold text-gray-800">Course Management</h1>
              <p className="text-gray-600 mt-1">
                {courses.length} courses · {totalLessons} total lessons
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
        {/* Summary stat cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-md p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FD7623] rounded-md">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{courses.length}</p>
                <p className="text-sm text-gray-600">Total Courses</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-md p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FD7623] rounded-md">
                <Users className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{totalEnrollments}</p>
                <p className="text-sm text-gray-600">Total Enrollments</p>
              </div>
            </div>
          </div>

          <div className="bg-[#FD7623] rounded-xl p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-lg">
                <DollarSign className="h-6 w-6 text-[#FD7623]" />
              </div>
              <div>
                <p className="text-sm text-gray-100">Platform Revenue</p>
                <p className="text-2xl font-bold text-white">Rs. {totalRevenue.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6 hover:shadow-sm transition-shadow">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by title, instructor, or category…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
            />
          </div>
        </div>

        {/* Section title */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800">
            {filtered.length === 0 ? 'No Courses Found' : 'Courses'}
          </h2>
          {filtered.length > 0 && (
            <p className="text-sm text-gray-600">
              {filtered.length} course{filtered.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* Course list */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center hover:shadow-lg transition-shadow">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No Courses Found</h3>
            <p className="text-gray-600 text-sm">Try adjusting your search.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(course => {
              const isExpanded = expandedCourse === course._id
              return (
                <div
                  key={course._id}
                  className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {/* Course header row */}
                  <div className="flex items-center gap-4 p-5">
                    {/* Thumbnail */}
                    <div className="w-16 h-16 rounded-md overflow-hidden bg-gray-100 flex-shrink-0">
                      {course.thumbnail ? (
                        <img
                          src={`http://localhost:3000/storage/thumbnails/${course.thumbnail}`}
                          alt={course.title}
                          className="w-full h-full object-cover"
                          onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <BookOpen className="w-6 h-6 text-gray-300" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-gray-800 text-base truncate">{course.title}</h3>
                          <p className="text-xs text-gray-500 mt-0.5">by {course.instructor?.name ?? 'Unknown'}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
                          {course.category && (
                            <span className="px-2 sm:px-3 py-1 text-xs text-gray-700 border border-gray-300 rounded">
                              {course.category}
                            </span>
                          )}
                          <span className={`px-2 py-1 rounded text-xs font-semibold border
                            ${course.price > 0
                              ? 'bg-white text-orange-500 border-orange-300'
                              : 'bg-white text-green-600 border-green-300'}`}>
                            {course.price > 0 ? `Rs. ${course.price}` : 'Free'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 mt-2 flex-wrap">
                        <span className="flex items-center gap-1 text-xs text-gray-600">
                          <PlayCircle className="w-3.5 h-3.5 text-orange-500" />
                          {course.lessons.length} lessons
                        </span>
                        <span className="flex items-center gap-1 text-xs text-gray-600">
                          <Users className="w-3.5 h-3.5 text-orange-500" />
                          {course.enrollmentCount} enrolled
                        </span>
                        <span className="flex items-center gap-1 text-xs text-gray-600">
                          <DollarSign className="w-3.5 h-3.5 text-orange-500" />
                          Rs. {course.revenue.toLocaleString()} earned
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => setExpandedCourse(isExpanded ? null : course._id)}
                        className="p-2 rounded-lg hover:bg-orange-50 text-gray-400 hover:text-orange-500 transition-colors"
                        title={isExpanded ? 'Collapse lessons' : 'View lessons'}
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => setDeleteCourseId(course._id)}
                        className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                        title="Delete course"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded lessons */}
                  {isExpanded && (
                    <div className="border-t border-gray-100 bg-gray-50">
                      {course.lessons.length === 0 ? (
                        <div className="px-6 py-5 text-sm text-gray-400 text-center">No lessons in this course</div>
                      ) : (
                        <div className="divide-y divide-gray-100">
                          <div className="flex items-center gap-3 px-6 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-100">
                            <span className="flex-1">Lesson Title</span>
                            <span className="w-20 text-center">Duration</span>
                            <span className="w-16 text-right">Action</span>
                          </div>
                          {course.lessons.map((lesson, idx) => (
                            <div key={lesson._id} className="flex items-center gap-3 px-6 py-3 hover:bg-white transition-colors">
                              <div className="w-7 h-7 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                                {idx + 1}
                              </div>
                              <span className="flex-1 text-sm text-gray-700 truncate">{lesson.title}</span>
                              <span className="w-20 text-center text-xs text-gray-500 font-mono">{formatDuration(lesson.duration)}</span>
                              <div className="w-16 flex justify-end">
                                <button
                                  onClick={() => setDeleteLessonInfo({ courseId: course._id, lessonId: lesson._id, title: lesson.title })}
                                  className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Delete course confirm */}
      {deleteCourseId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-sm p-6 text-center border border-gray-200">
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-5 h-5 text-red-500" />
            </div>
            <h3 className="font-semibold text-gray-800 mb-1 text-lg">Delete Course?</h3>
            <p className="text-sm text-gray-500 mb-6">
              All lessons and enrollments for this course will be permanently removed.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteCourseId(null)}
                className="flex-1 px-4 py-2.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteCourse(deleteCourseId)}
                className="flex-1 px-4 py-2.5 rounded-lg bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete lesson confirm */}
      {deleteLessonInfo && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-sm p-6 text-center border border-gray-200">
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <X className="w-5 h-5 text-red-500" />
            </div>
            <h3 className="font-semibold text-gray-800 mb-1 text-lg">Delete Lesson?</h3>
            <p className="text-sm text-gray-700 mb-1 font-medium">"{deleteLessonInfo.title}"</p>
            <p className="text-xs text-gray-500 mb-6">This will be permanently removed from the course.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteLessonInfo(null)}
                className="flex-1 px-4 py-2.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteLesson(deleteLessonInfo.courseId, deleteLessonInfo.lessonId)}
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
