"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Course } from '../../types/course.types'
import {
  Plus, BookOpen, Loader2, CheckCircle, XCircle,
  Users, DollarSign, TrendingUp, AlertCircle, RefreshCw,
  Eye, Pencil, Trash2, Search, Clock
} from 'lucide-react'
import {
  ViewCourseModal,
  EditCourseModal,
  DeleteCourseModal,
} from '@/components/instructor'

export default function InstructorCoursesPage() {
  const router = useRouter()
  const [courses, setCourses] = useState<Course[]>([])
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  // Modal states
  const [viewModal, setViewModal] = useState({ isOpen: false, course: null as Course | null })
  const [editModal, setEditModal] = useState({ isOpen: false, course: null as Course | null })
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    courseId: '',
    courseTitle: '',
    isLoading: false
  })

  const categories = ['all', ...Array.from(new Set(courses.map((c: any) => c.category).filter(Boolean)))]

  useEffect(() => {
    fetchInstructorCourses()
  }, [])

  useEffect(() => {
    let result = courses
    if (selectedCategory !== 'all') {
      result = result.filter((c: any) => c.category === selectedCategory)
    }
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      result = result.filter((course: any) =>
        course.title?.toLowerCase().includes(term) ||
        course.description?.toLowerCase().includes(term) ||
        course.category?.toLowerCase().includes(term)
      )
    }
    setFilteredCourses(result)
  }, [courses, searchTerm, selectedCategory])

  const fetchInstructorCourses = async () => {
    setIsLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('instructor_token')
      if (!token) {
        router.push('/login/instructor')
        return
      }

      const response = await fetch('http://localhost:3000/api/course/instructor/courses', {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Failed to fetch your courses')
      }

      const coursesData = data.courses || []
      setCourses(coursesData)
      setFilteredCourses(coursesData)
    } catch (err: any) {
      console.error('Error fetching courses:', err)
      setError(err.message || 'Failed to load your courses')
    } finally {
      setIsLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    setError('')
    fetchInstructorCourses()
  }

  const handleDeleteClick = (courseId: string, courseTitle: string) => {
    setDeleteModal({ isOpen: true, courseId, courseTitle, isLoading: false })
  }

  const handleDeleteConfirm = async () => {
    setDeleteModal(prev => ({ ...prev, isLoading: true }))

    try {
      const token = localStorage.getItem('instructor_token')
      if (!token) {
        router.push('/login/instructor')
        return
      }

      const response = await fetch(`http://localhost:3000/api/course/${deleteModal.courseId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Failed to delete course')
      }

      setCourses(prev => prev.filter((course: any) => course._id !== deleteModal.courseId))
      setSuccess(`Course "${deleteModal.courseTitle}" deleted successfully`)
      setDeleteModal({ isOpen: false, courseId: '', courseTitle: '', isLoading: false })
      setTimeout(() => setSuccess(''), 3000)
    } catch (err: any) {
      console.error('Error deleting course:', err)
      setError(err.message || 'Failed to delete course')
      setDeleteModal(prev => ({ ...prev, isLoading: false }))
    }
  }

  const handleViewClick = (course: Course) => setViewModal({ isOpen: true, course })
  const handleEditClick = (course: Course) => setEditModal({ isOpen: true, course })

  const handleCourseUpdate = (updatedCourse: Course) => {
    setCourses(prev => prev.map((course: any) =>
      course._id === (updatedCourse as any)._id ? updatedCourse : course
    ))
    setSuccess('Course updated successfully!')
    setTimeout(() => setSuccess(''), 3000)
  }

  // Stats derived from courses
  const totalCourses = courses.length
  const publishedCourses = courses.filter((c: any) => c.isPublished || c.status === 'published').length
  const totalStudents = courses.reduce((sum: number, c: any) => sum + (c.enrolledStudents?.length || c.studentsCount || 0), 0)
  const totalRevenue = courses.reduce((sum: number, c: any) => sum + ((c.price || 0) * (c.enrolledStudents?.length || c.studentsCount || 0)), 0)

  if (isLoading && !refreshing) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-orange-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading your courses...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white p-6 border-b">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">My Courses</h1>
              <p className="text-gray-600 mt-1">Manage and organize all your courses in one place</p>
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
              <button
                onClick={() => router.push('/instructor/courses/add')}
                className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition font-medium"
              >
                <Plus className="h-4 w-4" />
                Create New Course
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6 bg-gray-50">
        {/* Success message */}
        {success && (
          <div className="mb-6 flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 px-4 py-3 rounded-lg">
            <CheckCircle className="h-4 w-4" />
            {success}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-md p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FD7623] rounded-md">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{totalCourses}</p>
                <p className="text-sm text-gray-600">Total Courses</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-md p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FD7623] rounded-md">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Published</p>
                <p className="text-2xl font-bold text-gray-800">{publishedCourses}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-md p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FD7623] rounded-md">
                <Users className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Students</p>
                <p className="text-2xl font-bold text-gray-800">{totalStudents}</p>
              </div>
            </div>
          </div>

          <div className="bg-[#FD7623] rounded-xl p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-lg">
                <DollarSign className="h-6 w-6 text-[#FD7623]" />
              </div>
              <div>
                <p className="text-sm text-gray-100">Total Revenue</p>
                <p className="text-2xl font-bold text-white">Rs. {totalRevenue.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search courses..."
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-sm rounded-lg border transition ${
                  selectedCategory === cat
                    ? 'bg-orange-500 text-white border-orange-500'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {cat === 'all' ? 'All' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Section Title */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800">
            {filteredCourses.length === 0 ? 'No Courses Yet' : 'Your Courses'}
          </h2>
          {filteredCourses.length > 0 && (
            <p className="text-sm text-gray-600">
              {filteredCourses.length} course{filteredCourses.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* Course Cards */}
        {filteredCourses.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center hover:shadow-lg transition-shadow">
            <TrendingUp className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              {searchTerm ? 'No courses match your search' : "You haven't created any courses yet"}
            </h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto text-sm">
              {searchTerm
                ? 'Try adjusting your search criteria'
                : 'Share your knowledge by creating your first course!'}
            </p>
            {!searchTerm && (
              <button
                onClick={() => router.push('/instructor/courses/add')}
                className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors text-sm inline-flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Create Your First Course
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredCourses.map((course: any) => {
              const studentCount = course.enrolledStudents?.length || course.studentsCount || 0
              const lessonCount = course.lessons?.length || 0
              const totalDuration = (course.lessons || []).reduce(
                (sum: number, l: any) => sum + (l.duration || 0), 0
              )
              const isPublished = course.isPublished || course.status === 'published'

              return (
                <div
                  key={course._id}
                  className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {/* Thumbnail */}
                  <div className="relative">
                    {course.thumbnail ? (
                      <img
                        src={`http://localhost:3000${course.thumbnail}`}
                        alt={course.title}
                        className="w-full h-48 object-cover"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = '/placeholder-course.jpg'
                        }}
                      />
                    ) : (
                      <div className="w-full h-48 flex items-center justify-center bg-gray-100">
                        <BookOpen className="h-16 w-16 text-gray-300" />
                      </div>
                    )}

                    {/* Status Badge
                    <div className="absolute top-3 right-3">
                      <span className={`px-2 py-1 rounded text-xs font-semibold border ${
                        isPublished
                          ? 'bg-white text-green-600 border-green-300'
                          : 'bg-white text-gray-600 border-gray-300'
                      }`}>
                        {isPublished ? 'Published' : 'Draft'}
                      </span>
                    </div> */}
                  </div>

                  {/* Body */}
                  <div className="p-4 sm:p-5">
                    <h3 className="text-lg sm:text-xl text-black font-semibold mb-3 line-clamp-2">
                      {course.title || 'Untitled Course'}
                    </h3>

                    {/* Tags */}
                    <div className="flex gap-2 mb-3 flex-wrap">
                      {course.category && (
                        <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-black border border-gray-300 rounded">
                          {course.category}
                        </span>
                      )}
                      <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-black border border-gray-300 rounded flex items-center gap-1">
                        <BookOpen className="h-3 w-3" />
                        {lessonCount} lessons
                      </span>
                     
                    </div>

                    {/* Students + price */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-orange-500 text-sm font-semibold">
                        Rs.{course.price || 0}
                      </span>
                    </div>

                    {/* Description */}
                    {course.description && (
                      <p className="text-xs sm:text-sm text-gray-500 line-clamp-2 mb-4">
                        {course.description}
                      </p>
                    )}

                    {/* Action Buttons */}
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => handleViewClick(course)}
                        className="flex items-center justify-center gap-1 py-2 text-sm border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                      >
                        <Eye className="h-4 w-4" /> View
                      </button>
                      <button
                        onClick={() => handleEditClick(course)}
                        className="flex items-center justify-center gap-1 py-2 text-sm border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                      >
                        <Pencil className="h-4 w-4" /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteClick(course._id, course.title)}
                        className="flex items-center justify-center gap-1 py-2 text-sm border border-red-200 rounded-lg text-red-600 hover:bg-red-50 transition"
                      >
                        <Trash2 className="h-4 w-4" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Modals */}
        <ViewCourseModal
          isOpen={viewModal.isOpen}
          onClose={() => setViewModal({ isOpen: false, course: null })}
          course={viewModal.course}
        />

        <EditCourseModal
          isOpen={editModal.isOpen}
          onClose={() => setEditModal({ isOpen: false, course: null })}
          course={editModal.course}
          onUpdate={handleCourseUpdate}
        />

        <DeleteCourseModal
          isOpen={deleteModal.isOpen}
          onClose={() => setDeleteModal(prev => ({ ...prev, isOpen: false }))}
          onConfirm={handleDeleteConfirm}
          courseTitle={deleteModal.courseTitle}
          isLoading={deleteModal.isLoading}
        />
      </div>
    </div>
  )
}
