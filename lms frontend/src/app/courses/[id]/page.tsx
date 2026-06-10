"use client"

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { 
  BookOpen, Clock, Video, User, 
  FileText, CheckCircle, XCircle, CreditCard,
  ArrowLeft, ChevronRight, Loader2, AlertCircle,
  ChevronDown, ChevronUp
} from 'lucide-react'

interface Lesson {
  _id: string
  title: string
  duration: number
  order: number
  content?: string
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

const LessonCard = ({
  lesson, 
  index, 
  isExpanded, 
  onToggle
}: {
  lesson: Lesson
  index: number
  isExpanded: boolean
  onToggle: () => void
}) => {
  return (
    <div className="border border-gray-200 rounded-2xl overflow-hidden transition-all duration-300">
      {/* Lesson Header - Always visible */}
      <button
        onClick={onToggle}
        className="w-full p-5 flex items-start justify-between text-left hover:bg-[#f5f5f5] transition-colors"
      >
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <div className="flex items-center justify-center w-10 h-10 bg-[#FD7623] rounded-full text-white text-base font-normal flex-shrink-0">
            {index + 1}
          </div>
          <div className="flex-1 min-w-0">
            <h5 className="font-normal text-lg text-[#1a1a1a] mb-1">
              {lesson.title}
            </h5>
            <div className="flex items-center gap-4 text-sm">
              {lesson.duration > 0 && (
                <span className="flex items-center text-[#666666]">
                  <Clock className="h-3 w-3 mr-1" />
                  {lesson.duration} min
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex-shrink-0 ml-3">
          {isExpanded ? (
            <ChevronUp className="h-5 w-5 text-[#666666]" />
          ) : (
            <ChevronDown className="h-5 w-5 text-[#666666]" />
          )}
        </div>
      </button>

      {/* Lesson Content - Expandable */}
      {isExpanded && lesson.content && (
        <div className="px-5 pb-5 pt-2 border-t border-gray-100 bg-[#fafafa]">
          <div className="pl-14">
            <h6 className="text-sm font-medium text-[#1a1a1a] mb-2 flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#FD7623]" />
              Lesson Description
            </h6>
            <p className="text-[#666666] text-base leading-relaxed whitespace-pre-line">
              {lesson.content}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default function CourseDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const courseId = params.id as string
  
  const [course, setCourse] = useState<Course | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState<'overview' | 'lessons'>('overview')
  const [expandedLessonId, setExpandedLessonId] = useState<string | null>(null)
  const [isEnrolled, setIsEnrolled] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    fetchCourseDetails()
    checkEnrollmentStatus()
  }, [courseId])

  const fetchCourseDetails = async () => {
    try {
      setIsLoading(true)
      const response = await fetch(`http://localhost:3000/api/course/${courseId}`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch course details')
      }
      
      const data = await response.json()
      setCourse(data)
    } catch (err: any) {
      console.error('Error fetching course:', err)
      setError(err.message || 'Failed to load course details')
    } finally {
      setIsLoading(false)
    }
  }

  const checkEnrollmentStatus = async () => {
    try {
      const token = localStorage.getItem('student_token') || localStorage.getItem('auth_token')
      if (!token) return

      const response = await fetch('http://localhost:3000/api/my-courses', {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        const enrolledIds = data.enrollments?.map((e: any) => e.course._id) || []
        setIsEnrolled(enrolledIds.includes(courseId))
      }
    } catch (err) {
      console.error('Error checking enrollment:', err)
    }
  }

  const handleEnrollClick = () => {
    const token = localStorage.getItem('student_token') || localStorage.getItem('auth_token')
    
    if (!token) {
      router.push('/login/user')
      return
    }

    if (!course) return

    if (course.price === 0) {
      enrollDirectly()
    } else {
      setShowPaymentModal(true)
    }
  }

  const enrollDirectly = async () => {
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

  const handleEsewaPayment = async () => {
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
      setShowPaymentModal(false)
    }
  }

  const handleTabChange = (tab: 'overview' | 'lessons') => {
    setActiveTab(tab)
    setExpandedLessonId(null)
  }

  const toggleLesson = (lessonId: string) => {
    setExpandedLessonId(expandedLessonId === lessonId ? null : lessonId)
  }

  const formatPrice = (price: number) => price === 0 ? 'Free' : `NPR ${price.toFixed(2)}`

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    })
  }

  const calculateTotalDuration = () => {
    if (!course) return 0
    return course.lessons.reduce((total, lesson) => total + (lesson.duration || 0), 0)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-[#FD7623] mx-auto mb-4" />
          <p className="text-[#666666] text-base">Loading course details...</p>
        </div>
      </div>
    )
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-6xl mx-auto px-8 py-20">
          <div className="text-center">
            <AlertCircle className="h-20 w-20 text-[#cccccc] mx-auto mb-6" />
            <h2 className="text-3xl font-light text-[#1a1a1a] mb-4">Course Not Found</h2>
            <p className="text-[#666666] text-base mb-8">{error || 'The course you are looking for does not exist.'}</p>
            <Link href="/courses">
              <button className="group pl-8 pr-1.5 py-1.5 bg-[#1a1a1a] hover:cursor-pointer flex items-center justify-center rounded-full gap-4 hover:bg-[#2a2a2a] transition-all duration-300 mx-auto">
                <span className="text-white text-base font-normal">Back to Courses</span>
                <span className="h-12 w-12 bg-[#FD7623] rounded-full flex items-center justify-center group-hover:bg-[#ff8534] transition-colors">
                  <ArrowLeft className="w-5 h-5 text-white group-hover:-translate-x-1 transition-transform" />
                </span>
              </button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const sortedLessons = [...course.lessons].sort((a, b) => (a.order || 0) - (b.order || 0))

  return (
    <div className="w-full bg-white min-h-screen mt-16">
      {/* Hero Banner with Course Image */}
      <div className="relative w-full h-[400px] md:h-[500px]">
        {course.thumbnail ? (
          <img
            src={`http://localhost:3000${course.thumbnail}`}
            alt={course.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1a1a1a] to-[#333333]">
            <BookOpen className="h-24 w-24 text-white/30" />
          </div>
        )}
        
        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        
        {/* Back Button */}
        <Link href="/courses">
          <button className="absolute top-6 left-6 p-3 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition z-10">
            <ArrowLeft className="h-5 w-5 text-white" />
          </button>
        </Link>
        
        {/* Course Title Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
          <div className="max-w-6xl mx-auto">
            <span className="inline-block px-4 py-1.5 bg-[#FD7623] text-white text-sm font-normal rounded-full mb-4">
              {course.category}
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-light text-white mb-4 max-w-4xl leading-tight">
              {course.title}
            </h1>
            <div className="flex items-center gap-6 text-white/90">
              <div className="flex items-center gap-2">
                <User className="h-5 w-5" />
                <span className="text-base">{course.instructor.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Video className="h-5 w-5" />
                <span className="text-base">{course.lessons.length} lessons</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                <span className="text-base">{calculateTotalDuration()} min total</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="max-w-6xl mx-auto px-8 py-12">
        {/* Price and CTA Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-12 border-b border-gray-200">
          <div>
            <p className="text-sm text-[#999999] mb-1">Course Price</p>
            <p className="text-4xl font-light text-[#1a1a1a]">{formatPrice(course.price)}</p>
          </div>
          
          {isEnrolled ? (
            <Link href="/user/my-courses">
              <button className="group pl-8 pr-1.5 py-1.5 bg-green-600 hover:cursor-pointer flex items-center justify-center rounded-full gap-4 hover:bg-green-700 transition-all duration-300">
                <span className="text-white text-base font-normal flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Go to My Courses
                </span>
                <span className="h-12 w-12 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors">
                  <ChevronRight className="w-5 h-5 text-white group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
            </Link>
          ) : (
            <button 
              onClick={handleEnrollClick}
              className="group pl-8 pr-1.5 py-1.5 bg-[#1a1a1a] hover:cursor-pointer flex items-center justify-center rounded-full gap-4 hover:bg-[#2a2a2a] transition-all duration-300"
            >
              <span className="text-white text-base font-normal">
                {course.price === 0 ? 'Enroll for Free' : 'Enroll Now'}
              </span>
              <span className="h-12 w-12 bg-[#FD7623] rounded-full flex items-center justify-center group-hover:bg-[#ff8534] transition-colors">
                <ChevronRight className="w-5 h-5 text-white group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-12">
          <div className="flex gap-8">
            <button
              onClick={() => handleTabChange('overview')}
              className={`py-4 text-base font-normal border-b-2 transition-colors ${
                activeTab === 'overview' 
                  ? 'border-[#FD7623] text-[#1a1a1a]' 
                  : 'border-transparent text-[#666666] hover:text-[#1a1a1a]'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => handleTabChange('lessons')}
              className={`py-4 text-base font-normal border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'lessons' 
                  ? 'border-[#FD7623] text-[#1a1a1a]' 
                  : 'border-transparent text-[#666666] hover:text-[#1a1a1a]'
              }`}
            >
              Course Content
              <span className="text-sm">({course.lessons.length})</span>
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-12">
            {/* About this course */}
            <div>
              <h3 className="text-2xl font-light text-[#1a1a1a] mb-6">About this course</h3>
              <p className="text-[#666666] text-lg leading-relaxed whitespace-pre-line">
                {course.description}
              </p>
            </div>

            {/* Instructor Info */}
            <div className="border-t border-gray-200 pt-12">
              <h3 className="text-2xl font-light text-[#1a1a1a] mb-8">Your Instructor</h3>
              <div className="flex items-start gap-6">
                <div className="w-20 h-20 bg-gradient-to-br from-[#FD7623] to-[#ff8534] rounded-full flex items-center justify-center text-white text-2xl font-light flex-shrink-0">
                  {course.instructor.name.charAt(0).toUpperCase()}
                </div>
                <div className="space-y-2">
                  <p className="text-xl font-normal text-[#1a1a1a]">{course.instructor.name}</p>
                  <p className="text-[#666666] text-base">{course.instructor.email}</p>
                  <p className="text-[#999999] text-sm mt-4">
                    Course created on {formatDate(course.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'lessons' && (
          <div className="space-y-6">
            {course.lessons.length === 0 ? (
              <div className="text-center py-20">
                <Video className="h-20 w-20 text-[#cccccc] mx-auto mb-6" />
                <h3 className="text-2xl font-light text-[#1a1a1a] mb-4">No Lessons Yet</h3>
                <p className="text-[#666666] text-base">This course doesn't have any lessons added yet.</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-light text-[#1a1a1a]">Course Content</h3>
                  <p className="text-[#666666] text-base">
                    {sortedLessons.length} lesson{sortedLessons.length !== 1 ? 's' : ''} • {calculateTotalDuration()} min total
                  </p>
                </div>
                <div className="space-y-3">
                  {sortedLessons.map((lesson, index) => (
                    <LessonCard
                      key={lesson._id}
                      lesson={lesson}
                      index={index}
                      isExpanded={expandedLessonId === lesson._id}
                      onToggle={() => toggleLesson(lesson._id)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Payment Modal */}
      {showPaymentModal && course && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="p-8 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-light text-[#1a1a1a]">Complete Payment</h3>
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition"
                  disabled={isProcessing}
                >
                  <XCircle className="h-6 w-6 text-[#999999]" />
                </button>
              </div>
              <p className="text-[#666666] text-base mt-2">Secure payment with eSewa</p>
            </div>

            {/* Course Info */}
            <div className="p-8 border-b border-gray-200">
              <h4 className="font-normal text-[#1a1a1a] text-lg mb-4">{course.title}</h4>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[#666666] text-base">Course Fee</span>
                <span className="text-2xl font-light text-[#1a1a1a]">
                  NPR {course.price.toFixed(2)}
                </span>
              </div>
              
              <div className="flex items-center justify-between text-base text-[#999999]">
                <span>Tax</span>
                <span>NPR 0.00</span>
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between font-normal text-[#1a1a1a]">
                  <span>Total Amount</span>
                  <span>NPR {course.price.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Payment Action */}
            <div className="p-8 space-y-6">
              <button
                onClick={handleEsewaPayment}
                disabled={isProcessing}
                className="group w-full pl-6 pr-1.5 py-1.5 border-2 border-[#1a1a1a] hover:cursor-pointer flex items-center justify-between rounded-full hover:bg-[#f5f5f5] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="text-[#1a1a1a] text-base font-normal flex items-center gap-2">
                  {isProcessing ? 'Processing...' : 'Pay with'}
                  {!isProcessing && (
                    <img src="/esewa.svg" alt="eSewa" className="h-5 w-auto" />
                  )}
                </span>
                <span className="h-12 w-12 bg-[#FD7623] rounded-full flex items-center justify-center group-hover:bg-[#ff8534] transition-colors">
                  {isProcessing ? (
                    <Loader2 className="w-5 h-5 text-white animate-spin" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-white group-hover:translate-x-1 transition-transform" />
                  )}
                </span>
              </button>

              <button
                onClick={() => setShowPaymentModal(false)}
                className="w-full text-center text-[#666666] text-sm hover:text-[#1a1a1a] transition"
              >
                Cancel
              </button>

              <p className="text-xs text-center text-[#999999]">
                By completing this purchase, you agree to our terms of service
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}