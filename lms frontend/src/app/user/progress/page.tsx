"use client"

import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import {
  ArrowLeft, BookOpen, Clock, Award, CheckCircle2,
  Circle, PlayCircle, BarChart3, Loader2, Zap,
  CheckCircle, RefreshCw, AlertCircle, User, TrendingUp, Calendar
} from 'lucide-react'

interface Lesson {
  _id: string
  title: string
  duration: number
  order: number
}

// FIX: Matches the actual shape returned by getStudentEnrollments in enrollmentController.js
// Backend returns `lessonsWithProgress` (not `lessonsCompleted`), and `totalWatchTime` in SECONDS
interface LessonWithProgress {
  _id: string
  completed: boolean   // ws.legitimateCompletion
  progress: number     // ws.completionPercentage (0-100)
}

interface Enrollment {
  _id: string
  progress: number
  completed: boolean
  completedAt?: string
  enrolledAt: string
  lastAccessed: string
  totalWatchTime: number          // ← SECONDS (not minutes) from backend
  lessonsWithProgress: LessonWithProgress[]   // FIX: correct field name from backend
  course: {
    _id: string
    title: string
    description: string
    thumbnail: string
    category: string
    instructor: {
      name: string
      profilePicture?: string
    }
    lessons: Lesson[]
  }
}

