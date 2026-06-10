"use client"

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Lesson } from '../../app/types/course.types'
import { 
  Plus, Edit2, Trash2, Save, X, Loader2, 
  AlertCircle, CheckCircle, Video, Clock, 
  FileText, Youtube, ExternalLink, GripVertical
} from 'lucide-react'

interface ImprovedLessonManagerProps {
  courseId: string
  existingLessons: Lesson[]
  onClose: () => void
}

// Helper function to convert YouTube URL to embed URL
const getYouTubeEmbedUrl = (url: string): string | null => {
  if (!url) return null
  
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s]+)/,
    /youtube\.com\/watch\?.*v=([^&\s]+)/
  ]
  
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match && match[1]) {
      return `https://www.youtube.com/embed/${match[1]}`
    }
  }
  
  return null
}

// Video Preview Component
const VideoPreview = ({ videoUrl }: { videoUrl: string }) => {
  const embedUrl = getYouTubeEmbedUrl(videoUrl)
  
  if (embedUrl) {
    return (
      <div className="relative w-full rounded-lg overflow-hidden" style={{ paddingBottom: '56.25%' }}>
        <iframe
          className="absolute top-0 left-0 w-full h-full"
          src={embedUrl}
          title="Video preview"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    )
  }
  
  return (
    <div className="bg-gray-100 rounded-lg p-4 text-center">
      <Youtube className="h-10 w-10 text-gray-400 mx-auto mb-2" />
      <p className="text-xs text-gray-600 mb-2">Preview not available</p>
      {videoUrl && (
        <Link 
          href={videoUrl || '#'} 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={(e) => {
            if (!videoUrl) {
              e.preventDefault()
            }
          }}
          className="inline-flex items-center text-blue-600 hover:text-blue-700 text-xs font-medium"
        >
          <ExternalLink className="h-3 w-3 mr-1" />
          Open video
        </Link>
      )}
    </div>
  )
}

