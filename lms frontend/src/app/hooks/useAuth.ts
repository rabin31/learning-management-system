// /app/hooks/useAuth.ts
'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface User {
  id: string
  name: string
  email: string
  role: 'student' | 'instructor' | 'admin'
  profilePicture?: string
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      // FIRST: Check if user data is already stored in localStorage
      const storedStudentData = localStorage.getItem('student_data')
      const storedInstructorData = localStorage.getItem('instructor_data')
      const storedAdminData = localStorage.getItem('admin_data')
      const storedUserData = localStorage.getItem('user_data')
      
      // If we have stored data, use it immediately (no API call needed)
      if (storedStudentData) {
        const userData = JSON.parse(storedStudentData)
        setUser(userData)
        setIsLoading(false)
        return
      }
      
      if (storedInstructorData) {
        const userData = JSON.parse(storedInstructorData)
        setUser(userData)
        setIsLoading(false)
        return
      }
      
      if (storedAdminData) {
        const userData = JSON.parse(storedAdminData)
        setUser(userData)
        setIsLoading(false)
        return
      }
      
      if (storedUserData) {
        const userData = JSON.parse(storedUserData)
        setUser(userData)
        setIsLoading(false)
        return
      }

      // SECOND: If no stored data, check for tokens and verify with API
      const instructorToken = localStorage.getItem('instructor_token')
      const studentToken = localStorage.getItem('student_token')
      const adminToken = localStorage.getItem('admin_token')
      const generalToken = localStorage.getItem('auth_token')
      
      const token = instructorToken || studentToken || adminToken || generalToken
      
      if (!token) {
        setUser(null)
        setIsLoading(false)
        return
      }

      // Verify token with backend
      const response = await fetch('http://localhost:3000/api/verify', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setUser(data.user)
        // Also store the user data for next time
        localStorage.setItem('user_data', JSON.stringify(data.user))
        // Store role-specific data
        if (data.user.role === 'admin') {
          localStorage.setItem('admin_data', JSON.stringify(data.user))
        }
      } else {
        // Clear invalid tokens
        localStorage.removeItem('instructor_token')
        localStorage.removeItem('student_token')
        localStorage.removeItem('admin_token')
        localStorage.removeItem('auth_token')
        setUser(null)
      }
    } catch (error) {
      console.error('Auth check error:', error)
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }

  const login = async (email: string, password: string, role?: string) => {
    try {
      const response = await fetch('http://localhost:3000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role })
      })

      const data = await response.json()
      
      if (response.ok) {
        // Store token AND user data based on role
        if (data.user.role === 'instructor') {
          localStorage.setItem('instructor_token', data.token)
          localStorage.setItem('instructor_data', JSON.stringify(data.user))
        } else if (data.user.role === 'admin') {
          localStorage.setItem('admin_token', data.token)
          localStorage.setItem('admin_data', JSON.stringify(data.user))
        } else {
          localStorage.setItem('student_token', data.token)
          localStorage.setItem('student_data', JSON.stringify(data.user))
        }
        
        // Also store for backward compatibility
        localStorage.setItem('auth_token', data.token)
        localStorage.setItem('user_data', JSON.stringify(data.user))
        
        setUser(data.user)
        return { success: true, user: data.user }
      } else {
        return { success: false, message: data.message }
      }
    } catch (error) {
      return { success: false, message: 'Network error' }
    }
  }

  const logout = () => {
    // Clear all tokens and data
    localStorage.removeItem('instructor_token')
    localStorage.removeItem('student_token')
    localStorage.removeItem('admin_token')
    localStorage.removeItem('auth_token')
    localStorage.removeItem('instructor_data')
    localStorage.removeItem('student_data')
    localStorage.removeItem('admin_data')
    localStorage.removeItem('user_data')
    
    setUser(null)
    
    // Redirect based on current page or user role
    const pathname = window.location.pathname
    if (pathname.includes('/instructor')) {
      router.push('/login/instructor')
    } else if (pathname.includes('/admin')) {
      router.push('/login/admin')
    } else {
      router.push('/login/user')
    }
  }

  const requireAuth = (requiredRole?: 'student' | 'instructor' | 'admin') => {
    if (isLoading) return true // Still checking
    
    if (!user) {
      // Redirect to appropriate login
      if (requiredRole === 'instructor') {
        router.push('/login/instructor')
      } else if (requiredRole === 'admin') {
        router.push('/login/admin')
      } else {
        router.push('/login/user')
      }
      return false
    }
    
    if (requiredRole && user.role !== requiredRole) {
      // Redirect to appropriate dashboard
      if (user.role === 'instructor') {
        router.push('/instructor/dashboard')
      } else if (user.role === 'admin') {
        router.push('/admin/dashboard')
      } else {
        router.push('/user/dashboard')
      }
      return false
    }
    
    return true
  }

  // Helper function to check if user is authenticated
  const isAuthenticated = () => {
    return !!user
  }

  // Helper function to check user role
  const hasRole = (role: 'student' | 'instructor' | 'admin') => {
    return user?.role === role
  }

  return { 
    user, 
    isLoading, 
    login, 
    logout, 
    checkAuth,
    requireAuth,
    isAuthenticated,
    hasRole
  }
}