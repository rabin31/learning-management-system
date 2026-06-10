"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { User, Camera, Save, Loader2, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-react'

export default function StudentSettingsPage() {
  const router = useRouter()
  const [userName, setUserName] = useState("")
  const [userAvatar, setUserAvatar] = useState("")
  const [name, setName] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [profilePicture, setProfilePicture] = useState<File | null>(null)
  const [profilePreview, setProfilePreview] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  // Password visibility states
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // Get user data from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem('student_token')
    const userDataStr = localStorage.getItem('student_data')
    
    if (!token) {
      router.push('/login/student')
      return
    }
    
    if (userDataStr) {
      try {
        const userData = JSON.parse(userDataStr)
        console.log('Student data:', userData)
        
        setUserName(userData.name || "Student")
        setName(userData.name || "")
        
        // Set avatar from localStorage data
        if (userData.profilePicture) {
          const filename = userData.profilePicture;
          console.log('Profile picture filename:', filename);
          
          // URL encode the filename to handle spaces
          const encodedFilename = encodeURIComponent(filename);
          const avatarUrl = `http://localhost:3000/storage/profile/${encodedFilename}`;
          console.log('Avatar URL:', avatarUrl);
          
          setUserAvatar(avatarUrl);
          setProfilePreview(avatarUrl);
        } else {
          // Default avatar if no profile picture
          const defaultAvatar = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop";
          setUserAvatar(defaultAvatar);
        }
      } catch (error) {
        console.error('Error parsing student data:', error);
      }
    }
    
    setIsFetching(false)
  }, [router])

  // Also fetch profile from API to ensure we have latest data
  useEffect(() => {
    fetchProfileFromAPI()
  }, [])

  // Cleanup preview
  useEffect(() => {
    return () => {
      if (profilePreview && !profilePreview.startsWith('http://localhost:3000/storage/profile/')) {
        URL.revokeObjectURL(profilePreview)
      }
    }
  }, [profilePreview])

  const fetchProfileFromAPI = async () => {
    try {
      const token = localStorage.getItem('student_token')
      if (!token) return

      const response = await fetch('http://localhost:3000/api/profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (response.ok && data.user) {
        // Update with latest data from API
        setName(data.user.name || '')
        setUserName(data.user.name || 'Student')
        
        if (data.user.profilePicture) {
          const filename = data.user.profilePicture;
          const encodedFilename = encodeURIComponent(filename);
          const avatarUrl = `http://localhost:3000/storage/profile/${encodedFilename}`;
          setUserAvatar(avatarUrl);
          setProfilePreview(avatarUrl);
          
          // Update localStorage
          const userDataStr = localStorage.getItem('student_data')
          if (userDataStr) {
            const userData = JSON.parse(userDataStr)
            userData.name = data.user.name
            userData.profilePicture = data.user.profilePicture
            localStorage.setItem('student_data', JSON.stringify(userData))
          }
        }
      }
    } catch (err) {
      console.error('Error fetching profile from API:', err)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file')
        return
      }

      if (file.size > 2 * 1024 * 1024) {
        setError('Image size must be less than 2MB')
        return
      }

      setProfilePicture(file)
      
      // Create preview
      if (profilePreview && !profilePreview.startsWith('http://localhost:3000/storage/profile/')) {
        URL.revokeObjectURL(profilePreview)
      }
      const previewUrl = URL.createObjectURL(file)
      setProfilePreview(previewUrl)
      setError('')
    }
  }

  const removeProfilePicture = () => {
    setProfilePicture(null)
    if (profilePreview && !profilePreview.startsWith('http://localhost:3000/storage/profile/')) {
      URL.revokeObjectURL(profilePreview)
    }
    // Reset to current avatar from localStorage
    setProfilePreview(userAvatar)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      const token = localStorage.getItem('student_token')
      if (!token) {
        router.push('/login/student')
        return
      }

      // Basic validation
      if (!name.trim()) {
        throw new Error('Name is required')
      }

      if (newPassword && !currentPassword) {
        throw new Error('Current password is required to change password')
      }

      if (newPassword && newPassword.length < 6) {
        throw new Error('New password must be at least 6 characters')
      }

      if (newPassword !== confirmPassword) {
        throw new Error('New passwords do not match')
      }

      // Prepare form data
      const formData = new FormData()
      formData.append('name', name.trim())
      
      if (currentPassword && newPassword) {
        formData.append('password', currentPassword)
        formData.append('newPassword', newPassword)
      }
      
      if (profilePicture) {
        formData.append('profilePicture', profilePicture)
      }

      // Send update request
      const response = await fetch('http://localhost:3000/api/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update profile')
      }

      // Update success
      setSuccess('Profile updated successfully!')
      
      // Update local state
      setUserName(name.trim())
      
      // Update profile preview if new picture was uploaded
      if (profilePicture && data.user?.profilePicture) {
        const filename = data.user.profilePicture;
        const encodedFilename = encodeURIComponent(filename);
        const avatarUrl = `http://localhost:3000/storage/profile/${encodedFilename}`;
        setUserAvatar(avatarUrl);
        setProfilePreview(avatarUrl);
      }
      
      // Update localStorage
      const userDataStr = localStorage.getItem('student_data')
      if (userDataStr && data.user) {
        const userData = JSON.parse(userDataStr)
        userData.name = data.user.name
        if (data.user.profilePicture) {
          userData.profilePicture = data.user.profilePicture
        }
        localStorage.setItem('student_data', JSON.stringify(userData))
      }
      
      // Clear password fields
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      // Reset password visibility
      setShowCurrentPassword(false)
      setShowNewPassword(false)
      setShowConfirmPassword(false)

      setTimeout(() => setSuccess(''), 3000)

    } catch (err: any) {
      setError(err.message || 'Something went wrong')
    } finally {
      setIsLoading(false)
    }
  }

  // Toggle password visibility
  const togglePasswordVisibility = (field: 'current' | 'new' | 'confirm') => {
    switch (field) {
      case 'current':
        setShowCurrentPassword(!showCurrentPassword)
        break
      case 'new':
        setShowNewPassword(!showNewPassword)
        break
      case 'confirm':
        setShowConfirmPassword(!showConfirmPassword)
        break
    }
  }

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('student_token')
    localStorage.removeItem('student_data')
    router.push('/login/student')
  }

  if (isFetching) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-4" />
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 text-gray-800">
      <div className="max-w-2xl mx-auto">
        {/* Header with current user info */}
        <div className="mb-8 text-center">
          <div className="flex flex-col items-center mb-4">
            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-lg mb-4">
              {profilePreview ? (
                <img
                  src={profilePreview}
                  alt="Profile"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // If image fails to load, show default student avatar
                    e.currentTarget.src = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop"
                  }}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                  <User className="h-10 w-10 text-blue-400" />
                </div>
              )}
            </div>
            <h1 className="text-2xl font-bold text-gray-900">{userName}</h1>
            <p className="text-gray-600">Student</p>
          </div>
          
          <h2 className="text-xl font-semibold text-gray-800">Profile Settings</h2>
          <p className="text-gray-600 mt-2">Update your personal information</p>
        </div>

        {/* Messages */}
        {success && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center">
              <CheckCircle className="h-5 w-5 text-green-400 mr-3" />
              <p className="text-sm font-medium text-green-800">{success}</p>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-400 mr-3" />
              <div>
                <p className="text-sm font-medium text-red-800">Error</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <form onSubmit={handleSubmit}>
            {/* Profile Picture */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-4">
                <div className="flex items-center">
                  <Camera className="h-4 w-4 mr-2 text-blue-500" />
                  Profile Picture
                </div>
              </label>
              
              <div className="flex items-center space-x-6">
                {/* Current Picture Display */}
                <div className="relative">
                  <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-gray-200">
                    {profilePreview ? (
                      <img
                        src={profilePreview}
                        alt="Current Profile"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop"
                        }}
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                        <User className="h-8 w-8 text-blue-400" />
                      </div>
                    )}
                  </div>
                  {profilePicture && (
                    <button
                      type="button"
                      onClick={removeProfilePicture}
                      className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition shadow-lg"
                      aria-label="Remove new photo"
                    >
                      <span className="text-xs">✕</span>
                    </button>
                  )}
                </div>
                
                {/* Upload Button */}
                <div className="flex-1">
                  <input
                    type="file"
                    id="profile-picture"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="flex flex-col space-y-2">
                    <label
                      htmlFor="profile-picture"
                      className="cursor-pointer px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition flex items-center justify-center"
                    >
                      <Camera className="h-4 w-4 mr-2" />
                      {profilePicture ? 'Change Selected Photo' : 'Upload New Photo'}
                    </label>
                    <p className="text-xs text-gray-500 text-center">
                      JPG, PNG up to 2MB
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Name */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center">
                  <User className="h-4 w-4 mr-2 text-blue-500" />
                  Full Name
                </div>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="Enter your full name"
                required
              />
            </div>

            {/* Password Change Section */}
            <div className="mb-6">
              <div className="flex items-center mb-4">
                <div className="h-0.5 flex-1 bg-gray-200"></div>
                <span className="px-3 text-sm text-gray-500 font-medium">Change Password</span>
                <div className="h-0.5 flex-1 bg-gray-200"></div>
              </div>
              
              <div className="space-y-4">
                {/* Current Password */}
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Current Password</label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none pr-12"
                      placeholder="Enter current password"
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('current')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      aria-label={showCurrentPassword ? "Hide password" : "Show password"}
                    >
                      {showCurrentPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-sm text-gray-700 mb-1">New Password</label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none pr-12"
                      placeholder="Min. 6 characters"
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('new')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      aria-label={showNewPassword ? "Hide password" : "Show password"}
                    >
                      {showNewPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Password must be at least 6 characters long
                  </p>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Confirm New Password</label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none pr-12"
                      placeholder="Confirm new password"
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('confirm')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>
                
                {/* Password Requirements */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Password Requirements:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li className="flex items-center">
                      <div className={`h-2 w-2 rounded-full mr-2 ${newPassword.length >= 6 ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                      At least 6 characters long
                    </li>
                    <li className="flex items-center">
                      <div className={`h-2 w-2 rounded-full mr-2 ${newPassword === confirmPassword && newPassword.length > 0 ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                      New passwords must match
                    </li>
                    <li className="flex items-center">
                      <div className={`h-2 w-2 rounded-full mr-2 ${currentPassword.length > 0 ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                      Current password required for change
                    </li>
                  </ul>
                </div>
                
                <div className="text-sm text-gray-500">
                  <p>Leave password fields empty if you don't want to change your password.</p>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <button
                type="button"
                onClick={() => router.push('/student/dashboard')}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 bg-[#FD7623] text-white rounded-lg hover:bg-[#FD7623]/90 transition flex items-center disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Current Info Box */}
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center mb-2">
            <User className="h-4 w-4 text-blue-500 mr-2" />
            <h4 className="font-medium text-blue-800">Current Profile Information</h4>
          </div>
          <div className="space-y-1 text-sm text-blue-700">
            <p>Name: {userName}</p>
            <p>Email: {(() => {
              const userDataStr = localStorage.getItem('student_data')
              if (userDataStr) {
                try {
                  const userData = JSON.parse(userDataStr)
                  return userData.email || 'Not available'
                } catch {
                  return 'Not available'
                }
              }
              return 'Not available'
            })()}</p>
            <p>Role: Student</p>
          </div>
        </div>

        {/* Logout Button */}
        <div className="mt-6 text-center">
          <button
            onClick={handleLogout}
            className="px-6 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  )
}