const ImprovedLessonManager = ({ courseId, existingLessons, onClose }: ImprovedLessonManagerProps) => {
  const [lessons, setLessons] = useState<Lesson[]>(existingLessons)
  const [isAddingLesson, setIsAddingLesson] = useState(false)
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  const [lessonForm, setLessonForm] = useState({
    title: '',
    content: '',
    videoUrl: '',
    duration: 0,
    order: 0
  })

  useEffect(() => {
    setLessons(existingLessons.sort((a, b) => (a.order || 0) - (b.order || 0)))
  }, [existingLessons])

  const resetForm = () => {
    setLessonForm({
      title: '',
      content: '',
      videoUrl: '',
      duration: 0,
      order: lessons.length + 1
    })
    setIsAddingLesson(false)
    setEditingLessonId(null)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setLessonForm(prev => ({
      ...prev,
      [name]: name === 'duration' || name === 'order' ? parseInt(value) || 0 : value
    }))
  }

  const startAddingLesson = () => {
    setIsAddingLesson(true)
    setEditingLessonId(null)
    setLessonForm({
      title: '',
      content: '',
      videoUrl: '',
      duration: 0,
      order: lessons.length + 1
    })
    setError('')
    setSuccess('')
  }

  const startEditingLesson = (lesson: Lesson) => {
    setEditingLessonId(lesson._id)
    setIsAddingLesson(false)
    
    // Ensure all fields are populated with current values
    const formData = {
      title: lesson.title || '',
      content: lesson.content || '',
      videoUrl: lesson.videoUrl || '',
      duration: lesson.duration || 0,
      order: lesson.order || 1
    }
    
    setLessonForm(formData)
    setError('')
    setSuccess('')
    
    // Scroll to form (only on client side)
    if (typeof window !== 'undefined') {
      setTimeout(() => {
        const formElement = document.getElementById('lesson-form')
        if (formElement) {
          formElement.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }, 100)
    }
  }

  const handleSubmitLesson = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      const token = localStorage.getItem('instructor_token')
      if (!token) {
        throw new Error('Authentication required')
      }

      // Validate
      if (!lessonForm.title.trim()) {
        throw new Error('Lesson title is required')
      }
      if (!lessonForm.videoUrl.trim()) {
        throw new Error('Video URL is required')
      }

      if (editingLessonId) {
        // Update existing lesson
        const response = await fetch(
          `http://localhost:3000/api/course/${courseId}/lessons/${editingLessonId}`,
          {
            method: 'PUT',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(lessonForm)
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || 'Failed to update lesson')
        }

        setLessons(prev => prev.map(lesson => 
          lesson._id === editingLessonId ? data.lesson : lesson
        ))
        setSuccess('Lesson updated successfully!')
      } else {
        // Add new lesson
        const response = await fetch(
          `http://localhost:3000/api/course/${courseId}/lessons`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(lessonForm)
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || 'Failed to add lesson')
        }

        setLessons(prev => [...prev, data.lesson])
        setSuccess('Lesson added successfully!')
      }

      resetForm()
      setTimeout(() => setSuccess(''), 3000)

    } catch (err: any) {
      console.error('Error saving lesson:', err)
      setError(err.message || 'Failed to save lesson')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteLesson = async (lessonId: string) => {
    if (!confirm('Are you sure you want to delete this lesson?')) {
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('instructor_token')
      if (!token) {
        throw new Error('Authentication required')
      }

      const response = await fetch(
        `http://localhost:3000/api/course/${courseId}/lessons/${lessonId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete lesson')
      }

      setLessons(prev => prev.filter(lesson => lesson._id !== lessonId))
      setSuccess('Lesson deleted successfully!')
      setTimeout(() => setSuccess(''), 3000)

    } catch (err: any) {
      console.error('Error deleting lesson:', err)
      setError(err.message || 'Failed to delete lesson')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-lg font-semibold text-gray-900">Manage Course Lessons</h4>
          <p className="text-sm text-gray-600 mt-1">
            Add, edit, or remove lessons from your course
          </p>
        </div>
        {!isAddingLesson && !editingLessonId && (
          <button
            onClick={startAddingLesson}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition font-medium flex items-center shadow-sm"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Lesson
          </button>
        )}
      </div>

      {/* Messages */}
      {success && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 text-green-400 mr-3" />
            <p className="text-sm font-medium text-green-800">{success}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-400 mr-3" />
            <div>
              <p className="text-sm font-medium text-red-800">Error</p>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Lesson Form */}
      {(isAddingLesson || editingLessonId) && (
        <div 
          id="lesson-form"
          className="bg-gradient-to-r from-orange-50 to-white border-2 border-orange-200 rounded-xl p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <h5 className="text-lg font-semibold text-gray-900">
              {editingLessonId ? 'Edit Lesson' : 'Add New Lesson'}
            </h5>
            <button
              onClick={resetForm}
              className="p-2 hover:bg-white rounded-lg transition"
              disabled={isLoading}
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>

          <form onSubmit={handleSubmitLesson} className="space-y-4">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Lesson Title *
              </label>
              <input
                type="text"
                name="title"
                value={lessonForm.title}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
                placeholder="e.g., Introduction to React Hooks"
              />
            </div>

            {/* Video URL with Preview */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Video URL * (YouTube)
                {editingLessonId && lessonForm.videoUrl && (
                  <span className="ml-2 text-xs text-green-600 font-normal">
                    ✓ Current URL loaded
                  </span>
                )}
              </label>
              <div className="relative">
                <input
                  type="url"
                  name="videoUrl"
                  value={lessonForm.videoUrl}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition mb-3"
                  placeholder="https://www.youtube.com/watch?v=..."
                />
                {lessonForm.videoUrl && (
                  <div className="absolute right-3 top-3 flex items-center">
                    <Youtube className="h-5 w-5 text-red-500" />
                  </div>
                )}
              </div>
              
              {/* Video Preview */}
              {lessonForm.videoUrl && (
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <p className="text-xs font-medium text-gray-700 mb-3 flex items-center justify-between">
                    <span className="flex items-center">
                      <Youtube className="h-4 w-4 mr-2 text-red-600" />
                      Video Preview
                    </span>
                    {editingLessonId && (
                      <span className="text-green-600">Editing current video</span>
                    )}
                  </p>
                  <VideoPreview videoUrl={lessonForm.videoUrl} />
                </div>
              )}
            </div>

            {/* Duration and Order */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Clock className="h-4 w-4 mr-2 text-orange-500" />
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  name="duration"
                  value={lessonForm.duration}
                  onChange={handleInputChange}
                  min="0"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <GripVertical className="h-4 w-4 mr-2 text-orange-500" />
                  Order
                </label>
                <input
                  type="number"
                  name="order"
                  value={lessonForm.order}
                  onChange={handleInputChange}
                  min="1"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition"
                  placeholder="1"
                />
              </div>
            </div>

            {/* Content/Description */}
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                <FileText className="h-4 w-4 mr-2 text-orange-500" />
                Lesson Description
              </label>
              <textarea
                name="content"
                value={lessonForm.content}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition resize-none"
                placeholder="Describe what students will learn in this lesson..."
              />
            </div>

            {/* Submit Buttons */}
            <div className="flex justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={resetForm}
                disabled={isLoading}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-white transition font-medium disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition font-medium flex items-center disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    {editingLessonId ? 'Update' : 'Add'} Lesson
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lessons List */}
      <div>
        <h5 className="text-sm font-semibold text-gray-700 mb-3">
          Course Lessons ({lessons.length})
        </h5>
        
        {lessons.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
            <Video className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600 font-medium mb-1">No lessons yet</p>
            <p className="text-sm text-gray-500 mb-4">Start by adding your first lesson</p>
            {!isAddingLesson && (
              <button
                onClick={startAddingLesson}
                className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition font-medium inline-flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add First Lesson
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {lessons.map((lesson, index) => (
              <div 
                key={lesson._id} 
                className={`bg-white border rounded-lg p-4 hover:shadow-md transition-shadow ${
                  editingLessonId === lesson._id ? 'border-orange-500 bg-orange-50' : 'border-gray-200'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Lesson Number */}
                  <div className="flex items-center justify-center w-10 h-10 bg-orange-100 text-orange-700 rounded-full text-sm font-bold flex-shrink-0 mt-1">
                    {index + 1}
                  </div>

                  {/* Lesson Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h6 className="font-semibold text-gray-900">{lesson.title}</h6>
                      {editingLessonId === lesson._id && (
                        <span className="px-2 py-1 bg-orange-500 text-white text-xs font-semibold rounded-full">
                          Editing
                        </span>
                      )}
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 mb-3">
                      {lesson.duration > 0 && (
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-1 text-gray-400" />
                          {lesson.duration} min
                        </div>
                      )}
                      {lesson.videoUrl && (
                        <div className="flex items-center">
                          <Youtube className="h-4 w-4 mr-1 text-red-500" />
                          <Link 
                            href={lesson.videoUrl || '#'} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-700 flex items-center"
                            onClick={(e) => {
                              e.stopPropagation()
                              if (!lesson.videoUrl) {
                                e.preventDefault()
                              }
                            }}
                          >
                            Video Link
                            <ExternalLink className="h-3 w-3 ml-1" />
                          </Link>
                        </div>
                      )}
                    </div>

                    {lesson.content && (
                      <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                        {lesson.content}
                      </p>
                    )}

                    {/* Video Preview */}
                    {lesson.videoUrl && (
                      <div className="mt-3">
                        <VideoPreview videoUrl={lesson.videoUrl} />
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <button
                      onClick={() => startEditingLesson(lesson)}
                      disabled={isLoading || isAddingLesson}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition disabled:opacity-50"
                      title="Edit lesson"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteLesson(lesson._id)}
                      disabled={isLoading || isAddingLesson || editingLessonId !== null}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition disabled:opacity-50"
                      title="Delete lesson"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Info */}
      {lessons.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start">
            <AlertCircle className="h-5 w-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">💡 Lesson Management Tips:</p>
              <ul className="space-y-1 text-xs">
                <li>• Use the order number to organize lesson sequence</li>
                <li>• Video URLs must be from YouTube for preview to work</li>
                <li>• Set accurate durations to help students plan their time</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ImprovedLessonManager