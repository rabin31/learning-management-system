"use client"

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Award, Download, Loader2, BookOpen, CheckCircle, Star } from 'lucide-react'

interface Course {
  _id: string
  title: string
  description: string
  category: string
  thumbnail: string
  instructor: {
    name: string
    email: string
  }
  lessons: Array<{ _id: string; title: string; duration: number }>
}

interface Enrollment {
  _id: string
  course: Course
  progress: number
  completed: boolean
  completedAt: string | null
  enrolledAt: string
}

interface UserInfo {
  name: string
  email: string
}

// ── SVG Certificate Component ────────────────────────────────────────────────
function Certificate({
  userName,
  courseTitle,
  instructorName,
  completedAt,
  category,
  certId,
}: {
  userName: string
  courseTitle: string
  instructorName: string
  completedAt: string
  category: string
  certId: string
}) {
  const date = completedAt
    ? new Date(completedAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 900 580"
      style={{ width: '100%', height: 'auto', display: 'block' }}
    >
      <defs>
        {/* Paper background gradient */}
        <linearGradient id={`bg-${certId}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fefdf8" />
          <stop offset="50%" stopColor="#fffef5" />
          <stop offset="100%" stopColor="#faf8ee" />
        </linearGradient>

        {/* Gold gradient for border */}
        <linearGradient id={`gold-${certId}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#c9a84c" />
          <stop offset="30%" stopColor="#e8c96a" />
          <stop offset="50%" stopColor="#f5d97a" />
          <stop offset="70%" stopColor="#e2bc5a" />
          <stop offset="100%" stopColor="#b8962e" />
        </linearGradient>

        {/* Accent gradient - orange matching LMS brand */}
        <linearGradient id={`accent-${certId}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FD7623" />
          <stop offset="100%" stopColor="#f59332" />
        </linearGradient>
      </defs>

      {/* ── Background ── */}
      <rect width="900" height="580" fill={`url(#bg-${certId})`} />

      {/* ── Subtle texture dots ── */}
      {Array.from({ length: 19 }).map((_, i) =>
        Array.from({ length: 12 }).map((_, j) => (
          <circle
            key={`dot-${i}-${j}`}
            cx={25 + i * 46}
            cy={25 + j * 48}
            r="1"
            fill="#c9a84c"
            opacity="0.10"
          />
        ))
      )}

      {/* ── Outer decorative border ── */}
      <rect
        x="12" y="12" width="876" height="556" rx="4"
        fill="none" stroke={`url(#gold-${certId})`} strokeWidth="2.5"
      />
      {/* Inner border */}
      <rect
        x="20" y="20" width="860" height="540" rx="2"
        fill="none" stroke={`url(#gold-${certId})`} strokeWidth="1"
        opacity="0.5"
      />

      {/* ── Corner ornaments ── */}
      {/* Top-left */}
      <rect x="12" y="12" width="22" height="22" fill="none" stroke={`url(#gold-${certId})`} strokeWidth="1.5" />
      <rect x="16" y="16" width="14" height="14" fill={`url(#gold-${certId})`} opacity="0.25" />
      {/* Top-right */}
      <rect x="866" y="12" width="22" height="22" fill="none" stroke={`url(#gold-${certId})`} strokeWidth="1.5" />
      <rect x="870" y="16" width="14" height="14" fill={`url(#gold-${certId})`} opacity="0.25" />
      {/* Bottom-left */}
      <rect x="12" y="546" width="22" height="22" fill="none" stroke={`url(#gold-${certId})`} strokeWidth="1.5" />
      <rect x="16" y="550" width="14" height="14" fill={`url(#gold-${certId})`} opacity="0.25" />
      {/* Bottom-right */}
      <rect x="866" y="546" width="22" height="22" fill="none" stroke={`url(#gold-${certId})`} strokeWidth="1.5" />
      <rect x="870" y="550" width="14" height="14" fill={`url(#gold-${certId})`} opacity="0.25" />

      {/* ── Logo at top center ── */}
      <image 
        href="/logo.png" 
        x="390" 
        y="60" 
        width="120" 
        height="40" 
        preserveAspectRatio="xMidYMid meet"
      />
      {/* Top divider */}
      <line x1="50" y1="118" x2="850" y2="118" stroke={`url(#gold-${certId})`} strokeWidth="0.8" opacity="0.4" />

      {/* ── CERTIFICATE OF COMPLETION ── */}
      <text
        x="450" y="152"
        textAnchor="middle"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="11"
        fontWeight="bold"
        fill="#c9a84c"
        letterSpacing="5"
      >
        CERTIFICATE OF COMPLETION
      </text>

      {/* ── "This certifies that" ── */}
      <text
        x="450" y="200"
        textAnchor="middle"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="13"
        fill="#777"
        fontStyle="italic"
      >
        This certifies that
      </text>

      {/* ── Recipient Name ── */}
      <text
        x="450" y="256"
        textAnchor="middle"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize={userName.length > 22 ? '34' : '44'}
        fill="#1a1a2e"
        fontWeight="bold"
        letterSpacing="-0.5"
      >
        {userName}
      </text>

      {/* Gold underline beneath name */}
      <rect
        x={450 - Math.min(userName.length * 13, 350)}
        y="268"
        width={Math.min(userName.length * 26, 700)}
        height="2.5"
        rx="1.5"
        fill={`url(#gold-${certId})`}
      />

      {/* ── "has successfully completed" ── */}
      <text
        x="450" y="300"
        textAnchor="middle"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="13"
        fill="#777"
        fontStyle="italic"
      >
        has successfully completed
      </text>

      {/* ── Course Title ── */}
      <text
        x="450" y="340"
        textAnchor="middle"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize={courseTitle.length > 45 ? '18' : '22'}
        fill="#1a1a2e"
        fontWeight="bold"
        letterSpacing="0.2"
      >
        {courseTitle.length > 60 ? courseTitle.slice(0, 60) + '…' : courseTitle}
      </text>

      {/* ── Category badge ── */}
      <rect x="368" y="364" width="164" height="24" rx="12" fill="#FD7623" opacity="0.85" />
      <text
        x="450" y="381"
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontSize="9"
        fill="white"
        fontWeight="bold"
        letterSpacing="1.5"
      >
        {category.toUpperCase().slice(0, 22)}
      </text>


      {/* ── Signatures ── */}
      {/* Instructor signature (left) */}
      <g>
         <image 
        href="/sig1.png" 
        x="250" 
        y="430" 
        width="120" 
        height="40" 
        preserveAspectRatio="xMidYMid meet"
      />
        <line x1="245" y1="472" x2="365" y2="472" stroke="#bbb" strokeWidth="0.8" />
        <text x="305" y="485" textAnchor="middle" fontFamily="Georgia, serif" fontSize="9.5" fill="#444" fontWeight="bold">
          {instructorName.slice(0, 28)}
        </text>
        <text x="305" y="499" textAnchor="middle" fontFamily="Georgia, serif" fontSize="8.5" fill="#999">
          Course Instructor
        </text>
      </g>

      {/* Platform Director signature (right) */}
      <g>
        <image 
        href="/sig2.png" 
        x="520" 
        y="430" 
        width="120" 
        height="40" 
        preserveAspectRatio="xMidYMid meet"
      />
        <line x1="520" y1="472" x2="640" y2="472" stroke="#bbb" strokeWidth="0.8" />
        <text x="580" y="485" textAnchor="middle" fontFamily="Georgia, serif" fontSize="9.5" fill="#444" fontWeight="bold">
          Rabin Thapa
        </text>
        <text x="580" y="499" textAnchor="middle" fontFamily="Georgia, serif" fontSize="8.5" fill="#999">
          LernDev Platform
        </text>
      </g>

      {/* ── Bottom gold rule ── */}
      <line x1="80" y1="520" x2="820" y2="520" stroke={`url(#gold-${certId})`} strokeWidth="0.7" opacity="0.35" />

      {/* Date */}
      <text x="450" y="537" textAnchor="middle" fontFamily="Georgia, serif" fontSize="9" fill="#aaa" letterSpacing="0.5">
        Issued on {date} · Certificate ID: {certId.toUpperCase()}
      </text>

      {/* Verify URL */}
      <text x="450" y="552" textAnchor="middle" fontFamily="Georgia, serif" fontSize="8" fill="#bbb" letterSpacing="0.5">
        Verify at lms.platform.com/verify
      </text>
    </svg>
  )
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function CertificationPage() {
  const router = useRouter()
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [userInfo, setUserInfo] = useState<UserInfo>({ name: 'Student', email: '' })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)
  const certRefs = useRef<Record<string, HTMLDivElement | null>>({})

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setIsLoading(true)
      const token =
        localStorage.getItem('student_token') || localStorage.getItem('auth_token')

      if (!token) {
        router.push('/login/user')
        return
      }

      // Fetch enrollments
      const res = await fetch('http://localhost:3000/api/my-courses', {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to fetch courses')

      const allEnrollments: Enrollment[] = Array.isArray(data.enrollments)
        ? data.enrollments
        : Array.isArray(data.courses)
        ? data.courses
        : []

      // Only keep completed ones
      setEnrollments(allEnrollments.filter((e) => e.completed))

      // Try to get user info
      try {
        const profileRes = await fetch('http://localhost:3000/api/profile', {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (profileRes.ok) {
          const profileData = await profileRes.json()
          setUserInfo({
            name: profileData.name || profileData.user?.name || 'Student',
            email: profileData.email || profileData.user?.email || '',
          })
        }
      } catch {
        // Decode name from JWT token as fallback
        try {
          const payload = JSON.parse(atob(token.split('.')[1]))
          setUserInfo({ name: payload.name || 'Student', email: payload.email || '' })
        } catch {
          /* ignore */
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load certifications')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownload = async (enrollment: Enrollment) => {
    setDownloadingId(enrollment._id)
    try {
      const el = certRefs.current[enrollment._id]
      if (!el) return

      const svgEl = el.querySelector('svg')
      if (!svgEl) return

      // Serialize the SVG
      const serializer = new XMLSerializer()
      let svgStr = serializer.serializeToString(svgEl)
      
      // Add XML declaration and proper namespace
      svgStr = '<?xml version="1.0" encoding="UTF-8"?>\n' + svgStr
      
      // Create a canvas to convert SVG to PNG
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      
      // Set canvas dimensions (2x for better quality)
      canvas.width = 1800
      canvas.height = 1160
      
      // Create an image from SVG
      const img = new Image()
      const blob = new Blob([svgStr], { type: 'image/svg+xml' })
      const url = URL.createObjectURL(blob)
      
      await new Promise((resolve, reject) => {
        img.onload = resolve
        img.onerror = reject
        img.src = url
      })
      
      // Draw white background first
      if (ctx) {
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        
        // Draw the image
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        
        // Convert to PNG and download
        canvas.toBlob((pngBlob) => {
          if (pngBlob) {
            const pngUrl = URL.createObjectURL(pngBlob)
            const a = document.createElement('a')
            a.href = pngUrl
            a.download = `certificate-${enrollment.course.title.replace(/\s+/g, '-').toLowerCase()}.png`
            a.click()
            URL.revokeObjectURL(pngUrl)
          }
        }, 'image/png')
      }
      
      URL.revokeObjectURL(url)
    } catch (e) {
      console.error('Download failed:', e)
    } finally {
      setTimeout(() => setDownloadingId(null), 800)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-orange-500 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading your certificates…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Header ── */}
      <div className="bg-white border-b px-6 py-6 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-500 rounded-xl">
              <Award className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">My Certificates</h1>
              <p className="text-gray-500 text-sm mt-0.5">
                Your achievements &amp; completed courses
              </p>
            </div>
          </div>

          {/* Stats pills */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-full px-4 py-1.5">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-sm font-semibold text-green-700">
                {enrollments.length} Completed
              </span>
            </div>
            <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-full px-4 py-1.5">
              <Star className="h-4 w-4 text-orange-500" />
              <span className="text-sm font-semibold text-orange-700">
                {enrollments.length} Certificate{enrollments.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="max-w-6xl mx-auto px-6 py-10">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
            {error}
          </div>
        )}

        {enrollments.length === 0 ? (
          /* ── Empty state ── */
          <div className="bg-white border border-gray-200 rounded-2xl p-16 text-center shadow-sm">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-5">
              <BookOpen className="h-10 w-10 text-gray-300" />
            </div>
            <h2 className="text-xl font-bold text-gray-700 mb-2">No Certificates Yet</h2>
            <p className="text-gray-500 text-sm mb-7 max-w-sm mx-auto">
              Complete a course to earn your first certificate. Your achievements will appear here.
            </p>
            <button
              onClick={() => router.push('/user/my-courses')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-semibold transition-colors text-sm"
            >
              <BookOpen className="h-4 w-4" />
              Go to My Courses
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {enrollments.map((enrollment) => {
              const course = enrollment.course
              const certId = enrollment._id.slice(-8)
              const instructorName = course.instructor?.name || 'Course Instructor'
              const completedAt = enrollment.completedAt || enrollment.enrolledAt

              return (
                <div
                  key={enrollment._id}
                  className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-lg transition-shadow duration-300"
                >
                  {/* Certificate meta bar */}
                  <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                        <Award className="h-5 w-5 text-orange-500" />
                      </div>
                      <div>
                        <h2 className="font-bold text-gray-800 text-base leading-tight">
                          {course.title}
                        </h2>
                        <div className="flex items-center gap-3 mt-0.5">
                          <span className="text-xs text-gray-500">
                            Instructor:{' '}
                            <span className="font-medium text-gray-700">{instructorName}</span>
                          </span>
                          {completedAt && (
                            <span className="text-xs text-gray-400">
                              •{' '}
                              {new Date(completedAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                            <CheckCircle className="h-3 w-3" /> Completed
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Download button */}
                    <button
                      onClick={() => handleDownload(enrollment)}
                      disabled={downloadingId === enrollment._id}
                      className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-70 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm"
                    >
                      {downloadingId === enrollment._id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                      Download PNG
                    </button>
                  </div>

                  {/* ── Certificate SVG ── */}
                  <div
                    ref={(el) => {
                      certRefs.current[enrollment._id] = el
                    }}
                    className="p-6 bg-gradient-to-br from-stone-50 to-amber-50"
                    style={{ boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.04)' }}
                  >
                    <div
                      className="mx-auto rounded-lg overflow-hidden"
                      style={{
                        maxWidth: 900,
                        boxShadow:
                          '0 8px 40px rgba(0,0,0,0.12), 0 2px 8px rgba(201,168,76,0.2)',
                      }}
                    >
                      <Certificate
                        userName={userInfo.name}
                        courseTitle={course.title}
                        instructorName={instructorName}
                        completedAt={completedAt || ''}
                        category={course.category || 'Online Course'}
                        certId={certId}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}