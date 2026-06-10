'use client'

import { useEffect, useState } from 'react'
import { 
  ChevronRight, DollarSign, TrendingUp, Users, 
  BookOpen, ChevronDown, ChevronUp, Award, Loader2,
  RefreshCw, AlertCircle
} from 'lucide-react'

interface Transaction {
  _id: string
  student: { name: string; email: string }
  course: { title: string; price: number }
  amount: number
  transactionId?: string
  paidAt?: string
}

interface InstructorEarning {
  instructor: { _id: string; name: string; email: string; profilePicture?: string }
  courses: { _id: string; title: string; price: number }[]
  totalRevenue: number
  totalSales: number
  totalEnrollments: number
  recentTransactions: Transaction[]
  monthlyRevenue: { month: string; revenue: number; sales: number }[]
}

interface EarningsData {
  instructors: InstructorEarning[]
  platform: { totalRevenue: number; totalSales: number }
}

export default function AdminEarningsPage() {
  const [data, setData] = useState<EarningsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [expandedInstructor, setExpandedInstructor] = useState<string | null>(null)

  const getToken = () => typeof window !== 'undefined' ? localStorage.getItem('admin_token') : ''

  useEffect(() => { 
    fetchEarnings() 
  }, [])

  const fetchEarnings = async () => {
    try {
      setError(null)
      const res = await fetch('http://localhost:3000/api/admin/earnings', {
        headers: { Authorization: `Bearer ${getToken()}` }
      })
      const json = await res.json()
      if (json.success) setData(json.data)
    } catch (e) {
      console.error(e)
      setError('Failed to load earnings data')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    setError(null)
    fetchEarnings()
  }

  const formatDate = (d?: string) => {
    if (!d) return '—'
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const formatMonth = (m: string) => {
    const [year, month] = m.split('-')
    return new Date(Number(year), Number(month) - 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  }

  if (loading && !refreshing) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-orange-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading earnings data...</p>
        </div>
      </div>
    )
  }

  const sortedInstructors = [...(data?.instructors ?? [])].sort((a, b) => b.totalRevenue - a.totalRevenue)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Matching My Courses style */}
      <div className="bg-white p-6 border-b">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Earnings & Analytics</h1>
              <p className="text-gray-600 mt-1">All instructor earnings and course enrollment analytics</p>
            </div>
            <div className="flex items-center gap-3">
              {error && (
                <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 px-3 py-1.5 rounded-lg">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </div>
              )}
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Platform totals - Matching My Courses stats style */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-md p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FD7623] rounded-md">
                <DollarSign className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">
                  Rs. {(data?.platform.totalRevenue ?? 0).toLocaleString()}
                </p>
                <p className="text-sm text-gray-600">Total Platform Revenue</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-md p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FD7623] rounded-md">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{data?.platform.totalSales ?? 0}</p>
                <p className="text-sm text-gray-600">Total Sales</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-md p-4 shadow-sm border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FD7623] rounded-md">
                <Users className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{data?.instructors.length ?? 0}</p>
                <p className="text-sm text-gray-600">Active Instructors</p>
              </div>
            </div>
          </div>
        </div>

        {/* Instructor earnings list */}
        {sortedInstructors.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center hover:shadow-lg transition-shadow">
            <TrendingUp className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No Earnings Data Yet</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto text-sm">
              {error
                ? 'Error loading earnings. Please try refreshing.'
                : "Earnings data will appear here once instructors start selling courses"}
            </p>
            <button
              onClick={handleRefresh}
              className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors text-sm"
            >
              Refresh Data
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Section Title */}
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold text-gray-800">
                Instructor Earnings
              </h2>
              <p className="text-sm text-gray-600">
                {sortedInstructors.length} instructor{sortedInstructors.length !== 1 ? 's' : ''}
              </p>
            </div>

            {sortedInstructors.map((item, idx) => {
              const isExpanded = expandedInstructor === item.instructor._id
              const maxRevenue = sortedInstructors[0].totalRevenue || 1
              const revenuePercent = Math.round((item.totalRevenue / maxRevenue) * 100)

              return (
                <div 
                  key={item.instructor._id} 
                  className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {/* Instructor header */}
                  <div className="p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      {/* Rank */}
                      <div className={`w-8 h-8 rounded-md flex items-center justify-center text-sm font-bold flex-shrink-0
                        ${idx === 0 ? 'bg-amber-100 text-amber-600' : 
                          idx === 1 ? 'bg-gray-100 text-gray-600' : 
                          idx === 2 ? 'bg-orange-100 text-orange-600' : 
                          'bg-gray-50 text-gray-500'}`}>
                        {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                      </div>

                      {/* Avatar */}
                      <div className="w-10 h-10 rounded-md bg-gradient-to-br from-[#FD7623] to-[#ff9a5c] flex items-center justify-center text-white font-bold flex-shrink-0">
                        {item.instructor.name?.charAt(0)?.toUpperCase()}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-semibold text-gray-800">{item.instructor.name}</h3>
                            <p className="text-xs text-gray-500">{item.instructor.email}</p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div className="text-xl font-bold text-[#FD7623]">
                              Rs. {item.totalRevenue.toLocaleString()}
                            </div>
                            <div className="text-xs text-gray-500">
                              {item.totalSales} paid sale{item.totalSales !== 1 ? 's' : ''}
                            </div>
                          </div>
                        </div>

                        {/* Revenue bar */}
                        <div className="mt-3 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-orange-500 transition-all duration-700"
                            style={{ width: `${revenuePercent}%` }}
                          />
                        </div>

                        {/* Tags - Matching course card style */}
                        <div className="flex flex-wrap items-center gap-2 mt-3">
                          <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-black border border-gray-300 rounded flex items-center gap-1">
                            <BookOpen className="h-3 w-3" />
                            {item.courses.length} course{item.courses.length !== 1 ? 's' : ''}
                          </span>
                          <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-black border border-gray-300 rounded flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {item.totalEnrollments} enrolled
                          </span>
                          {item.totalRevenue > 0 && (
                            <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-green-600 bg-green-50 border border-green-200 rounded flex items-center gap-1">
                              <Award className="h-3 w-3" />
                              Rs. {item.totalSales > 0 ? Math.round(item.totalRevenue / item.totalSales).toLocaleString() : 0} avg/sale
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Expand button */}
                      <button
                        onClick={() => setExpandedInstructor(isExpanded ? null : item.instructor._id)}
                        className="p-2 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Expanded details */}
                  {isExpanded && (
                    <div className="border-t border-gray-200 bg-gray-50">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 divide-y lg:divide-y-0 lg:divide-x divide-gray-200">

                        {/* Courses */}
                        <div className="p-5">
                          <h4 className="text-sm font-semibold text-gray-700 mb-3">Courses</h4>
                          <div className="space-y-2">
                            {item.courses.length === 0 ? (
                              <p className="text-sm text-gray-400">No courses yet</p>
                            ) : item.courses.map(course => (
                              <div key={course._id} className="flex items-center justify-between py-1.5">
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className="w-6 h-6 rounded bg-orange-100 flex items-center justify-center flex-shrink-0">
                                    <BookOpen className="w-3 h-3 text-orange-500" />
                                  </div>
                                  <span className="text-sm text-gray-700 truncate">{course.title}</span>
                                </div>
                                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ml-2
                                  ${course.price > 0 ? 'bg-amber-50 text-amber-600 border border-amber-200' : 'bg-green-50 text-green-600 border border-green-200'}`}>
                                  {course.price > 0 ? `Rs. ${course.price}` : 'Free'}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Monthly revenue + recent transactions */}
                        <div className="p-5">
                          {item.monthlyRevenue.length > 0 && (
                            <>
                              <h4 className="text-sm font-semibold text-gray-700 mb-3">Monthly Revenue</h4>
                              <div className="space-y-2 mb-5">
                                {item.monthlyRevenue.slice(-4).map(m => {
                                  const maxM = Math.max(...item.monthlyRevenue.map(x => x.revenue), 1)
                                  return (
                                    <div key={m.month} className="flex items-center gap-3">
                                      <span className="text-xs text-gray-500 w-20 flex-shrink-0">{formatMonth(m.month)}</span>
                                      <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                        <div
                                          className="h-full bg-orange-500 rounded-full"
                                          style={{ width: `${(m.revenue / maxM) * 100}%` }}
                                        />
                                      </div>
                                      <span className="text-xs font-semibold text-gray-700 w-24 text-right">
                                        Rs. {m.revenue.toLocaleString()}
                                      </span>
                                    </div>
                                  )
                                })}
                              </div>
                            </>
                          )}

                          {item.recentTransactions.length > 0 && (
                            <>
                              <h4 className="text-sm font-semibold text-gray-700 mb-3">Recent Transactions</h4>
                              <div className="space-y-2">
                                {item.recentTransactions.map(tx => (
                                  <div key={tx._id} className="flex items-center justify-between py-1">
                                    <div className="min-w-0">
                                      <div className="text-xs font-medium text-gray-700 truncate">
                                        {tx.student?.name ?? '—'}
                                      </div>
                                      <div className="text-xs text-gray-400 truncate">
                                        {tx.course?.title ?? '—'}
                                      </div>
                                    </div>
                                    <div className="text-right flex-shrink-0 ml-3">
                                      <div className="text-xs font-semibold text-green-600">Rs. {tx.amount}</div>
                                      <div className="text-xs text-gray-400">{formatDate(tx.paidAt)}</div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </>
                          )}

                          {item.recentTransactions.length === 0 && item.monthlyRevenue.length === 0 && (
                            <p className="text-sm text-gray-400">No paid transactions yet</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}