"use client"

import { useState, useEffect } from 'react'
import { Course, CourseFormData } from '../../app/types/course.types'
import {
  X, Save, Loader2, AlertCircle, BookOpen, DollarSign,
  Tag, Image, FileText, CheckCircle, Upload
} from 'lucide-react'
import ImprovedLessonManager from './LessonManager'

interface EditCourseModalProps {
  isOpen: boolean
  onClose: () => void
  course: Course | null
  onUpdate: (updatedCourse: Course) => void
}

const EditCourseModal = ({ isOpen, onClose, course, onUpdate }: EditCourseModalProps) => {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [activeTab, setActiveTab] = useState<'course' | 'lessons'>('course')
  const [formData, setFormData] = useState<CourseFormData>({
    title: '',
    description: '',
    price: 0,
    category: '',
    thumbnail: ''
  })
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [thumbnailPreview, setThumbnailPreview] = useState('')

  useEffect(() => {
    if (course) {
      setFormData({
        title: course.title,
        description: course.description,
        price: course.price,
        category: course.category,
        thumbnail: course.thumbnail
      })
      if (course.thumbnail) {
        setThumbnailPreview(`http://localhost:3000${course.thumbnail}`)
      }
    }
  }, [course])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' ? parseFloat(value) || 0 : value
    }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
      if (!validTypes.includes(file.type)) {
        setError('Please upload a valid image (JPEG, PNG, JPG, WEBP)')
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size should be less than 5MB')
        return
      }
      setThumbnailFile(file)
      setThumbnailPreview(URL.createObjectURL(file))
      setError('')
    }
  }

  const removeThumbnail = () => {
    setThumbnailFile(null)
    if (thumbnailPreview && thumbnailPreview.startsWith('blob:')) {
      URL.revokeObjectURL(thumbnailPreview)
    }
    setThumbnailPreview('')
    setFormData(prev => ({ ...prev, thumbnail: '' }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!course) return

    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      const token = localStorage.getItem('instructor_token')
      if (!token) throw new Error('Authentication required')

      if (!formData.title.trim() || !formData.description.trim()) {
        throw new Error('Title and description are required')
      }

      const formDataToSend = new FormData()
      formDataToSend.append('title', formData.title)
      formDataToSend.append('description', formData.description)
      formDataToSend.append('price', formData.price.toString())
      formDataToSend.append('category', formData.category)
      if (thumbnailFile) {
        formDataToSend.append('thumbnail', thumbnailFile)
      }

      const response = await fetch(`http://localhost:3000/api/course/${course._id}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formDataToSend
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || data.message || 'Failed to update course')
      }

      setSuccess('Course updated successfully!')
      onUpdate(data)
      setTimeout(() => onClose(), 2000)
    } catch (err: any) {
      console.error('Error updating course:', err)
      setError(err.message || 'Failed to update course')
    } finally {
      setIsLoading(false)
    }
  }

  const resetForm = () => {
    if (course) {
      setFormData({
        title: course.title,
        description: course.description,
        price: course.price,
        category: course.category,
        thumbnail: course.thumbnail
      })
    }
    setThumbnailFile(null)
    setError('')
    setSuccess('')
  }

  const categories = [
    'Web Development', 'Mobile Development', 'Data Science',
    'Machine Learning', 'UI/UX Design', 'Business', 'Marketing',
    'Photography', 'Music', 'Language', 'Health & Fitness', 'General'
  ]

  if (!isOpen || !course) return null

  return (
    // FULL SCREEN
    <div className="fixed inset-0 z-50 bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 flex-shrink-0">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-start gap-4">
          <div className="min-w-0">
            <h3 className="text-2xl font-bold text-gray-800 mb-1 truncate">Edit Course</h3>
            <p className="text-gray-600 text-sm">Update course details and manage lessons</p>
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0 disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 flex-shrink-0">
        <div className="max-w-7xl mx-auto px-6 py-3 flex gap-2 flex-wrap">
          <button
            onClick={() => setActiveTab('course')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition flex items-center gap-2 ${
              activeTab === 'course'
                ? 'bg-orange-500 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Course Details
          </button>
          <button
            onClick={() => setActiveTab('lessons')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition flex items-center gap-2 ${
              activeTab === 'lessons'
                ? 'bg-orange-500 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <FileText className="h-4 w-4" />
            Manage Lessons ({course.lessons.length})
          </button>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-6 py-6">
          {/* Messages */}
          {success && (
            <div className="mb-6 flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 px-4 py-3 rounded-lg">
              <CheckCircle className="h-4 w-4 flex-shrink-0" />
              {success}
            </div>
          )}
          {error && (
            <div className="mb-6 flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-200 px-4 py-3 rounded-lg">
              <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-800">Error</p>
                <p className="mt-0.5">{error}</p>
              </div>
            </div>
          )}

          {/* Course Details Tab */}
          {activeTab === 'course' && (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <BookOpen className="h-4 w-4 mr-2 text-orange-500" />
                  Course Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition"
                  placeholder="Enter course title"
                />
              </div>

              {/* Description */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <FileText className="h-4 w-4 mr-2 text-orange-500" />
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  rows={5}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition resize-none"
                  placeholder="Describe what students will learn in this course..."
                />
              </div>

              {/* Price + Category */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <DollarSign className="h-4 w-4 mr-2 text-orange-500" />
                    Price (Rs.) *
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition"
                    placeholder="0.00"
                  />
                  <p className="text-xs text-gray-500 mt-2">Set to 0 for a free course</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <Tag className="h-4 w-4 mr-2 text-orange-500" />
                    Category *
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition bg-white"
                  >
                    <option value="">Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Thumbnail */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
                  {/* eslint-disable-next-line jsx-a11y/alt-text */}
                  <Image className="h-4 w-4 mr-2 text-orange-500" />
                  Course Thumbnail
                </label>

                <div className="space-y-4">
                  <div className="text-xs text-gray-700 bg-orange-50 border border-orange-200 p-3 rounded-lg">
                    <p className="font-medium text-gray-800 mb-1">Thumbnail tips</p>
                    <ul className="space-y-0.5 text-gray-600">
                      <li>• Recommended size: 1280×720 px (16:9)</li>
                      <li>• Accepted formats: JPG, PNG, WebP</li>
                      <li>• Maximum file size: 5MB</li>
                    </ul>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start gap-6">
                    {/* Preview */}
                    <div className="flex-shrink-0">
                      <p className="text-xs font-medium text-gray-600 mb-2">
                        {thumbnailFile ? 'New thumbnail' : 'Current thumbnail'}
                      </p>
                      <div className="relative">
                        <div className="w-48 h-32 rounded-lg overflow-hidden border border-gray-200">
                          {thumbnailPreview ? (
                            <img
                              src={thumbnailPreview}
                              alt="Thumbnail preview"
                              className="w-full h-full object-cover"
                            />
                          ) : course.thumbnail ? (
                            <img
                              src={`http://localhost:3000${course.thumbnail}`}
                              alt="Current thumbnail"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                              <BookOpen className="h-10 w-10 text-gray-300" />
                            </div>
                          )}
                        </div>
                        {thumbnailFile && (
                          <button
                            type="button"
                            onClick={removeThumbnail}
                            className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600 transition shadow"
                            title="Remove new thumbnail"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Upload */}
                    <div className="flex-1 w-full">
                      <input
                        type="file"
                        id="thumbnail-upload"
                        accept="image/jpeg,image/png,image/jpg,image/webp"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <label
                        htmlFor="thumbnail-upload"
                        className="cursor-pointer flex items-center gap-3 px-6 py-4 border-2 border-dashed border-gray-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition group"
                      >
                        <Upload className="h-5 w-5 text-gray-400 group-hover:text-orange-500" />
                        <div>
                          <p className="text-sm text-gray-700 font-medium group-hover:text-orange-600">
                            {thumbnailFile ? 'Change thumbnail' : 'Upload new thumbnail'}
                          </p>
                          <p className="text-xs text-gray-500">Click to browse your files</p>
                        </div>
                      </label>
                      <p className="text-xs text-gray-500 mt-2">
                        {thumbnailFile ? 'Click save to update' : 'Leave empty to keep current thumbnail'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Form actions (also rendered as sticky footer below) */}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { resetForm(); onClose() }}
                  disabled={isLoading}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition text-sm font-medium disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition text-sm font-medium flex items-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Lessons Tab */}
          {activeTab === 'lessons' && course && (
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <ImprovedLessonManager
                courseId={course._id}
                existingLessons={course.lessons}
                onClose={onClose}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default EditCourseModal
