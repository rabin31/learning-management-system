"use client"

import { useRouter, useParams } from 'next/navigation'
import { XCircle, ArrowLeft, RefreshCw } from 'lucide-react'

export default function PaymentFailurePage() {
  const router = useRouter()
  const params = useParams()
  const courseId = params.courseId

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
          <XCircle className="h-10 w-10 text-red-600" />
        </div>
        
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Payment Failed</h1>
        <p className="text-gray-600 mb-8">
          Your payment could not be processed. Please try again or contact support if the problem persists.
        </p>

        <div className="space-y-3">
          <button
            onClick={() => router.push('/user/courses')}
            className="w-full px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition font-semibold flex items-center justify-center"
          >
            <RefreshCw className="h-5 w-5 mr-2" />
            Try Again
          </button>
          
          <button
            onClick={() => router.push('/user/my-courses')}
            className="w-full px-6 py-3 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 transition font-semibold flex items-center justify-center"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to My Courses
          </button>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-500">
            Need help? Contact support at support@example.com
          </p>
        </div>
      </div>
    </div>
  )
}