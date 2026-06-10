"use client"

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useParams, useSearchParams } from 'next/navigation'
import { CheckCircle, Loader2, AlertCircle, Gift, ArrowRight } from 'lucide-react'

// Separate component for content that uses useSearchParams
function PaymentSuccessContent() {
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const [isVerifying, setIsVerifying] = useState(true)
  const [error, setError] = useState('')
  const [courseName, setCourseName] = useState('')

  useEffect(() => {
    verifyPaymentAndEnroll()
  }, [])

  const verifyPaymentAndEnroll = async () => {
    try {
      const data = searchParams.get('data')
      const courseId = params.courseId
      
      console.log('=== PAYMENT VERIFICATION STARTED ===')
      console.log('Payment data:', data)
      console.log('Course ID:', courseId)

      if (!data || !courseId) {
        throw new Error('Invalid payment data. Please contact support.')
      }

      const token = localStorage.getItem('student_token') || localStorage.getItem('auth_token')
      
      if (!token) {
        throw new Error('Authentication required. Please login again.')
      }

      console.log('Verifying payment with backend...')
      const response = await fetch('http://localhost:3000/api/payment/verify', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          courseId,
          data
        })
      })

      const result = await response.json()
      console.log('Verification result:', result)

      if (response.ok && result.success) {
        setCourseName(result.enrollment?.course?.title || 'the course')
        setIsVerifying(false)
        
        console.log('✅ Payment verified and enrollment successful')
        
        setTimeout(() => {
          router.push('/user/my-courses')
        }, 3000)
      } else {
        throw new Error(result.error || 'Payment verification failed')
      }

    } catch (err: any) {
      console.error('❌ Verification error:', err)
      setError(err.message || 'Payment verification failed. Please contact support.')
      setIsVerifying(false)
    }
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white p-6 border-b">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-800">Payment Status</h1>
          </div>
        </div>

        {/* Error Content */}
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="max-w-md mx-auto">
            <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
              <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="h-10 w-10 text-red-500" />
              </div>
              
              <h2 className="text-xl font-bold text-gray-800 mb-2">Verification Failed</h2>
              <p className="text-gray-600 mb-6 text-sm">{error}</p>

              <div className="space-y-3">
                <button
                  onClick={() => router.push('/user/courses')}
                  className="w-full px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition font-medium flex items-center justify-center gap-2 text-sm"
                >
                  Try Again
                  <ArrowRight className="h-4 w-4" />
                </button>
                
                <button
                  onClick={() => router.push('/user/my-courses')}
                  className="w-full px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium text-sm"
                >
                  Go to My Courses
                </button>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-100">
                <p className="text-xs text-gray-500">
                  If payment was deducted, please contact support with your transaction details
                </p>
              </div>
            </div>

            {/* Help Card */}
            <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="text-xs text-gray-600 text-center">
                <span className="font-medium">💡 Need help?</span> Contact us at{' '}
                <a href="mailto:support@example.com" className="text-orange-600 hover:text-orange-700">
                  support@example.com
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white p-6 border-b">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-800">Payment Status</h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="max-w-md mx-auto">
          <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
            {isVerifying ? (
              <>
                <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Loader2 className="h-10 w-10 text-orange-500 animate-spin" />
                </div>
                
                <h2 className="text-xl font-bold text-gray-800 mb-2">Verifying Payment</h2>
                <p className="text-gray-600 mb-6 text-sm">
                  Please wait while we confirm your payment with eSewa...
                </p>

                <div className="flex justify-center gap-1 mb-6">
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>

                <p className="text-xs text-gray-500">This usually takes just a few seconds</p>
              </>
            ) : (
              <>
                <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="h-10 w-10 text-green-500" />
                </div>
                
                <h2 className="text-xl font-bold text-gray-800 mb-2">Payment Successful!</h2>
                <p className="text-gray-600 mb-6 text-sm">
                  {courseName ? (
                    <>You've been successfully enrolled in <span className="font-semibold text-gray-800">{courseName}</span></>
                  ) : (
                    'You have been successfully enrolled in the course'
                  )}
                </p>

                {/* Benefits */}
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <div className="flex items-start gap-3 mb-3">
                    <Gift className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div className="text-left">
                      <p className="font-medium text-gray-800 text-sm">Instant Access</p>
                      <p className="text-gray-500 text-xs">Start learning right away</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-left">
                      <p className="font-medium text-gray-800 text-sm">Lifetime Access</p>
                      <p className="text-gray-500 text-xs">Learn at your own pace</p>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-6">
                  <p className="text-xs text-gray-500 mb-2">Redirecting to your courses...</p>
                  <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-orange-500 rounded-full animate-progress"></div>
                  </div>
                </div>

                <button
                  onClick={() => router.push('/user/my-courses')}
                  className="w-full px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition font-medium flex items-center justify-center gap-2 text-sm"
                >
                  Go to My Courses
                  <ArrowRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>

          {/* Tip Card */}
          {!isVerifying && (
            <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="text-xs text-gray-600 text-center">
                <span className="font-medium">🎉 Congratulations!</span> Your learning journey begins now.
              </p>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes progress {
          0% {
            width: 0%;
          }
          100% {
            width: 100%;
          }
        }
        
        .animate-progress {
          animation: progress 3s ease-in-out;
        }
      `}</style>
    </div>
  )
}

// Main component with Suspense boundary
export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-orange-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <PaymentSuccessContent />
    </Suspense>
  )
}