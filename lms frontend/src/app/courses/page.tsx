"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  BookOpen, Clock, Video, Search,
  Loader2, CheckCircle, XCircle, CreditCard,
  RefreshCw, AlertCircle, ArrowRight, Users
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

export default function CoursesPage() {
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
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-[#FD7623] mx-auto mb-4" />
          <p className="text-[#666666]">Loading courses...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full bg-white min-h-screen">
      {/* Hero Section */}
      <div className='max-w-6xl mx-auto px-8 py-20'>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-20 items-center'>
          {/* Left Content */}
          <div className='space-y-6'>
            <h2 className='text-[#1a1a1a] text-5xl sm:text-6xl lg:text-7xl font-light leading-tight tracking-tight'>
              Explore All<br />Courses
            </h2>
            
            <p className='text-[#666666] text-lg leading-relaxed'>
              Discover and enroll in courses<br />— that match your goals
            </p>

            <Link href="/user/my-courses">
              <button className='group pl-8 pr-1.5 py-1.5 bg-[#1a1a1a] hover:cursor-pointer flex items-center justify-center rounded-full gap-4 hover:bg-[#2a2a2a] transition-all duration-300 mt-12'>
                <span className='text-white text-base font-normal'>My Courses</span>
                <span className='h-12 w-12 bg-[#FD7623] rounded-full flex items-center justify-center group-hover:bg-[#ff8534] transition-colors'>
                  <ArrowRight className='w-5 h-5 text-white group-hover:translate-x-1 transition-transform' />
                </span>
              </button>
            </Link>
          </div>

          {/* Right Stats */}
          <div className='relative'>
            <div className='grid grid-cols-2 gap-8'>
              <div className='space-y-8'>
                <div>
                  <h3 className='text-5xl font-light text-[#1a1a1a] mb-2'>{courses.length}</h3>
                  <p className='text-[#666666] text-base'>Total Courses</p>
                </div>
                <div>
                  <h3 className='text-5xl font-light text-[#1a1a1a] mb-2'>
                    {courses.filter(c => c.price === 0).length}
                  </h3>
                  <p className='text-[#666666] text-base'>Free Courses</p>
                </div>
              </div>
              <div className='space-y-8'>
                <div>
                  <h3 className='text-5xl font-light text-[#1a1a1a] mb-2'>{enrolledCourseIds.length}</h3>
                  <p className='text-[#666666] text-base'>My Enrollments</p>
                </div>
                <div>
                  <h3 className='text-5xl font-light text-[#1a1a1a] mb-2'>{categories.length - 1}</h3>
                  <p className='text-[#666666] text-base'>Categories</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className='max-w-6xl mx-auto px-8 mb-8'>
          <div className={`p-4 rounded-full ${
            error.includes('Success') 
              ? 'bg-green-50 border border-green-200' 
              : 'bg-red-50 border border-red-200'
          }`}>
            <p className={`text-sm text-center ${
              error.includes('Success') ? 'text-green-700' : 'text-red-700'
            }`}>
              {error}
            </p>
          </div>
        </div>
      )}

      {/* Filters Section */}
      <div className='max-w-6xl mx-auto px-8 py-16 border-t border-gray-200'>
        <div className='flex flex-col lg:flex-row lg:items-center gap-6 mb-12'>
          <div className='flex-1'>
            <div className='relative'>
              <Search className='absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#999999]' />
              <input
                type='text'
                placeholder='Search courses, instructors, topics...'
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className='w-full pl-12 pr-4 py-3 text-base bg-white border border-gray-200 rounded-full focus:ring-2 focus:ring-[#FD7623] focus:border-[#FD7623] outline-none text-[#1a1a1a] placeholder:text-[#999999]'
              />
            </div>
          </div>
          
          <div className='flex items-center gap-3'>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className='px-6 py-3 border border-gray-200 rounded-full focus:ring-2 focus:ring-[#FD7623] focus:border-[#FD7623] outline-none text-[#1a1a1a] bg-white'
            >
              <option value='all'>All Categories</option>
              {categories.filter(cat => cat !== 'all').map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              className='px-6 py-3 border border-gray-200 rounded-full focus:ring-2 focus:ring-[#FD7623] focus:border-[#FD7623] outline-none text-[#1a1a1a] bg-white'
            >
              <option value='all'>All Prices</option>
              <option value='free'>Free</option>
              <option value='paid'>Paid</option>
            </select>

            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className='p-3 border border-gray-200 rounded-full hover:bg-gray-50 transition disabled:opacity-50'
            >
              <RefreshCw className={`h-5 w-5 text-[#666666] ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Section Title */}
        <div className='flex items-center justify-between mb-12'>
          <h3 className='text-[#1a1a1a] text-3xl font-light'>
            {filteredCourses.length === 0 ? 'No Courses Found' : 'Available Courses'}
          </h3>
          {filteredCourses.length > 0 && (
            <p className='text-[#666666] text-base'>
              {filteredCourses.length} course{filteredCourses.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* Courses Grid */}
        {filteredCourses.length === 0 ? (
          <div className='text-center py-20'>
            <BookOpen className='h-20 w-20 text-[#cccccc] mx-auto mb-6' />
            <h3 className='text-2xl font-light text-[#1a1a1a] mb-4'>No courses found</h3>
            <p className='text-[#666666] text-base'>Try adjusting your search or filter criteria</p>
          </div>
        ) : (
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'>
            {filteredCourses.map((course) => {
              const isEnrolled = enrolledCourseIds.includes(course._id)
              const totalDuration = calculateTotalDuration(course.lessons)
              
              return (
                <div key={course._id} className='group p-8 shadow-md rounded-3xl bg-white flex flex-col h-full'>
                  {/* Thumbnail - Clickable */}
                  <Link href={`/courses/${course._id}`} className='block'>
                    <div className='relative rounded-3xl overflow-hidden mb-5 cursor-pointer'>
                      {course.thumbnail ? (
                        <img
                          src={`http://localhost:3000${course.thumbnail}`}
                          alt={course.title}
                          className='w-full h-64 object-cover group-hover:scale-105 transition-transform duration-500'
                          onError={(e) => {
                            e.currentTarget.src = '/placeholder-course.jpg'
                          }}
                        />
                      ) : (
                        <div className='w-full h-64 flex items-center justify-center bg-[#f5f5f5]'>
                          <BookOpen className='h-16 w-16 text-[#cccccc]' />
                        </div>
                      )}
                      
                      {/* Price Badge */}
                      <div className='absolute top-4 right-4'>
                        <span className={`px-4 py-1.5 rounded-full text-sm font-normal backdrop-blur-sm ${
                          course.price === 0 
                            ? 'bg-white/90 text-[#1a1a1a]' 
                            : 'bg-[#FD7623] text-white'
                        }`}>
                          {formatPrice(course.price)}
                        </span>
                      </div>

                      {/* Enrolled Badge */}
                      {isEnrolled && (
                        <div className='absolute top-4 left-4'>
                          <span className='px-4 py-1.5 bg-white/90 backdrop-blur-sm rounded-full text-sm font-normal text-[#1a1a1a] flex items-center gap-2'>
                            <CheckCircle className='h-4 w-4 text-[#FD7623]' />
                            Enrolled
                          </span>
                        </div>
                      )}
                    </div>
                  </Link>

                  {/* Content */}
                  <div className='space-y-4'>
                    {/* Category */}
                    <Link href={`/courses/${course._id}`}>
                      <span className='inline-block text-sm text-[#FD7623] font-normal hover:text-[#ff8534]'>
                        {course.category}
                      </span>
                    </Link>

                    <Link href={`/courses/${course._id}`}>
                      <h4 className='text-xl font-normal text-[#1a1a1a] leading-tight line-clamp-2 hover:text-[#FD7623] transition-colors'>
                        {course.title}
                      </h4>
                    </Link>

                    {/* Instructor */}
                    <div className='flex items-center gap-2 mt-6'>
                      <Users className='h-4 w-4 text-[#999999]' />
                      <span className='text-sm text-[#666666]'>
                        {course.instructor.name}
                      </span>
                    </div>

                    <p className='text-[#666666] text-base leading-relaxed line-clamp-2'>
                      {course.description}
                    </p>

                    {/* Stats */}
                    <div className='flex items-center gap-6 text-sm text-[#999999]'>
                      <div className='flex items-center gap-1.5'>
                        <Video className='h-4 w-4' />
                        <span>{course.lessons.length} lessons</span>
                      </div>
                      <div className='flex items-center gap-1.5'>
                        <Clock className='h-4 w-4' />
                        <span>{formatDuration(totalDuration)}</span>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className='pt-4'>
                      {isEnrolled ? (
                        <Link href="/user/my-courses">
                          <button className='group w-full pl-6 pr-1.5 py-1.5 bg-[#1a1a1a] hover:cursor-pointer flex items-center justify-between rounded-full hover:bg-[#2a2a2a] transition-all duration-300'>
                            <span className='text-white text-sm font-normal'>Go to Course</span>
                            <span className='h-10 w-10 bg-[#FD7623] rounded-full flex items-center justify-center group-hover:bg-[#ff8534] transition-colors'>
                              <ArrowRight className='w-4 h-4 text-white group-hover:translate-x-1 transition-transform' />
                            </span>
                          </button>
                        </Link>
                      ) : (
                        <button
                          onClick={() => handleEnrollClick(course)}
                          disabled={isProcessing}
                          className='group w-full pl-6 pr-1.5 py-1.5 bg-[#1a1a1a] hover:cursor-pointer flex items-center justify-between rounded-full hover:bg-[#2a2a2a] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed'
                        >
                          <span className='text-white text-sm font-normal'>
                            {isProcessing ? 'Processing...' : course.price === 0 ? 'Enroll Free' : 'Enroll Now'}
                          </span>
                          <span className='h-10 w-10 bg-[#FD7623] rounded-full flex items-center justify-center group-hover:bg-[#ff8534] transition-colors'>
                            {isProcessing ? (
                              <Loader2 className='w-4 h-4 text-white animate-spin' />
                            ) : (
                              <ArrowRight className='w-4 h-4 text-white group-hover:translate-x-1 transition-transform' />
                            )}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Payment Modal */}
      {paymentModal.isOpen && paymentModal.course && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4'>
          <div className='bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden'>
            <div className='p-8 border-b border-gray-200'>
              <div className='flex items-center justify-between'>
                <h3 className='text-2xl font-light text-[#1a1a1a]'>Complete Payment</h3>
                <button
                  onClick={() => setPaymentModal({ isOpen: false, course: null })}
                  className='p-2 hover:bg-gray-100 rounded-full transition'
                  disabled={isProcessing}
                >
                  <XCircle className='h-6 w-6 text-[#999999]' />
                </button>
              </div>
              <p className='text-[#666666] text-base mt-2'>Secure payment with eSewa</p>
            </div>

            <div className='p-8 border-b border-gray-200'>
              <h4 className='font-normal text-[#1a1a1a] text-lg mb-4'>{paymentModal.course.title}</h4>
              <div className='flex items-center justify-between mb-3'>
                <span className='text-[#666666] text-base'>Course Fee</span>
                <span className='text-2xl font-light text-[#1a1a1a]'>
                  NPR {paymentModal.course.price.toFixed(2)}
                </span>
              </div>
              
              <div className='flex items-center justify-between text-base text-[#999999]'>
                <span>Tax</span>
                <span>NPR 0.00</span>
              </div>
              
              <div className='mt-4 pt-4 border-t border-gray-200'>
                <div className='flex items-center justify-between font-normal text-[#1a1a1a]'>
                  <span>Total Amount</span>
                  <span>NPR {paymentModal.course.price.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className='p-8 space-y-6'>
              <button
                onClick={() => handleEsewaPayment(paymentModal.course!)}
                disabled={isProcessing}
                className='group w-full pl-6 pr-1.5 py-1.5 border-2 border-[#1a1a1a] hover:cursor-pointer flex items-center justify-between rounded-full hover:bg-[#f5f5f5] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed'
              >
                <span className='text-[#1a1a1a] text-base font-normal flex items-center gap-2'>
                  {isProcessing ? 'Processing...' : 'Pay with'}
                  {!isProcessing && (
                    <img src="/esewa.svg" alt="eSewa" className="h-5 w-auto" />
                  )}
                </span>
                <span className='h-12 w-12 bg-[#FD7623] rounded-full flex items-center justify-center group-hover:bg-[#ff8534] transition-colors'>
                  {isProcessing ? (
                    <Loader2 className='w-5 h-5 text-white animate-spin' />
                  ) : (
                    <ArrowRight className='w-5 h-5 text-white group-hover:translate-x-1 transition-transform' />
                  )}
                </span>
              </button>

              <p className='text-xs text-center text-[#999999]'>
                By completing this purchase, you agree to our terms of service
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}