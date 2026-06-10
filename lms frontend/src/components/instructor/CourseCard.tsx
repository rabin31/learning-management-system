"use client"

import { Course } from '../../../src/app/types/course.types'
import { 
  Edit, Trash2, Eye, Video, Clock, DollarSign, 
  BookOpen, Users, Calendar
} from 'lucide-react'

interface CourseCardProps {
  course: Course
  onView: (course: Course) => void
  onEdit: (course: Course) => void
  onDelete: (courseId: string, courseTitle: string) => void
}

const CourseCard = ({ course, onView, onEdit, onDelete }: CourseCardProps) => {
  const formatPrice = (price: number) => {
    return price === 0 ? 'Free' : `Rs.${price.toFixed(2)}`
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const calculateTotalDuration = () => {
    return course.lessons.reduce((total, lesson) => total + (lesson.duration || 0), 0)
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group">
      {/* Course Thumbnail */}
      <div className="h-48 relative overflow-hidden">
        {course.thumbnail ? (
          <img
            src={`http://localhost:3000${course.thumbnail}`}
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center">
            <BookOpen className="h-12 w-12 text-orange-400" />
          </div>
        )}
        
        {/* Price Badge */}
        <div className="absolute top-3 right-3">
          <span className={`px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm ${
            course.price === 0 
              ? 'bg-green-100 text-green-800' 
              : 'bg-blue-100 text-blue-800'
          }`}>
            {formatPrice(course.price)}
          </span>
        </div>
        
        {/* Course Category */}
        <div className="absolute bottom-3 left-3">
          <span className="px-3 py-1.5 bg-black/60 text-white text-xs font-medium rounded-lg backdrop-blur-sm">
            {course.category}
          </span>
        </div>
      </div>

      {/* Course Info */}
      <div className="p-6">
        <div className="mb-4">
          <div className="flex items-start justify-between mb-2">
            <h3 
              className="font-bold text-gray-900 line-clamp-2 text-lg cursor-pointer hover:text-orange-600 transition-colors"
              onClick={() => onView(course)}
              title={course.title}
            >
              {course.title}
            </h3>
          </div>
          
          <p className="text-sm text-gray-600 line-clamp-2 mb-3">
            {course.description}
          </p>
          
          <div className="flex items-center text-xs text-gray-500">
            <Calendar className="h-3 w-3 mr-1" />
            <span>Created: {formatDate(course.createdAt)}</span>
          </div>
        </div>

        {/* Course Stats */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="text-center p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <div className="flex items-center justify-center mb-1">
              <Video className="h-4 w-4 text-gray-500 mr-1" />
              <span className="text-sm font-semibold text-gray-800">
                {course.lessons.length}
              </span>
            </div>
            <span className="text-xs text-gray-600">Lessons</span>
          </div>
          
          <div className="text-center p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <div className="flex items-center justify-center mb-1">
              <Clock className="h-4 w-4 text-gray-500 mr-1" />
              <span className="text-sm font-semibold text-gray-800">
                {calculateTotalDuration()}m
              </span>
            </div>
            <span className="text-xs text-gray-600">Duration</span>
          </div>
          
          <div className="text-center p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <div className="flex items-center justify-center mb-1">
              <Users className="h-4 w-4 text-gray-500 mr-1" />
              <span className="text-sm font-semibold text-gray-800">
                {formatPrice(course.price)}
              </span>
            </div>
            <span className="text-xs text-gray-600">Price</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <button
            onClick={() => onView(course)}
            className="flex-1 px-3 py-2 text-sm bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition flex items-center justify-center font-medium"
            title="View course details"
          >
            <Eye className="h-4 w-4 mr-1.5" />
            View
          </button>
          <button
            onClick={() => onEdit(course)}
            className="flex-1 px-3 py-2 text-sm bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition flex items-center justify-center font-medium"
            title="Edit course"
          >
            <Edit className="h-4 w-4 mr-1.5" />
            Edit
          </button>
          <button
            onClick={() => onDelete(course._id, course.title)}
            className="px-3 py-2 text-sm bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition flex items-center justify-center"
            title="Delete course"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default CourseCard