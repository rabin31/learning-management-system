export interface Lesson {
  _id: string
  title: string
  duration: number
  content?: string
  videoUrl?: string
  order?: number
}

export interface Instructor {
  _id: string
  name: string
  email: string
}

export interface Course {
  _id: string
  title: string
  description: string
  price: number
  category: string
  thumbnail: string
  instructor: Instructor
  lessons: Lesson[]
  createdAt: string
  updatedAt: string
}

export interface CourseFormData {
  title: string
  description: string
  price: number
  category: string
  thumbnail: string | File
}

export interface LessonFormData {
  title: string
  content: string
  videoUrl: string
  duration: number
  order: number
}

export interface Enrollment {
  _id: string
  course: Course
  progress: number
  completed: boolean
  completedAt: string | null
  enrolledAt: string
  lastAccessed: string
  lessonsCompleted: Array<{
    lesson: Lesson
    completedAt: string
    watchedDuration: number
  }>
  totalWatchTime: number
}