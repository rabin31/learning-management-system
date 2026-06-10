"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  BookOpen, DollarSign, Clock, Video, Search, Filter,
  Loader2, CheckCircle, XCircle, CreditCard, Shield, Zap, Users,
  RefreshCw, AlertCircle, ChevronRight
} from 'lucide-react'

interface Lesson {
  _id: string
  title: string
  duration: number
  order: number
}

interface Course {
  _id: string
  title: string
  description: string
  price: number
  category: string
  thumbnail: string
  instructor: {
    _id: string
    name: string
    email: string
  }
  lessons: Lesson[]
  createdAt: string
}

interface PaymentModal {
  isOpen: boolean
  course: Course | null
}

export default function AllCoursesPage() {
  const router = useRouter()
  const [courses, setCourses] = useState<Course[]>([])
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([])
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [priceFilter, setPriceFilter] = useState('all')
  const [paymentModal, setPaymentModal] = useState<PaymentModal>({ isOpen: false, course: null })
  const [isProcessing, setIsProcessing] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    fetchAllCourses()
    fetchEnrolledCourses()
  }, [])

  useEffect(() => {
    let result = courses
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      result = result.filter(course => 
        course.title.toLowerCase().includes(term) ||
        course.description.toLowerCase().includes(term) ||
        course.category.toLowerCase().includes(term) ||
        course.instructor.name.toLowerCase().includes(term)
      )
    }
    
    if (categoryFilter !== 'all') {
      result = result.filter(course => course.category === categoryFilter)
    }
    
    if (priceFilter === 'free') {
      result = result.filter(course => course.price === 0)
    } else if (priceFilter === 'paid') {
      result = result.filter(course => course.price > 0)
    }
    
    setFilteredCourses(result)
  }, [courses, searchTerm, categoryFilter, priceFilter])

  const fetchAllCourses = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/course')
      if (response.ok) {
        const data = await response.json()
        setCourses(data || [])
        setFilteredCourses(data || [])
      }
    } catch (err) {
      console.error('Error fetching courses:', err)
      setError('Failed to load courses')
    } finally {
      setIsLoading(false)
      setRefreshing(false)
    }
  }

  const fetchEnrolledCourses = async () => {
    try {
      const token = localStorage.getItem('student_token') || localStorage.getItem('auth_token')
      if (!token) return

      const response = await fetch('http://localhost:3000/api/my-courses', {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        const enrolledIds = data.enrollments?.map((e: any) => e.course._id) || []
        setEnrolledCourseIds(enrolledIds)
      }
    } catch (err) {
      console.error('Error fetching enrolled courses:', err)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    setError('')
    fetchAllCourses()
    fetchEnrolledCourses()
  }

  const handleEnrollClick = (course: Course) => {
    const token = localStorage.getItem('student_token') || localStorage.getItem('auth_token')
    
    if (!token) {
      router.push('/login/user')
      return
    }

    if (course.price === 0) {
      enrollDirectly(course._id)
    } else {
      setPaymentModal({ isOpen: true, course })
    }
  }

  const enrollDirectly = async (courseId: string) => {
    setIsProcessing(true)
    try {
      const token = localStorage.getItem('student_token') || localStorage.getItem('auth_token')
      
      const response = await fetch(`http://localhost:3000/api/${courseId}/enroll`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      const data = await response.json()
      
      if (response.ok) {
        setError('Successfully enrolled! Redirecting...')
        setTimeout(() => router.push('/user/my-courses'), 1500)
      } else {
        throw new Error(data.error || 'Enrollment failed')
      }
    } catch (err: any) {
      console.error('Error enrolling:', err)
      setError(err.message || 'Failed to enroll in course')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleEsewaPayment = async (course: Course) => {
    if (!course) return
    setIsProcessing(true)
    
    try {
      console.log('Initiating eSewa payment for course:', course._id)
      
      const response = await fetch('http://localhost:3000/api/esewa/initiate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          courseId: course._id,
          amount: course.price,
          courseName: course.title
        })
      })

      const data = await response.json()
      
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to initiate payment')
      }

      console.log('Payment data received:', data)

      const form = document.createElement('form')
      form.method = 'POST'
      form.action = data.formAction

      Object.entries(data.paymentData).forEach(([key, value]) => {
        const input = document.createElement('input')
        input.type = 'hidden'
        input.name = key
        input.value = String(value)
        form.appendChild(input)
      })
      
      console.log('Submitting form to eSewa with data:', data.paymentData)
      
      document.body.appendChild(form)
      form.submit()
      
    } catch (err: any) {
      console.error('Payment error:', err)
      setError('Payment initialization failed. Please try again.')
      setIsProcessing(false)
    }
  }

  const formatPrice = (price: number) => {
    return price === 0 ? 'Free' : `NPR ${price.toFixed(2)}`
  }

  const calculateTotalDuration = (lessons: Lesson[]) => {
    return lessons.reduce((total, lesson) => total + (lesson.duration || 0), 0)
  }

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    if (hours > 0) {
      return `${hours}h ${mins}m`
    }
    return `${mins}m`
  }

  const categories = ['all', ...new Set(courses.map(course => course.category))]

  if (isLoading && !refreshing) {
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
      {/* Header */}
      <div className="bg-white p-6 border-b">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Explore All Courses</h1>
              <p className="text-gray-600 mt-1">Discover and enroll in courses that match your goals</p>
            </div>
            <div className="flex items-center gap-3">
              {error && (
                <div className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg ${
                  error.includes('Success') 
                    ? 'text-green-600 bg-green-50' 
                    : 'text-red-600 bg-red-50'
                }`}>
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
                onClick={() => router.push('/user/my-courses')}
                className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
              >
                My Courses
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-md p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-500 rounded-md">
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
              <div className="p-2 bg-orange-500 rounded-md">
                <DollarSign className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Free Courses</p>
                <p className="text-2xl font-bold text-gray-800">
                  {courses.filter(c => c.price === 0).length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-md p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-500 rounded-md">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">My Enrollments</p>
                <p className="text-2xl font-bold text-gray-800">{enrolledCourseIds.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-orange-500 rounded-xl p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-lg">
                <Filter className="h-6 w-6 text-orange-500" />
              </div>
              <div>
                <p className="text-sm text-gray-100">Categories</p>
                <p className="text-2xl font-bold text-white">{categories.length - 1}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border border-gray-200 rounded-lg p-5 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search courses, instructors, topics..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none text-sm bg-white"
                />
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none text-sm bg-white"
              >
                <option value="all">All Categories</option>
                {categories.filter(cat => cat !== 'all').map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>

              <select
                value={priceFilter}
                onChange={(e) => setPriceFilter(e.target.value)}
                className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none text-sm bg-white"
              >
                <option value="all">All Prices</option>
                <option value="free">Free</option>
                <option value="paid">Paid</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section Title */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">
            {filteredCourses.length === 0 ? 'No Courses Found' : 'Available Courses'}
          </h2>
          {filteredCourses.length > 0 && (
            <p className="text-sm text-gray-600">
              {filteredCourses.length} course{filteredCourses.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* Courses Grid */}
        {filteredCourses.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No courses found</h3>
            <p className="text-gray-600 text-sm">Try adjusting your search or filter criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredCourses.map((course) => {
              const isEnrolled = enrolledCourseIds.includes(course._id)
              const totalDuration = calculateTotalDuration(course.lessons)
              
              return (
                <div key={course._id} className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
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
                    
                    {/* Price Badge */}
                    <div className="absolute top-3 right-3">
                      <span className={`px-2 py-1 rounded text-xs font-semibold border ${
                        course.price === 0 
                          ? 'bg-white text-green-600 border-green-300' 
                          : 'bg-white text-orange-500 border-orange-300'
                      }`}>
                        {formatPrice(course.price)}
                      </span>
                    </div>

                    {/* Enrolled Badge */}
                    {isEnrolled && (
                      <div className="absolute top-3 left-3">
                        <span className="px-2 py-1 bg-white text-green-600 rounded text-xs font-semibold border border-green-300 flex items-center gap-1">
                          <CheckCircle className="h-3 w-3" />
                          Enrolled
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4 sm:p-5">
                    {/* Category Tag */}
                    <div className="flex gap-2 mb-3 flex-wrap">
                      <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-black border border-gray-300 rounded">
                        {course.category}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl text-black font-semibold mb-3 line-clamp-2">
                      {course.title}
                    </h3>

                    {/* Instructor */}
                    <div className="flex items-center gap-2 mb-3">
                      <Users className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-[#505050]">
                        {course.instructor.name}
                      </span>
                    </div>

                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {course.description}
                    </p>

                    {/* Stats */}
                    <div className="flex items-center gap-4 mb-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Video className="h-4 w-4" />
                        <span>{course.lessons.length} lessons</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>{formatDuration(totalDuration)}</span>
                      </div>
                    </div>

                    {/* Action Button */}
                    {isEnrolled ? (
                      <button
                        onClick={() => router.push('/user/my-courses')}
                        className="w-full bg-green-500 hover:bg-green-600 text-white py-2.5 sm:py-3 rounded-lg text-sm sm:text-base font-medium transition-colors flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Go to Course
                      </button>
                    ) : (
                      <button
                        onClick={() => handleEnrollClick(course)}
                        disabled={isProcessing}
                        className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2.5 sm:py-3 rounded-lg text-sm sm:text-base font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            {course.price === 0 ? 'Enroll Free' : 'Enroll Now'}
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Payment Modal */}
        {paymentModal.isOpen && paymentModal.course && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-lg w-full max-w-md shadow-xl overflow-hidden">
              {/* Modal Header */}
              <div className="bg-white p-6 border-b">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-gray-800">Complete Payment</h3>
                  <button
                    onClick={() => setPaymentModal({ isOpen: false, course: null })}
                    className="p-1.5 hover:bg-gray-100 rounded-lg transition"
                    disabled={isProcessing}
                  >
                    <XCircle className="h-5 w-5 text-gray-400" />
                  </button>
                </div>
                <p className="text-sm text-gray-600 mt-1">Secure payment with eSewa</p>
              </div>

              {/* Course Info */}
              <div className="p-6 border-b border-gray-100">
                <h4 className="font-semibold text-gray-800 mb-3">{paymentModal.course.title}</h4>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-gray-600 text-sm">Course Fee</span>
                  <span className="text-2xl font-bold text-orange-600">
                    NPR {paymentModal.course.price.toFixed(2)}
                  </span>
                </div>
                
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>Tax</span>
                  <span>NPR 0.00</span>
                </div>
                
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center justify-between font-semibold text-gray-800">
                    <span>Total Amount</span>
                    <span>NPR {paymentModal.course.price.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Payment Info */}
              <div className="p-6 space-y-4">
              
                {/* eSewa Button */}
                <button
                  onClick={() => handleEsewaPayment(paymentModal.course!)}
                  disabled={isProcessing}
                  className="w-full py-3 border-green-600 border-2 text-black rounded-lg transition font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                       Pay with
                      <img src="/esewa.svg" alt="eSewa" className="h-5 w-auto" />
                    </>
                  )}
                </button>

                <p className="text-xs text-center text-gray-500">
                  By completing this purchase, you agree to our terms of service
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}