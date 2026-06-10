"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  BookOpen, Clock, User, PlayCircle, 
  CheckCircle, Loader2, Award, TrendingUp,
  ChevronRight, AlertCircle, RefreshCw
} from 'lucide-react'

interface Course {
  _id: string
  title: string
  description: string
  price: number
  thumbnail: string
  category: string
  instructor: {
    name: string
    email: string
  }
  lessons: Array<{
    _id: string
    title: string
    duration: number
  }>
}

interface Enrollment {
  _id: string
  course: Course
  progress: number
  completed: boolean
  enrolledAt: string
  lastAccessed: string
  totalWatchTime: number
  lessonsWithProgress?: Array<{
    _id: string
    completed: boolean
    progress: number
  }>
}

interface Stats {
  totalCourses: number
  completedCourses: number
  inProgressCourses: number
  totalLessons: number
  completedLessons: number
  totalWatchTime: number
  learningStreak: number
}

export default function MyCoursesPage() {
  const router = useRouter()
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [stats, setStats] = useState<Stats>({
    totalCourses: 0,
    completedCourses: 0,
    inProgressCourses: 0,
    totalLessons: 0,
    completedLessons: 0,
    totalWatchTime: 0,
    learningStreak: 0
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    fetchEnrollments()
    fetchStats()
  }, [])

  const fetchEnrollments = async () => {
    try {
      setIsLoading(true)
      const token = localStorage.getItem('student_token') || localStorage.getItem('auth_token')
      
      if (!token) {
        router.push('/login/user')
        return
      }

      const response = await fetch('http://localhost:3000/api/my-courses', {
        method: 'GET',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch courses')
      }

      const enrollmentsData = data.enrollments || data.courses || []
      setEnrollments(Array.isArray(enrollmentsData) ? enrollmentsData : [])

    } catch (err: any) {
      console.error('Error fetching enrollments:', err)
      setError(err.message || 'Failed to load courses')
      setEnrollments([])
    } finally {
      setIsLoading(false)
      setRefreshing(false)
    }
  }

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('student_token') || localStorage.getItem('auth_token')
      
      if (!token) return

      const [statsResponse, streakResponse] = await Promise.all([
        fetch('http://localhost:3000/api/stats/detailed', {
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }),
        fetch('http://localhost:3000/api/stats/streak', {
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })
      ])

      const statsData = await statsResponse.json()
      const streakData = await streakResponse.json()

      if (statsData.success && streakData.success) {
        setStats({
          totalCourses: statsData.stats?.courses?.total || 0,
          completedCourses: statsData.stats?.courses?.completed || 0,
          inProgressCourses: statsData.stats?.courses?.inProgress || 0,
          totalLessons: statsData.stats?.lessons?.total || 0,
          completedLessons: statsData.stats?.lessons?.completed || 0,
          totalWatchTime: statsData.stats?.watchTime?.total || 0,
          learningStreak: streakData.streak || 0
        })
      }
    } catch (err) {
      console.error('Error fetching stats:', err)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    setError(null)
    fetchEnrollments()
    fetchStats()
  }

  const formatWatchTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    if (hours > 0) return `${hours}h ${minutes}m`
    return `${minutes}m`
  }

  const getCourseStats = (enrollment: Enrollment) => {
    const course = enrollment.course || {}
    const lessons = Array.isArray(course.lessons) ? course.lessons : []
    const totalLessons = lessons.length
    let completedLessons = 0
    
    if (enrollment.lessonsWithProgress && Array.isArray(enrollment.lessonsWithProgress)) {
      completedLessons = enrollment.lessonsWithProgress.filter(lp => lp.completed).length
    } else if (enrollment.completed) {
      completedLessons = totalLessons
    }
    
    return {
      totalLessons,
      completedLessons,
      totalDuration: lessons.reduce((sum, lesson) => sum + (lesson.duration || 0), 0)
    }
  }

  const handleStartLearning = (courseId: string) => {
    router.push(`/user/learn/${courseId}`)
  }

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

      {/* ── ORIGINAL HEADER (unchanged) ── */}
      <div className="bg-white p-6 border-b">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">My Courses</h1>
              <p className="text-gray-600 mt-1">Continue your learning journey</p>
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

      {/* ── ORIGINAL STATS (unchanged) ── */}
      <div className="max-w-7xl mx-auto px-6 py-6 bg-gray-50">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-md p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FD7623] rounded-md">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{stats.totalCourses}</p>
                <p className="text-sm text-gray-600">Enrolled Courses</p>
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
                <p className="text-2xl font-bold text-gray-800">{stats.completedCourses}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-md p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FD7623] rounded-md">
                <Clock className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Watch Time</p>
                <p className="text-2xl font-bold text-gray-800">{formatWatchTime(stats.totalWatchTime)}</p>
              </div>
            </div>
          </div>

          <div className="bg-[#FD7623] rounded-xl p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-lg">
                <Award className="h-6 w-6 text-[#FD7623]" />
              </div>
              <div>
                <p className="text-sm text-gray-100">Learning Streak</p>
                <p className="text-2xl font-bold text-white">{stats.learningStreak} days</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── SECTION TITLE ── */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800">
            {enrollments.length === 0 ? 'No Courses Yet' : 'Your Courses'}
          </h2>
          {enrollments.length > 0 && (
            <p className="text-sm text-gray-600">
              {enrollments.length} course{enrollments.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* ── COURSE CARDS (new design) ── */}
        {enrollments.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center hover:shadow-lg transition-shadow">
            <TrendingUp className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Start Your Learning Journey</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto text-sm">
              {error
                ? 'Error loading courses. Please try refreshing.'
                : "Explore our course catalog and enroll in courses that match your interests"}
            </p>
            <button
              onClick={() => router.push('/user/courses')}
              className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors text-sm"
            >
              Browse All Courses
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {enrollments.map((enrollment) => {
              const course = enrollment.course || {}
              const courseStats = getCourseStats(enrollment)
              const lastAccessed = enrollment.lastAccessed
                ? new Date(enrollment.lastAccessed).toLocaleDateString()
                : 'Not started'

              return (
                <div
                  key={enrollment._id}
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
                        {courseStats.totalLessons} lessons
                      </span>
                      <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-black border border-gray-300 rounded flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {courseStats.totalDuration}min
                      </span>
                    </div>

                    {/* Instructor */}
                    <div className="flex items-center gap-2 mb-3">
                      <User className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-[#505050]">
                        {course.instructor?.name || 'Unknown Instructor'}
                      </span>
                    </div>

                    {/* Last Accessed */}
                    {enrollment.progress > 0 && (
                      <p className="text-orange-500 text-xs sm:text-sm mb-3">
                        Last accessed: {lastAccessed}
                      </p>
                    )}

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                        <span>{courseStats.completedLessons}/{courseStats.totalLessons} lessons completed</span>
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

                    {/* CTA Button */}
                    <button
                      onClick={() => handleStartLearning(course._id)}
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2.5 sm:py-3 rounded-lg text-sm sm:text-base font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      {enrollment.completed ? (
                        <><CheckCircle className="h-4 w-4" /> Review Course</>
                      ) : enrollment.progress > 0 ? (
                        <><PlayCircle className="h-4 w-4" /> Continue Learning</>
                      ) : (
                        <><PlayCircle className="h-4 w-4" /> Start Learning</>
                      )}
                    </button>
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