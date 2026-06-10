"use client"

import { Course } from '../../app/types/course.types'
import { BookOpen, Video, Clock, DollarSign, Users } from 'lucide-react'

interface CourseStatsProps {
  courses: Course[]
}

const CourseStats = ({ courses }: CourseStatsProps) => {
  const totalCourses = courses.length
  const totalLessons = courses.reduce((sum, course) => sum + course.lessons.length, 0)
  const totalDuration = courses.reduce((sum, course) => 
    sum + course.lessons.reduce((lessonSum, lesson) => lessonSum + (lesson.duration || 0), 0), 0)
  const totalValue = courses.reduce((sum, course) => sum + course.price, 0)

  const stats = [
    {
      icon: BookOpen,
      label: 'Total Courses',
      value: totalCourses,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      icon: Video,
      label: 'Total Lessons',
      value: totalLessons,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      icon: Clock,
      label: 'Total Duration',
      value: `${totalDuration} min`,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      icon: DollarSign,
      label: 'Total Value',
      value: `Rs.${totalValue.toFixed(2)}`,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className={`p-3 ${stat.bgColor} rounded-lg`}>
              <stat.icon className={`h-6 w-6 ${stat.color}`} />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default CourseStats