"use client"

import { useState } from 'react'
import Link from 'next/link'
import { Course, Lesson } from '../../app/types/course.types'
import {
  X, BookOpen, DollarSign, Video, Clock,
  User, Tag, Calendar, PlayCircle, FileText,
  CheckCircle, ExternalLink, Youtube
} from 'lucide-react'

interface ViewCourseModalProps {
  isOpen: boolean
  onClose: () => void
  course: Course | null
}

const getYouTubeEmbedUrl = (url: string): string | null => {
  if (!url) return null
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s]+)/,
    /youtube\.com\/watch\?.*v=([^&\s]+)/
  ]
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match && match[1]) return `https://www.youtube.com/embed/${match[1]}`
  }
  return null
}

const VideoPreview = ({ videoUrl }: { videoUrl: string }) => {
  const embedUrl = getYouTubeEmbedUrl(videoUrl)
  if (embedUrl) {
    return (
      <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
        <iframe
          className="absolute top-0 left-0 w-full h-full rounded-lg"
          src={embedUrl}
          title="Video preview"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    )
  }
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
      <Youtube className="h-12 w-12 text-gray-300 mx-auto mb-3" />
      <p className="text-sm text-gray-600 mb-2">Video preview not available</p>
      {videoUrl && (
        <Link
          href={videoUrl || '#'}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => { if (!videoUrl) e.preventDefault() }}
          className="inline-flex items-center text-orange-500 hover:text-orange-600 text-sm font-medium"
        >
          <ExternalLink className="h-4 w-4 mr-1" />
          Open video in new tab
        </Link>
      )}
    </div>
  )
}

