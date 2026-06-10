'use client'
import React, { useState, useEffect } from 'react'
import { Menu, X, LayoutDashboard } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface UserData {
  id: string
  name: string
  email: string
  role: 'student' | 'instructor' | 'admin'
  profilePicture?: string
}

const Navbar = () => {
  const [isVisible, setIsVisible] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [user, setUser] = useState<UserData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  // Check user authentication on component mount
  useEffect(() => {
    checkAuth()
    window.addEventListener('scroll', handleScroll, { passive: true })
    
    // Listen for storage changes (important for logout from other tabs/windows)
    window.addEventListener('storage', handleStorageChange)
    
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [])

  const handleScroll = () => {
    const currentScrollY = window.scrollY
    
    if (currentScrollY > lastScrollY && currentScrollY > 80) {
      setIsVisible(false)
    } else {
      setIsVisible(true)
    }
    
    setLastScrollY(currentScrollY)
  }

  const handleStorageChange = (e: StorageEvent) => {
    // If any auth-related items are removed, recheck auth
    if (e.key === 'admin_token' || e.key === 'instructor_token' || e.key === 'student_token') {
      checkAuth()
    }
  }

  const checkAuth = () => {
    try {
      // Check for user data in localStorage
      const instructorData = localStorage.getItem('instructor_data')
      const studentData = localStorage.getItem('student_data')
      const adminData = localStorage.getItem('admin_data')
      const generalData = localStorage.getItem('user_data')
      
      const userDataStr = instructorData || studentData || adminData || generalData
      
      if (userDataStr) {
        const userData = JSON.parse(userDataStr)
        setUser(userData)
      } else {
        setUser(null)
      }
    } catch (error) {
      console.error('Error parsing user data:', error)
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    // Clear all auth data
    localStorage.removeItem('instructor_token')
    localStorage.removeItem('instructor_data')
    localStorage.removeItem('student_token')
    localStorage.removeItem('student_data')
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_data')
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user_data')
    
    // Update state immediately
    setUser(null)
    setIsMobileMenuOpen(false)
    
    // Navigate to home without page reload
    router.push('/')
    
    // Optional: Force a small delay to ensure state updates
    setTimeout(() => {
      // Re-check auth to ensure everything is cleared
      checkAuth()
    }, 100)
  }

  const getUserDashboardPath = () => {
    if (!user) return '/login'
    
    if (user.role === 'instructor') {
      return '/instructor/dashboard'
    } else if (user.role === 'admin') {
      return '/admin/dashboard'
    } else {
      return '/user/dashboard'
    }
  }

  const getUserDisplayName = () => {
    if (!user) return ''
    
    // Use first name only if full name is available
    const fullName = user.name || user.email.split('@')[0]
    return fullName.split(' ')[0] // Return only first name
  }

  const getUserAvatar = () => {
    if (!user) return ''
    
    if (user.profilePicture) {
      // Check if it's already a full URL or just filename
      if (user.profilePicture.startsWith('http')) {
        return user.profilePicture
      } else {
        return `http://localhost:3000/storage/profile/${encodeURIComponent(user.profilePicture)}`
      }
    }
    
    // Fallback to initials or default avatar
    return ''
  }

  if (isLoading) {
    return (
      <nav className="h-16 w-full flex items-center justify-between bg-white border px-6 fixed top-0 left-0 z-50">
        <div className="animate-pulse">
          <h1 className="text-black text-xl font-normal">Rabin</h1>
        </div>
      </nav>
    )
  }

  return (
    <>
      <nav className={`h-16 w-full flex items-center justify-between bg-white border px-6 fixed top-0 left-0 z-50 transition-transform duration-300 ${isVisible ? 'translate-y-0' : '-translate-y-full'}`}>
        {/* Logo */}
        <div>
          <img src="./logo.png" alt="" className='h-6 object-cover' />
        </div>

        {/* Nav items - desktop */}
        <div className='hidden md:block'>
          <ul className='flex space-x-8 text-sm text-[#455252]'>
            <Link href='/'><li className='hover:text-black cursor-pointer'>Home</li></Link>
            <Link href="/courses"><li className='hover:text-black cursor-pointer'>Courses</li></Link>
            {!user && (
              <Link href="/teaching"><li className='hover:text-black cursor-pointer'>Teach on Here</li></Link>
            )}
            <Link href="/"><li className='hover:text-black cursor-pointer'>Community</li></Link>
            <Link href="/"><li className='hover:text-black cursor-pointer'>Contact</li></Link>
          </ul>
        </div>

        {/* User Info & Buttons - desktop */}
        <div className='hidden md:flex items-center space-x-4'>
          {user ? (
            <>
              {/* User profile section */}
              <div className="flex items-center space-x-3">
                {/* User Avatar */}
                <div className="relative">
                  {getUserAvatar() ? (
                    <img 
                      src={getUserAvatar()} 
                      alt={user.name}
                      className="w-8 h-8 rounded-full object-cover border-2 border-gray-200"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                        e.currentTarget.nextElementSibling?.classList.remove('hidden')
                      }}
                    />
                  ) : null}
                  <div className={`w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white font-semibold text-sm ${getUserAvatar() ? 'hidden' : ''}`}>
                    {getUserDisplayName().charAt(0).toUpperCase()}
                  </div>
                </div>
                
                {/* User Name */}
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-gray-800">
                    Hi, {getUserDisplayName()}
                  </span>
                  <span className="text-xs text-gray-500 capitalize">
                    {user.role}
                  </span>
                </div>
              </div>

              {/* Dashboard Button */}
              <Link href={getUserDashboardPath()}>
                <button className="flex items-center gap-2 px-4 py-2 bg-[#F15A2D] text-white rounded-md hover:bg-red-600 text-sm transition-colors">
                  <LayoutDashboard size={16} />
                  My Dashboard
                </button>
              </Link>

              {/* Add Logout Button for Desktop */}
              <button 
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 text-sm transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
              </button>
            </>
          ) : (
            <>
              {/* Sign In and Get Started buttons */}
              <Link href="/login/user">
                <button className='text-[#455252] border border-gray-300 px-4 py-2 cursor-pointer rounded-md hover:bg-gray-100 text-sm'>
                  Sign In
                </button>
              </Link>
              <Link href="/register/user">
                <button className='bg-[#F15A2D] text-white px-4 py-2 rounded-md cursor-pointer hover:bg-red-600 text-sm'>
                  Get Started
                </button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button 
          className='md:hidden text-[#455252] p-2'
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile menu */}
      <div className={`md:hidden fixed top-16 left-0 w-full bg-white border-b z-40 transition-all duration-300 overflow-y-auto max-h-[calc(100vh-4rem)] ${isMobileMenuOpen && isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}>
        <ul className='flex flex-col p-6 space-y-4 text-sm text-[#455252]'>
          <li className='hover:text-black cursor-pointer py-2'>
            <Link href="/" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
          </li>
          
          <li className='hover:text-black cursor-pointer py-2'>
            <Link href="/courses" onClick={() => setIsMobileMenuOpen(false)}>Courses</Link>
          </li>
          
          {!user && (
            <li className='hover:text-black cursor-pointer py-2'>
              <Link href="/teaching" onClick={() => setIsMobileMenuOpen(false)}>Teach on Here</Link>
            </li>
          )}
          
          <li className='hover:text-black cursor-pointer py-2'>
            <Link href="/" onClick={() => setIsMobileMenuOpen(false)}>Community</Link>
          </li>
          <li className='hover:text-black cursor-pointer py-2'>
            <Link href="/" onClick={() => setIsMobileMenuOpen(false)}>Contact</Link>
          </li>

          {/* Mobile User Section */}
          <div className='pt-4 border-t'>
            {user ? (
              <div className="space-y-4">
                {/* User Info */}
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    {getUserAvatar() ? (
                      <img 
                        src={getUserAvatar()} 
                        alt={user.name}
                        className="w-10 h-10 rounded-full object-cover border-2 border-gray-200"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                          e.currentTarget.nextElementSibling?.classList.remove('hidden')
                        }}
                      />
                    ) : null}
                    <div className={`w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white font-semibold text-sm ${getUserAvatar() ? 'hidden' : ''}`}>
                      {getUserDisplayName().charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-800">
                      Hi, {getUserDisplayName()}
                    </span>
                    <span className="text-xs text-gray-500 capitalize">
                      {user.role}
                    </span>
                  </div>
                </div>

                {/* Mobile Buttons */}
                <div className="flex flex-col space-y-3">
                  <Link href={getUserDashboardPath()} onClick={() => setIsMobileMenuOpen(false)}>
                    <button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#F15A2D] text-white rounded-md hover:bg-red-600 text-sm">
                      <LayoutDashboard size={16} />
                      My Dashboard
                    </button>
                  </Link>
                  
                  {/* Logout Button for Mobile */}
                  <button 
                    onClick={() => {
                      handleLogout()
                      setIsMobileMenuOpen(false)
                    }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500 text-white rounded-md hover:bg-red-600 text-sm"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <div className='flex flex-col space-y-3'>
                <Link href="/login/user" onClick={() => setIsMobileMenuOpen(false)}>
                  <button className='w-full text-[#455252] border border-gray-300 px-4 py-3 cursor-pointer rounded-md hover:bg-gray-100 text-sm'>
                    Sign In
                  </button>
                </Link>
                <Link href="/register/user" onClick={() => setIsMobileMenuOpen(false)}>
                  <button className='w-full bg-[#F15A2D] text-white px-4 py-3 rounded-md cursor-pointer hover:bg-red-600 text-sm'>
                    Get Started
                  </button>
                </Link>
              </div>
            )}
          </div>
        </ul>
      </div>
    </>
  )
}

export default Navbar