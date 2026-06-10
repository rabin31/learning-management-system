"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Plus, Upload, X, BookOpen, DollarSign, Tag, Image, 
  ArrowLeft, Loader2, AlertCircle, Video, Trash2,
  ChevronUp, ChevronDown, Clock, CheckCircle
} from 'lucide-react'

interface Lesson {
  id: number
  title: string
  description: string
  videoUrl: string
  duration: number
  order: number
}

interface LessonResponse {
  message?: string
  lesson?: any
  error?: string
  success?: boolean
}

export default function AddCoursePage() {
  const router = useRouter()
  
  // Course form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '0',
    category: 'General',
    thumbnail: ''
  })
  
  // Lessons state
  const [lessons, setLessons] = useState<Lesson[]>([
    { id: 1, title: '', description: '', videoUrl: '', duration: 0, order: 1 }
  ])
  
  // Current lesson being edited
  const [currentLesson, setCurrentLesson] = useState<Lesson>({
    id: 1,
    title: '',
    description: '',
    videoUrl: '',
    duration: 0,
    order: 1
  })
  
  // File upload state
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [thumbnailPreview, setThumbnailPreview] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [activeTab, setActiveTab] = useState<'course' | 'lessons'>('course')
  const [courseId, setCourseId] = useState<string>('')
  const [lessonCreationStatus, setLessonCreationStatus] = useState<{
    total: number
    created: number
    failed: number
    errors: string[]
  }>({ total: 0, created: 0, failed: 0, errors: [] })
  
  // User state
  const [userName, setUserName] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  // Protected route check
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('instructor_token')
      const userDataStr = localStorage.getItem('instructor_data')
      
      if (!token) {
        router.push('/login/instructor')
        return
      }
      
      if (userDataStr) {
        try {
          const userData = JSON.parse(userDataStr)
          setUserName(userData.name || "Instructor")
        } catch (error) {
          console.error('Error parsing user data:', error)
          router.push('/login/instructor')
        }
      }
      setIsLoading(false)
    }
    
    checkAuth()
  }, [router])

  // Handle file upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
      if (!validTypes.includes(file.type)) {
        setError('Please upload a valid image (JPEG, PNG, JPG, WEBP)')
        return
      }
      
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size should be less than 5MB')
        return
      }
      
      setThumbnailFile(file)
      setThumbnailPreview(URL.createObjectURL(file))
      setFormData(prev => ({ ...prev, thumbnail: file.name }))
      setError('')
    }
  }

  // Handle course form input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  // Handle lesson input changes
  const handleLessonChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setCurrentLesson(prev => ({ 
      ...prev, 
      [name]: name === 'duration' ? parseInt(value) || 0 : value 
    }))
  }

  // Add lesson to list
  const addLesson = () => {
    if (!currentLesson.title.trim() || !currentLesson.videoUrl.trim()) {
      setError('Lesson title and video URL are required')
      return
    }

    const newLesson = {
      ...currentLesson,
      id: lessons.length + 1,
      order: lessons.length + 1
    }

    setLessons(prev => [...prev, newLesson])
    
    // Reset current lesson for next input
    setCurrentLesson({
      id: lessons.length + 2,
      title: '',
      description: '',
      videoUrl: '',
      duration: 0,
      order: lessons.length + 2
    })
    
    setError('')
  }

  // Remove lesson from list
  const removeLesson = (id: number) => {
    if (lessons.length <= 1) {
      setError('At least one lesson is required')
      return
    }
    
    const updatedLessons = lessons.filter(lesson => lesson.id !== id)
    // Update order numbers
    const reorderedLessons = updatedLessons.map((lesson, index) => ({
      ...lesson,
      order: index + 1
    }))
    
    setLessons(reorderedLessons)
  }

  // Move lesson up/down
  const moveLesson = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === lessons.length - 1)
    ) {
      return
    }

    const newLessons = [...lessons]
    const newIndex = direction === 'up' ? index - 1 : index + 1
    
    // Swap lessons
    [newLessons[index], newLessons[newIndex]] = [newLessons[newIndex], newLessons[index]]
    
    // Update order numbers
    const reorderedLessons = newLessons.map((lesson, i) => ({
      ...lesson,
      order: i + 1
    }))
    
    setLessons(reorderedLessons)
  }

  // Remove thumbnail
  const removeThumbnail = () => {
    setThumbnailFile(null)
    if (thumbnailPreview) {
      URL.revokeObjectURL(thumbnailPreview)
    }
    setThumbnailPreview('')
    setFormData(prev => ({ ...prev, thumbnail: '' }))
  }

  // Create lessons after course is created
  const createLessonsForCourse = async (courseId: string, token: string) => {
    // Filter out empty lessons
    const validLessons = lessons.filter(lesson => lesson.title.trim() && lesson.videoUrl.trim())
    
    if (validLessons.length === 0) {
      return { created: 0, failed: 0, errors: ['No valid lessons to create'], results: [] }
    }

    const lessonsData = validLessons.map(lesson => ({
      title: lesson.title,
      content: lesson.description, // Note: Your backend expects 'content' not 'description'
      videoUrl: lesson.videoUrl,
      duration: lesson.duration,
      order: lesson.order
    }))

    console.log('Creating lessons for course:', courseId)
    console.log('Valid lessons data:', lessonsData)
    console.log('API URL:', `http://localhost:3000/api/course/${courseId}/lessons`)

    const results: LessonResponse[] = []
    const errors: string[] = []
    let created = 0
    let failed = 0

    // Update status
    setLessonCreationStatus({
      total: lessonsData.length,
      created: 0,
      failed: 0,
      errors: []
    })

    // Create lessons one by one
    for (let i = 0; i < lessonsData.length; i++) {
      const lesson = lessonsData[i]
      try {
        console.log(`Creating lesson ${i + 1}/${lessonsData.length}:`, lesson.title)
        
        const response = await fetch(`http://localhost:3000/api/course/${courseId}/lessons`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(lesson)
        })

        console.log('Response status:', response.status)
        
        let data
        try {
          data = await response.json()
        } catch (parseError) {
          const text = await response.text()
          console.error('Failed to parse response:', text)
          throw new Error('Invalid JSON response from server')
        }
        
        if (!response.ok) {
          throw new Error(data.error || data.message || `Server error: ${response.status}`)
        }

        // Check if lesson was created successfully
        if (data.success === false || !data.lesson) {
          throw new Error(data.error || 'Lesson creation failed')
        }

        console.log(`Lesson ${i + 1} created successfully:`, data.lesson)
        results.push(data)
        created++
        
        // Update status
        setLessonCreationStatus(prev => ({
          ...prev,
          created: prev.created + 1
        }))
        
        // Small delay between requests to avoid overwhelming server
        await new Promise(resolve => setTimeout(resolve, 500))
        
      } catch (err: any) {
        console.error(`Failed to create lesson ${i + 1}:`, err)
        failed++
        const errorMessage = `Lesson "${lesson.title}": ${err.message}`
        errors.push(errorMessage)
        
        // Update status
        setLessonCreationStatus(prev => ({
          ...prev,
          failed: prev.failed + 1,
          errors: [...prev.errors, errorMessage]
        }))
      }
    }

    return { created, failed, errors, results }
  }

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError('')
    setSuccess('')
    setLessonCreationStatus({ total: 0, created: 0, failed: 0, errors: [] })

    try {
      const token = localStorage.getItem('instructor_token')
      if (!token) {
        router.push('/login/instructor')
        return
      }

      // Validate form
      if (!formData.title.trim() || !formData.description.trim()) {
        throw new Error('Course title and description are required')
      }

      // Validate lessons
      const validLessons = lessons.filter(lesson => lesson.title.trim() && lesson.videoUrl.trim())
      if (validLessons.length === 0) {
        throw new Error('At least one lesson with title and video URL is required')
      }

      // Create FormData for file upload
      const formDataToSend = new FormData()
      formDataToSend.append('title', formData.title)
      formDataToSend.append('description', formData.description)
      formDataToSend.append('price', formData.price)
      formDataToSend.append('category', formData.category)
      
      if (thumbnailFile) {
        formDataToSend.append('thumbnail', thumbnailFile)
      }

      console.log('Step 1: Creating course...')
      console.log('Course data:', { title: formData.title, description: formData.description, price: formData.price, category: formData.category })
      
      // Step 1: Create the course
      const courseResponse = await fetch('http://localhost:3000/api/course', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formDataToSend
      })

      // Handle course creation response
      let courseData
      try {
        courseData = await courseResponse.json()
      } catch (parseError) {
        const text = await courseResponse.text()
        console.error('Failed to parse course response:', text)
        throw new Error(`Invalid response from server: ${text.substring(0, 200)}`)
      }

      if (!courseResponse.ok) {
        throw new Error(courseData.error || courseData.message || `Failed to create course (${courseResponse.status})`)
      }

      console.log('✅ Course created successfully:', courseData)
      
      // Get course ID from response
      const createdCourseId = courseData.course?._id || courseData.course?.id || courseData._id
      if (!createdCourseId) {
        console.error('No course ID in response:', courseData)
        throw new Error('Course created but no course ID returned')
      }
      
      setCourseId(createdCourseId)
      setSuccess('Course created successfully! Now adding lessons...')

      // Step 2: Create lessons for the course
      console.log('Step 2: Creating lessons...')
      const lessonResults = await createLessonsForCourse(createdCourseId, token)
      
      console.log('Lesson creation results:', lessonResults)
      
      if (lessonResults.failed > 0) {
        setError(`${lessonResults.created} lessons created, ${lessonResults.failed} failed. Check errors below.`)
        setSuccess(`Course created successfully! ${lessonResults.created}/${validLessons.length} lessons added.`)
      } else {
        setSuccess(`✅ Course and all ${lessonResults.created} lessons created successfully! Redirecting...`)
      }
      
      // Reset form and redirect
      setTimeout(() => {
        resetForm()
        router.push('/instructor/courses')
      }, 3000)

    } catch (err: any) {
      console.error('Submission error:', err)
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Reset form
  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      price: '0',
      category: 'General',
      thumbnail: ''
    })
    setLessons([{ id: 1, title: '', description: '', videoUrl: '', duration: 0, order: 1 }])
    setCurrentLesson({ id: 2, title: '', description: '', videoUrl: '', duration: 0, order: 2 })
    setThumbnailFile(null)
    if (thumbnailPreview) {
      URL.revokeObjectURL(thumbnailPreview)
    }
    setThumbnailPreview('')
    setCourseId('')
    setLessonCreationStatus({ total: 0, created: 0, failed: 0, errors: [] })
  }

  // Cleanup thumbnail URL on unmount
  useEffect(() => {
    return () => {
      if (thumbnailPreview) {
        URL.revokeObjectURL(thumbnailPreview)
      }
    }
  }, [thumbnailPreview])

  // Categories for dropdown
  const categories = [
    'General',
    'Web Development',
    'Mobile Development',
    'Data Science',
    'Machine Learning',
    'UI/UX Design',
    'Business',
    'Marketing',
    'Photography',
    'Music',
    'Language',
    'Health & Fitness'
  ]

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center">
          <Loader2 className="h-8 w-8 animate-spin text-orange-500 mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 text-gray-800">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => router.back()}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Go back"
              >
                <ArrowLeft size={20} className="text-gray-600" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Create New Course</h1>
                <p className="text-sm text-gray-600">Add course details and lessons</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">
                Lessons: <span className="font-semibold">{lessons.length}</span>
              </span>
            </div>
          </div>
          
          {/* Tabs */}
          <div className="mt-4 flex space-x-1 border-b">
            <button
              onClick={() => setActiveTab('course')}
              className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                activeTab === 'course'
                  ? 'bg-orange-50 text-orange-700 border-b-2 border-orange-500'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              Course Details
            </button>
            <button
              onClick={() => setActiveTab('lessons')}
              className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                activeTab === 'lessons'
                  ? 'bg-orange-50 text-orange-700 border-b-2 border-orange-500'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              Lessons ({lessons.length})
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 sm:p-6">
        {/* Success Message */}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircle className="h-5 w-5 text-green-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-green-800">{success}</p>
                {courseId && (
                  <p className="text-xs text-green-700 mt-1">
                    Course ID: <code className="bg-green-100 px-1 rounded">{courseId}</code>
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <AlertCircle className="h-5 w-5 text-red-400" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <p className="mt-1 text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Lesson Creation Progress */}
        {lessonCreationStatus.total > 0 && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="text-sm font-medium text-blue-800 mb-2">
              Creating Lessons... ({lessonCreationStatus.created}/{lessonCreationStatus.total})
            </h4>
            <div className="flex items-center mb-2">
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${(lessonCreationStatus.created / lessonCreationStatus.total) * 100}%` 
                  }}
                ></div>
              </div>
            </div>
            {lessonCreationStatus.failed > 0 && (
              <div className="mt-3">
                <p className="text-xs font-medium text-red-600 mb-1">Failed lessons:</p>
                <ul className="text-xs text-red-500 space-y-1">
                  {lessonCreationStatus.errors.slice(0, 3).map((err, index) => (
                    <li key={index} className="flex items-start">
                      <span className="mr-1">•</span>
                      <span className="flex-1">{err}</span>
                    </li>
                  ))}
                  {lessonCreationStatus.errors.length > 3 && (
                    <li className="text-red-400">
                      • ...and {lessonCreationStatus.errors.length - 3} more errors
                    </li>
                  )}
                </ul>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Course Details Tab */}
          {activeTab === 'course' && (
            <div className="space-y-6">
              {/* Course Title */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
                  <BookOpen size={18} className="mr-2 text-orange-500" />
                  Course Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., Complete Web Development Bootcamp"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
                  required
                />
                <p className="text-sm text-gray-500 mt-2">Make it clear and descriptive to attract students</p>
              </div>

              {/* Course Description */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="What will students learn in this course? What are the prerequisites? What makes this course special?"
                  rows={5}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition resize-none"
                  required
                />
                <p className="text-sm text-gray-500 mt-2">Describe what makes your course unique</p>
              </div>

              {/* Price and Category */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
                    <DollarSign size={18} className="mr-2 text-orange-500" />
                    Price (Rs.) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-gray-500">Rs.</span>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                      className="w-full pl-8 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
                      required
                    />
                  </div>
                  <p className="text-sm text-gray-500 mt-2">Set Rs.0 for a free course</p>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
                    <Tag size={18} className="mr-2 text-orange-500" />
                    Category *
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition bg-white"
                    required
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <p className="text-sm text-gray-500 mt-2">Help students find your course</p>
                </div>
              </div>

              {/* Thumbnail Upload */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
                  <Image size={18} className="mr-2 text-orange-500" />
                  Course Thumbnail
                </label>
                
                <div className="space-y-4">
                  <div className="text-sm text-gray-600">
                    <p>Upload a course image that represents your content.</p>
                    <p className="mt-1 text-xs text-gray-500">Recommended: 1280x720 pixels, JPG, PNG, or WebP (Max 5MB)</p>
                  </div>
                  
                  {thumbnailPreview ? (
                    <div className="relative">
                      <div className="w-full h-64 rounded-lg overflow-hidden border-2 border-gray-200">
                        <img
                          src={thumbnailPreview}
                          alt="Thumbnail preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={removeThumbnail}
                        className="absolute top-3 right-3 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition shadow-lg"
                        aria-label="Remove thumbnail"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-orange-500 transition group">
                      <input
                        type="file"
                        id="thumbnail-upload"
                        accept="image/jpeg,image/png,image/jpg,image/webp"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <label
                        htmlFor="thumbnail-upload"
                        className="cursor-pointer flex flex-col items-center"
                      >
                        <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-orange-200 transition">
                          <Upload size={28} className="text-orange-500" />
                        </div>
                        <p className="text-gray-700 font-medium">Click to upload thumbnail</p>
                        <p className="text-sm text-gray-500 mt-1">or drag and drop</p>
                      </label>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Lessons Tab */}
          {activeTab === 'lessons' && (
            <div className="space-y-6">
              {/* Existing Lessons */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Course Lessons ({lessons.length})</h3>
                
                {lessons.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Video className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p>No lessons added yet</p>
                    <p className="text-sm mt-1">Add your first lesson below</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {lessons.map((lesson, index) => (
                      <div key={lesson.id} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center">
                            <span className="flex items-center justify-center w-8 h-8 bg-orange-100 text-orange-700 rounded-full text-sm font-semibold mr-3">
                              {lesson.order}
                            </span>
                            <div>
                              <h4 className="font-medium text-gray-900">
                                {lesson.title || 'Untitled Lesson'}
                                {!lesson.title.trim() && (
                                  <span className="ml-2 text-xs text-red-500">(Missing title)</span>
                                )}
                              </h4>
                              {lesson.duration > 0 && (
                                <div className="flex items-center text-sm text-gray-500 mt-1">
                                  <Clock size={14} className="mr-1" />
                                  {lesson.duration} minutes
                                </div>
                              )}
                              {!lesson.videoUrl.trim() && (
                                <div className="flex items-center text-sm text-red-500 mt-1">
                                  <AlertCircle size={14} className="mr-1" />
                                  Missing video URL
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <button
                              type="button"
                              onClick={() => moveLesson(index, 'up')}
                              disabled={index === 0}
                              className={`p-1 rounded ${
                                index === 0 
                                  ? 'text-gray-300 cursor-not-allowed' 
                                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                              }`}
                            >
                              <ChevronUp size={18} />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveLesson(index, 'down')}
                              disabled={index === lessons.length - 1}
                              className={`p-1 rounded ${
                                index === lessons.length - 1
                                  ? 'text-gray-300 cursor-not-allowed' 
                                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                              }`}
                            >
                              <ChevronDown size={18} />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeLesson(lesson.id)}
                              className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                        {lesson.description && (
                          <p className="text-sm text-gray-600 mt-2 ml-11">{lesson.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add New Lesson Form */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Lesson</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Lesson Title *
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={currentLesson.title}
                      onChange={handleLessonChange}
                      placeholder="e.g., Introduction to JavaScript"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description (Content) *
                    </label>
                    <textarea
                      name="description"
                      value={currentLesson.description}
                      onChange={handleLessonChange}
                      placeholder="What will students learn in this lesson? (This will be saved as 'content' in database)"
                      rows={3}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition resize-none"
                    />
                    <p className="text-xs text-gray-500 mt-1">Note: This will be saved as 'content' field in the database</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Video URL *
                      </label>
                      <input
                        type="url"
                        name="videoUrl"
                        value={currentLesson.videoUrl}
                        onChange={handleLessonChange}
                        placeholder="https://example.com/video.mp4 or YouTube/Vimeo link"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
                      />
                      <p className="text-xs text-gray-500 mt-1">YouTube, Vimeo, or direct video link</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Duration (minutes)
                      </label>
                      <input
                        type="number"
                        name="duration"
                        value={currentLesson.duration || ''}
                        onChange={handleLessonChange}
                        placeholder="0"
                        min="0"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={addLesson}
                    className="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition font-medium flex items-center justify-center"
                  >
                    <Plus size={18} className="mr-2" />
                    Add Lesson
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Navigation and Submit Buttons */}
          <div className="sticky bottom-0 bg-gray-50 pt-6 pb-8 border-t border-gray-100">
            <div className="flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0">
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('course')}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                    activeTab === 'course'
                      ? 'bg-orange-100 text-orange-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  Course Details
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('lessons')}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                    activeTab === 'lessons'
                      ? 'bg-orange-100 text-orange-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  Lessons ({lessons.length})
                </button>
              </div>
              
              <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
                <button
                  type="button"
                  onClick={() => router.push('/instructor/courses')}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !formData.title || !formData.description || lessons.filter(l => l.title.trim() && l.videoUrl.trim()).length === 0}
                  className="px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition font-medium flex items-center justify-center min-w-[140px] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus size={18} className="mr-2" />
                      Create Course with {lessons.filter(l => l.title.trim() && l.videoUrl.trim()).length} Lesson{lessons.filter(l => l.title.trim() && l.videoUrl.trim()).length !== 1 ? 's' : ''}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* Debug Info Panel */}
        <div className="mt-8 p-6 bg-gray-50 rounded-xl border border-gray-200">
          <h3 className="font-bold text-gray-900 mb-3">Debug Information</h3>
          <div className="space-y-2 text-sm">
            <div className="grid grid-cols-2 gap-2">
              <span className="text-gray-600">Course Title:</span>
              <span className="font-medium">{formData.title || 'Not set'}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <span className="text-gray-600">Total Lessons:</span>
              <span className="font-medium">{lessons.length}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <span className="text-gray-600">Valid Lessons:</span>
              <span className={`font-medium ${lessons.filter(l => l.title.trim() && l.videoUrl.trim()).length === lessons.length ? 'text-green-600' : 'text-yellow-600'}`}>
                {lessons.filter(l => l.title.trim() && l.videoUrl.trim()).length}/{lessons.length}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <span className="text-gray-600">Course Endpoint:</span>
              <code className="bg-gray-100 px-2 py-1 rounded">POST /api/course</code>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <span className="text-gray-600">Lesson Endpoint:</span>
              <code className="bg-gray-100 px-2 py-1 rounded">POST /api/course/:id/lessons</code>
            </div>
            {courseId && (
              <div className="grid grid-cols-2 gap-2">
                <span className="text-gray-600">Created Course ID:</span>
                <code className="bg-blue-100 text-blue-700 px-2 py-1 rounded truncate">{courseId}</code>
              </div>
            )}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-500">
                <strong>Note:</strong> Make sure your backend is running on http://localhost:3000 and the routes are configured correctly.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}