const LessonCard = ({
  lesson, index, isSelected, onClick
}: {
  lesson: Lesson; index: number; isSelected: boolean; onClick: () => void
}) => {
  return (
    <div
      onClick={onClick}
      className={`border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md ${
        isSelected ? 'border-orange-500 bg-orange-50' : 'border-gray-200 bg-white hover:border-orange-300'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="flex items-center justify-center w-8 h-8 bg-[#FD7623] text-white rounded-md text-sm font-semibold flex-shrink-0">
            {index + 1}
          </div>
          <div className="flex-1 min-w-0">
            <h5 className="font-medium text-gray-900 mb-1 truncate">{lesson.title}</h5>
            <div className="flex items-center gap-3 text-sm text-gray-500 flex-wrap">
              {lesson.duration > 0 && (
                <span className="flex items-center">
                  <Clock className="h-3 w-3 mr-1" />
                  {lesson.duration} min
                </span>
              )}
              {lesson.videoUrl && lesson.videoUrl.trim() !== '' && (
                <Link
                  href={lesson.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.stopPropagation()
                    if (!lesson.videoUrl || lesson.videoUrl.trim() === '') e.preventDefault()
                  }}
                  className="flex items-center text-orange-500 hover:text-orange-600"
                >
                  <Youtube className="h-3 w-3 mr-1" />
                  Video Link
                </Link>
              )}
            </div>
            {lesson.content && (
              <p className="text-sm text-gray-600 mt-2 line-clamp-2">{lesson.content}</p>
            )}
          </div>
        </div>
        <PlayCircle className={`h-5 w-5 flex-shrink-0 ml-2 ${isSelected ? 'text-orange-500' : 'text-gray-300'}`} />
      </div>
    </div>
  )
}

const ViewCourseModal = ({ isOpen, onClose, course }: ViewCourseModalProps) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'lessons'>('overview')
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null)

  if (!isOpen || !course) return null

  const handleTabChange = (tab: 'overview' | 'lessons') => {
    setActiveTab(tab)
    if (tab === 'lessons' && course.lessons.length > 0 && !selectedLesson) {
      const sortedLessons = [...course.lessons].sort((a, b) => (a.order || 0) - (b.order || 0))
      setSelectedLesson(sortedLessons[0])
    }
  }

  const formatPrice = (price: number) => price === 0 ? 'Free' : `Rs.${price.toFixed(2)}`

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    })
  }

  const calculateTotalDuration = () =>
    course.lessons.reduce((total, lesson) => total + (lesson.duration || 0), 0)

  const sortedLessons = [...course.lessons].sort((a, b) => (a.order || 0) - (b.order || 0))

  return (
    // ── FULL SCREEN: fills viewport, no padding, no max-width, no rounded corners ──
    <div className="fixed inset-0 z-50 bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-start px-6 py-4 bg-white border-b border-gray-200 flex-shrink-0">
        <div className="flex-1 pr-4 min-w-0 max-w-7xl mx-auto w-full">
          <div className="flex justify-between items-start">
            <div className="min-w-0 pr-4">
              <h3 className="text-2xl font-bold text-gray-800 mb-1 truncate">{course.title}</h3>
              <p className="text-gray-600 text-sm">Course details & content</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
              aria-label="Close"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 flex-shrink-0">
        <div className="max-w-7xl mx-auto px-6 py-3 flex gap-2">
          <button
            onClick={() => handleTabChange('overview')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition flex items-center gap-2 ${
              activeTab === 'overview' ? 'bg-orange-500 text-white' : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Overview
          </button>
          <button
            onClick={() => handleTabChange('lessons')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition flex items-center gap-2 ${
              activeTab === 'lessons' ? 'bg-orange-500 text-white' : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Video className="h-4 w-4" />
            Lessons ({course.lessons.length})
          </button>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-6 py-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <div className="h-72 md:h-96 w-full">
                  {course.thumbnail ? (
                    <img
                      src={`http://localhost:3000${course.thumbnail}`}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                      <BookOpen className="h-20 w-20 text-gray-300" />
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-md p-4 shadow-sm border border-gray-200">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-[#FD7623] rounded-md">
                      <Tag className="h-5 w-5 text-white" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-gray-600">Category</p>
                      <p className="font-semibold text-gray-800 truncate">{course.category}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-md p-4 shadow-sm border border-gray-200">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-[#FD7623] rounded-md">
                      <DollarSign className="h-5 w-5 text-white" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-gray-600">Price</p>
                      <p className="font-semibold text-gray-800 truncate">{formatPrice(course.price)}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-md p-4 shadow-sm border border-gray-200">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-[#FD7623] rounded-md">
                      <Video className="h-5 w-5 text-white" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-gray-600">Lessons</p>
                      <p className="font-semibold text-gray-800">{course.lessons.length}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-[#FD7623] rounded-xl p-4 shadow-sm border border-orange-300">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white rounded-lg">
                      <Clock className="h-5 w-5 text-[#FD7623]" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-100">Duration</p>
                      <p className="font-semibold text-white">{calculateTotalDuration()} min</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg border border-gray-200">
                <h4 className="text-base font-semibold text-gray-800 mb-4 flex items-center">
                  <User className="h-4 w-4 mr-2 text-gray-500" />
                  Instructor Information
                </h4>
                <div className="space-y-1.5">
                  <p className="text-gray-900 font-medium">{course.instructor.name}</p>
                  <p className="text-gray-600 text-sm">{course.instructor.email}</p>
                  <div className="flex items-center text-sm text-gray-500 mt-3">
                    <Calendar className="h-4 w-4 mr-2" />
                    Created {formatDate(course.createdAt)}
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-200 p-6 rounded-lg">
                <h4 className="text-base font-semibold text-gray-800 mb-4 flex items-center">
                  <FileText className="h-4 w-4 mr-2 text-gray-500" />
                  Course Description
                </h4>
                <p className="text-gray-700 whitespace-pre-line leading-relaxed text-sm">
                  {course.description}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'lessons' && (
            <div className="space-y-6">
              {course.lessons.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
                  <Video className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-gray-800 mb-2">No Lessons Yet</h4>
                  <p className="text-gray-600 text-sm">This course doesn't have any lessons added yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Lessons sidebar */}
                  <div className="lg:col-span-1 space-y-3">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-base font-semibold text-gray-800">Course Content</h4>
                      <p className="text-sm text-gray-600">
                        {sortedLessons.length} lesson{sortedLessons.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                    {!selectedLesson && (
                      <p className="text-sm text-orange-500 font-medium">Click a lesson to watch</p>
                    )}
                    <div className="space-y-3">
                      {sortedLessons.map((lesson, index) => (
                        <LessonCard
                          key={lesson._id}
                          lesson={lesson}
                          index={index}
                          isSelected={selectedLesson?._id === lesson._id}
                          onClick={() => setSelectedLesson(lesson)}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Selected lesson detail */}
                  <div className="lg:col-span-2">
                    {selectedLesson ? (
                      <div className="bg-white border border-gray-200 rounded-lg p-6 lg:sticky lg:top-6">
                        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                          <h4 className="text-lg font-bold text-gray-800">{selectedLesson.title}</h4>
                          <span className="px-3 py-1 bg-orange-500 text-white text-xs font-semibold rounded">
                            Lesson {selectedLesson.order || 1}
                          </span>
                        </div>

                        {selectedLesson.videoUrl && selectedLesson.videoUrl.trim() !== '' && (
                          <div className="mb-6">
                            <h5 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                              <Youtube className="h-4 w-4 mr-2 text-orange-500" />
                              Watch Lesson Video
                            </h5>
                            <div className="rounded-lg overflow-hidden border border-gray-200">
                              <VideoPreview videoUrl={selectedLesson.videoUrl} />
                            </div>
                            <p className="text-xs text-gray-500 mt-2 flex items-center justify-center">
                              <ExternalLink className="h-3 w-3 mr-1" />
                              <Link
                                href={selectedLesson.videoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-orange-500 hover:text-orange-600 hover:underline"
                              >
                                Open video in new tab for full screen
                              </Link>
                            </p>
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <p className="text-xs text-gray-600 mb-2 flex items-center">
                              <Clock className="h-3 w-3 mr-2" />
                              Duration
                            </p>
                            <p className="font-semibold text-gray-800">
                              {selectedLesson.duration || 0} minutes
                            </p>
                          </div>

                          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <p className="text-xs text-gray-600 mb-2 flex items-center">
                              <ExternalLink className="h-3 w-3 mr-2" />
                              Video Link
                            </p>
                            {selectedLesson.videoUrl && selectedLesson.videoUrl.trim() !== '' ? (
                              <Link
                                href={selectedLesson.videoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-orange-500 hover:text-orange-600 font-medium text-sm truncate block"
                              >
                                Open in new tab
                              </Link>
                            ) : (
                              <p className="text-gray-500 text-sm">No video URL</p>
                            )}
                          </div>
                        </div>

                        {selectedLesson.content && (
                          <div>
                            <h5 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                              <FileText className="h-4 w-4 mr-2" />
                              Lesson Description
                            </h5>
                            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                              <p className="text-gray-700 whitespace-pre-line leading-relaxed text-sm">
                                {selectedLesson.content}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
                        <PlayCircle className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600 text-sm">Select a lesson to view details</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="bg-white border-t border-gray-200 flex-shrink-0">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center flex-wrap gap-3">
          <div className="text-sm text-gray-600">
            {course.lessons.length > 0 && (
              <span className="flex items-center">
                <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                {course.lessons.length} lesson{course.lessons.length !== 1 ? 's' : ''} • {calculateTotalDuration()} min total
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition text-sm font-medium"
            >
              Close
            </button>
            {activeTab === 'overview' && course.lessons.length > 0 && (
              <button
                onClick={() => handleTabChange('lessons')}
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition text-sm font-medium flex items-center gap-2"
              >
                <Video className="h-4 w-4" />
                View Lessons
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ViewCourseModal