export default function UserProgressPage() {
  const router = useRouter()
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [expandedCourse, setExpandedCourse] = useState<string | null>(null)

  useEffect(() => {
    const token = localStorage.getItem('student_token') || localStorage.getItem('auth_token')
    if (!token) {
      router.push('/login/user')
      return
    }
    fetchProgressData(token)
  }, [router])

  const fetchProgressData = async (token: string) => {
    setIsLoading(true)
    setError('')
    try {
      const response = await fetch('http://localhost:3000/api/my-courses', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      const data = await response.json()
      if (response.ok) {
        setEnrollments(data.enrollments || [])
      } else {
        throw new Error(data.error || 'Failed to fetch progress')
      }
    } catch (error: any) {
      setError(error.message || 'Failed to load progress data')
    } finally {
      setIsLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    const token = localStorage.getItem('student_token') || localStorage.getItem('auth_token')
    if (!token) return
    setRefreshing(true)
    setError('')
    fetchProgressData(token)
  }

  // FIX: backend stores totalWatchTime in SECONDS — convert to h/m display
  const formatWatchTime = (seconds: number) => {
    if (!seconds || seconds <= 0) return '0m'
    const totalMinutes = Math.floor(seconds / 60)
    const h = Math.floor(totalMinutes / 60)
    const m = totalMinutes % 60
    if (h > 0) return `${h}h ${m}m`
    return `${m}m`
  }

  if (isLoading && !refreshing) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-orange-500 mx-auto mb-4" />
          <p className="text-gray-600 text-sm">Loading analytics...</p>
        </div>
      </div>
    )
  }

  // ── Stats ──
  const totalCourses = enrollments.length
  const completedCourses = enrollments.filter(e => e.completed).length
  const inProgressCourses = enrollments.filter(e => !e.completed && e.progress > 0).length
  const totalWatchTime = enrollments.reduce((sum, e) => sum + (e.totalWatchTime || 0), 0)  // seconds

  const totalLessons = enrollments.reduce(
    (sum, e) => sum + (Array.isArray(e.course?.lessons) ? e.course.lessons.length : 0),
    0
  )

  // FIX: use lessonsWithProgress[].completed instead of lessonsCompleted[].completedAt
  const completedLessons = enrollments.reduce(
    (sum, e) => sum + (e.lessonsWithProgress || []).filter(lp => lp.completed).length,
    0
  )

  const averageProgress = totalCourses > 0
    ? Math.round(enrollments.reduce((sum, e) => sum + (e.progress || 0), 0) / totalCourses)
    : 0

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Header ── */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-orange-500 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <div className="w-px h-5 bg-gray-200" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Learning Analytics</h1>
                <p className="text-sm text-gray-500 mt-0.5">Track your progress across all courses</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {error && (
                <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg">
                  <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                  {error}
                </div>
              )}
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200 transition disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">

        {/* ── Stats grid ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

          <div className="bg-white rounded-md p-4 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FD7623] rounded-md flex-shrink-0">
                <BookOpen className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{totalCourses}</p>
                <p className="text-sm text-gray-500">Enrolled Courses</p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-3 text-xs text-gray-400">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-black inline-block" />
                {completedCourses} done
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#FD7623] inline-block" />
                {inProgressCourses} active
              </span>
            </div>
          </div>

          <div className="bg-white rounded-md p-4 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FD7623] rounded-md flex-shrink-0">
                <CheckCircle className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{completedLessons}/{totalLessons}</p>
                <p className="text-sm text-gray-500">Lessons Completed</p>
              </div>
            </div>
            <div className="mt-3">
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#FD7623] rounded-full"
                  style={{ width: `${totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0}%` }}
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">
                {totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0}% of all lessons
              </p>
            </div>
          </div>

          <div className="bg-white rounded-md p-4 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FD7623] rounded-md flex-shrink-0">
                <Clock className="h-5 w-5 text-white" />
              </div>
              <div>
                {/* FIX: pass seconds, formatWatchTime converts correctly */}
                <p className="text-2xl font-bold text-gray-900">{formatWatchTime(totalWatchTime)}</p>
                <p className="text-sm text-gray-500">Total Watch Time</p>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3">
              Avg {totalCourses > 0 ? formatWatchTime(Math.round(totalWatchTime / totalCourses)) : '0m'} per course
            </p>
          </div>

          <div className="bg-[#FD7623] rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-lg flex-shrink-0">
                <Zap className="h-5 w-5 text-[#FD7623]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{averageProgress}%</p>
                <p className="text-sm text-orange-100">Average Progress</p>
              </div>
            </div>
            <p className="text-xs text-orange-200 mt-3">
              {completedCourses} of {totalCourses} courses completed
            </p>
          </div>

        </div>

        {/* ── Section heading ── */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-gray-900">
            {enrollments.length === 0 ? 'No courses yet' : 'Course progress'}
          </h2>
          {enrollments.length > 0 && (
            <span className="text-sm text-gray-400">
              {enrollments.length} course{enrollments.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* ── Empty state ── */}
        {enrollments.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
            <BarChart3 className="h-14 w-14 text-gray-200 mx-auto mb-4" />
            <h3 className="text-base font-semibold text-gray-800 mb-2">No progress to show yet</h3>
            <p className="text-sm text-gray-500 mb-6 max-w-xs mx-auto">
              {error
                ? 'Error loading data. Try refreshing.'
                : 'Enroll in courses to start tracking your learning journey.'}
            </p>
            <button
              onClick={() => router.push('/user/courses')}
              className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Browse courses
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              {enrollments.map((enrollment) => {
                const course = enrollment.course || {}
                const lessons = Array.isArray(course.lessons) ? course.lessons : []

                // FIX: use lessonsWithProgress from backend (not lessonsCompleted)
                const lwp = enrollment.lessonsWithProgress || []
                const completedCount = lwp.filter(lp => lp.completed).length
                const totalCount = lessons.length
                const isExpanded = expandedCourse === enrollment._id

                const thumbnailUrl = course.thumbnail
                  ? course.thumbnail.startsWith('/storage') || course.thumbnail.startsWith('/')
                    ? `http://localhost:3000${course.thumbnail}`
                    : course.thumbnail
                  : null

                const lastAccessed = enrollment.lastAccessed
                  ? new Date(enrollment.lastAccessed).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                  : null

                return (
                  <div
                    key={enrollment._id}
                    className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:border-orange-300 hover:shadow-md transition-all duration-200"
                  >
                    {/* Thumbnail */}
                    <div className="relative">
                      {thumbnailUrl ? (
                        <img
                          src={thumbnailUrl}
                          alt={course.title}
                          className="w-full h-44 object-cover"
                          onError={(e) => {
                            e.currentTarget.src = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&h=200&fit=crop'
                          }}
                        />
                      ) : (
                        <div className="w-full h-44 bg-gray-100 flex items-center justify-center">
                          <BookOpen className="h-12 w-12 text-gray-300" />
                        </div>
                      )}
                      <div className="absolute bottom-0 left-0 right-0 px-3 pb-3 flex items-end justify-between">
                        {course.category && (
                          <span className="bg-black/75 text-white text-xs font-medium px-2.5 py-1 rounded">
                            {course.category}
                          </span>
                        )}
                        <span className={`text-xs font-bold px-2.5 py-1 rounded ${
                          enrollment.completed
                            ? 'bg-black text-white'
                            : enrollment.progress > 0
                            ? 'bg-[#FD7623] text-white'
                            : 'bg-white/90 text-gray-600 border border-gray-300'
                        }`}>
                          {enrollment.completed
                            ? '✓ Completed'
                            : enrollment.progress > 0
                            ? `${enrollment.progress}% done`
                            : 'Not started'}
                        </span>
                      </div>
                    </div>

                    {/* Body */}
                    <div className="p-5">
                      <h3 className="text-base font-bold text-gray-900 mb-1 line-clamp-2 leading-snug">
                        {course.title || 'Untitled Course'}
                      </h3>
                      <div className="flex items-center gap-1.5 mb-4 flex-wrap">
                        <User className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                        <span className="text-sm text-gray-500">{course.instructor?.name || 'Unknown Instructor'}</span>
                        {lastAccessed && enrollment.progress > 0 && (
                          <>
                            <span className="text-gray-300 text-xs">·</span>
                            <Calendar className="h-3 w-3 text-orange-400 flex-shrink-0" />
                            <span className="text-xs text-orange-500">{lastAccessed}</span>
                          </>
                        )}
                      </div>

                      {/* Progress bar */}
                      <div className="mb-4">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs text-gray-500">{completedCount} of {totalCount} lessons</span>
                          <span className="text-xs font-bold text-gray-900">{enrollment.progress}%</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${enrollment.completed ? 'bg-black' : 'bg-[#FD7623]'}`}
                            style={{ width: `${enrollment.progress}%` }}
                          />
                        </div>
                      </div>

                      {/* Mini stats */}
                      <div className="grid grid-cols-3 gap-2 mb-4">
                        <div className="border border-gray-100 rounded-lg p-2.5 text-center">
                          <p className="text-xs text-gray-400 mb-0.5">Lessons</p>
                          {/* FIX: completedCount now comes from lessonsWithProgress */}
                          <p className="text-sm font-bold text-gray-900">{completedCount}/{totalCount}</p>
                        </div>
                        <div className="border border-gray-100 rounded-lg p-2.5 text-center">
                          <p className="text-xs text-gray-400 mb-0.5">Watch time</p>
                          {/* FIX: totalWatchTime is in seconds */}
                          <p className="text-sm font-bold text-gray-900">{formatWatchTime(enrollment.totalWatchTime || 0)}</p>
                        </div>
                        <div className="bg-orange-50 border border-orange-100 rounded-lg p-2.5 text-center">
                          <p className="text-xs text-orange-400 mb-0.5">Progress</p>
                          <p className="text-sm font-bold text-orange-600">{enrollment.progress}%</p>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => router.push(`/user/learn/${course._id}`)}
                          className="flex-1 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                        >
                          {enrollment.completed ? (
                            <><CheckCircle className="h-4 w-4" /> Review course</>
                          ) : enrollment.progress > 0 ? (
                            <><PlayCircle className="h-4 w-4" /> Continue learning</>
                          ) : (
                            <><PlayCircle className="h-4 w-4" /> Start learning</>
                          )}
                        </button>

                        {totalCount > 0 && (
                          <button
                            onClick={() => setExpandedCourse(isExpanded ? null : enrollment._id)}
                            className="px-3 py-2.5 border border-gray-200 hover:border-orange-300 hover:text-orange-600 text-gray-500 rounded-lg text-sm transition-colors flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <BookOpen className="h-4 w-4" />
                            {isExpanded ? 'Hide' : 'Lessons'}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Expandable lessons */}
                    {isExpanded && (
                      <div className="border-t border-gray-100 bg-gray-50 px-5 pt-4 pb-4">
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                          Lessons — {completedCount}/{totalCount} completed
                        </p>
                        <div className="space-y-0.5">
                          {lessons
                            .sort((a, b) => a.order - b.order)
                            .map((lesson, idx) => {
                              // FIX: match by _id from lessonsWithProgress (not lessonsCompleted)
                              const lp = lwp.find(x => x._id.toString() === lesson._id.toString())
                              const isDone = lp?.completed === true
                              // FIX: lp.progress is already 0-100 percentage
                              const watchedPct = lp ? lp.progress : 0

                              return (
                                <div
                                  key={lesson._id}
                                  onClick={() => router.push(`/user/learn/${course._id}`)}
                                  className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-white cursor-pointer transition-colors group"
                                >
                                  <div className="flex-shrink-0 w-5 h-5 mt-0.5 flex items-center justify-center">
                                    {isDone ? (
                                      <div className="w-5 h-5 bg-black rounded-full flex items-center justify-center">
                                        <CheckCircle2 className="w-3 h-3 text-white" />
                                      </div>
                                    ) : (
                                      <span className="w-5 h-5 rounded-full border border-gray-300 bg-white flex items-center justify-center text-xs text-gray-400">
                                        {idx + 1}
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                      <p className={`text-sm line-clamp-1 transition-colors ${isDone ? 'text-gray-400 line-through' : 'text-gray-800 group-hover:text-orange-600'}`}>
                                        {lesson.title}
                                      </p>
                                      <span className="text-xs text-gray-400 ml-2 flex-shrink-0">{lesson.duration}m</span>
                                    </div>
                                    {/* Show partial progress bar for in-progress lessons */}
                                    {watchedPct > 0 && !isDone && (
                                      <div className="mt-1.5 flex items-center gap-2">
                                        <div className="flex-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                                          <div
                                            className="h-full bg-[#FD7623] rounded-full"
                                            style={{ width: `${watchedPct}%` }}
                                          />
                                        </div>
                                        <span className="text-xs text-orange-500 font-medium">{watchedPct}%</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )
                            })}
                        </div>
                      </div>
                    )}

                  </div>
                )
              })}
            </div>

            {/* ── Summary footer ── */}
            {enrollments.length >= 2 && (
              <div className="mt-8 bg-black rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#FD7623] rounded-lg flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">Overall learning summary</p>
                    <p className="text-gray-400 text-xs mt-0.5">
                      {completedCourses} completed · {inProgressCourses} in progress · {formatWatchTime(totalWatchTime)} watch time
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => router.push('/user/courses')}
                  className="bg-[#FD7623] hover:bg-orange-600 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors flex-shrink-0"
                >
                  Browse more courses
                </button>
              </div>
            )}
          </>
        )}

      </div>
    </div>
  )
}