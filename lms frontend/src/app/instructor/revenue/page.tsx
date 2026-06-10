"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  DollarSign, TrendingUp, Users, BookOpen, Download, 
  Search, Calendar, CreditCard, Loader2, 
  ArrowUpRight, RefreshCw, ChevronRight, AlertCircle
} from 'lucide-react'

interface Student {
  _id: string
  name: string
  email: string
  profilePicture?: string
}

interface Course {
  _id: string
  title: string
  price: number
  thumbnail?: string
}

interface Transaction {
  _id: string
  student: Student
  course: Course
  amount: number
  transactionId: string
  paidAt: string
  enrolledAt: string
  progress?: number
  completed?: boolean
}

interface CourseRevenue {
  course: Course
  totalRevenue: number
  totalSales: number
  uniqueStudents: number
}

interface MonthlyData {
  month: string
  revenue: number
  sales: number
}

interface RevenueData {
  summary: {
    totalRevenue: number
    totalSales: number
    uniqueStudents: number
    totalCourses: number
  }
  revenueByCourse: CourseRevenue[]
  monthlyRevenue: MonthlyData[]
  recentTransactions: Transaction[]
  allTransactions: Transaction[]
}

export default function InstructorRevenuePage() {
  const router = useRouter()
  const [revenueData, setRevenueData] = useState<RevenueData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCourse, setFilterCourse] = useState('all')
  const [dateFilter, setDateFilter] = useState('all')
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    fetchRevenueData()
  }, [])

  const fetchRevenueData = async () => {
    setIsLoading(true)
    setError('')
    
    try {
      const token = localStorage.getItem('instructor_token')
      if (!token) {
        router.push('/login/instructor')
        return
      }

      const response = await fetch('http://localhost:3000/api/instructor/revenue', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch revenue data')
      }

      setRevenueData(result.data)
      
    } catch (err: any) {
      console.error('Error fetching revenue:', err)
      setError(err.message || 'Failed to load revenue data')
    } finally {
      setIsLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    setError('')
    fetchRevenueData()
  }

  const formatCurrency = (amount: number) => {
    return `NPR ${amount.toFixed(2)}`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatMonthYear = (monthString: string) => {
    const [year, month] = monthString.split('-')
    const date = new Date(parseInt(year), parseInt(month) - 1)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short'
    })
  }

  const formatWatchTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    if (hours > 0) return `${hours}h ${minutes}m`
    return `${minutes}m`
  }

  const getFilteredTransactions = () => {
    if (!revenueData) return []
    
    let filtered = revenueData.allTransactions

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(t => 
        t.student.name.toLowerCase().includes(term) ||
        t.student.email.toLowerCase().includes(term) ||
        t.course.title.toLowerCase().includes(term) ||
        t.transactionId.toLowerCase().includes(term)
      )
    }

    // Course filter
    if (filterCourse !== 'all') {
      filtered = filtered.filter(t => t.course._id === filterCourse)
    }

    // Date filter
    if (dateFilter !== 'all') {
      const now = new Date()
      filtered = filtered.filter(t => {
        const transactionDate = new Date(t.paidAt)
        const daysDiff = Math.floor((now.getTime() - transactionDate.getTime()) / (1000 * 60 * 60 * 24))
        
        switch (dateFilter) {
          case '7days':
            return daysDiff <= 7
          case '30days':
            return daysDiff <= 30
          case '90days':
            return daysDiff <= 90
          default:
            return true
        }
      })
    }

    return filtered
  }

  const exportToCSV = () => {
    if (!revenueData) return

    const transactions = getFilteredTransactions()
    const csvContent = [
      ['Date', 'Student', 'Email', 'Course', 'Amount', 'Transaction ID', 'Progress', 'Status'],
      ...transactions.map(t => [
        formatDate(t.paidAt),
        t.student.name,
        t.student.email,
        t.course.title,
        t.amount.toFixed(2),
        t.transactionId,
        `${t.progress || 0}%`,
        t.completed ? 'Completed' : 'In Progress'
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `revenue-report-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  if (isLoading && !refreshing) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-orange-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading revenue data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white p-6 border-b">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Revenue & Sales</h1>
              <p className="text-gray-600 mt-1">Track your earnings and student purchases</p>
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
              <button
                onClick={exportToCSV}
                disabled={!revenueData}
                className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </button>
            </div>
          </div>
        </div>
      </div>

      {revenueData && (
        <div className="max-w-7xl mx-auto px-6 py-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {/* Total Revenue */}
            <div className="bg-white rounded-md p-4 shadow-sm border">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-500 rounded-md">
                  <DollarSign className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-800">{formatCurrency(revenueData.summary.totalRevenue)}</p>
                  <p className="text-sm text-gray-600">Total Revenue</p>
                </div>
              </div>
            </div>

            {/* Total Sales */}
            <div className="bg-white rounded-md p-4 shadow-sm border">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-500 rounded-md">
                  <CreditCard className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Sales</p>
                  <p className="text-2xl font-bold text-gray-800">{revenueData.summary.totalSales}</p>
                </div>
              </div>
            </div>

            {/* Unique Students */}
            <div className="bg-white rounded-md p-4 shadow-sm border">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-500 rounded-md">
                  <Users className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Unique Students</p>
                  <p className="text-2xl font-bold text-gray-800">{revenueData.summary.uniqueStudents}</p>
                </div>
              </div>
            </div>

            {/* Total Courses */}
            <div className="bg-orange-500 rounded-xl p-4 shadow-sm border">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg">
                  <BookOpen className="h-6 w-6 text-orange-500" />
                </div>
                <div>
                  <p className="text-sm text-gray-100">Total Courses</p>
                  <p className="text-2xl font-bold text-white">{revenueData.summary.totalCourses}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Revenue by Course */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-800">Revenue by Course</h2>
              <p className="text-sm text-gray-600">
                {revenueData.revenueByCourse.length} course{revenueData.revenueByCourse.length !== 1 ? 's' : ''}
              </p>
            </div>

            {revenueData.revenueByCourse.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
                <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-800 mb-2">No Sales Data Yet</h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto text-sm">
                  Course sales will appear here once students start purchasing your courses
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {revenueData.revenueByCourse.map((item) => (
                  <div key={item.course._id} className="bg-white border border-gray-200 rounded-lg p-5 hover:shadow-lg transition-shadow">
                    <div className="flex items-start gap-4">
                      {/* Course Thumbnail */}
                      <div className="w-20 h-20 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex-shrink-0 overflow-hidden">
                        {item.course.thumbnail ? (
                          <img
                            src={`http://localhost:3000${item.course.thumbnail}`}
                            alt={item.course.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <BookOpen className="w-full h-full p-4 text-white" />
                        )}
                      </div>
                      
                      {/* Course Info */}
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 mb-1">{item.course.title}</h3>
                        <p className="text-sm text-gray-500 mb-3">{formatCurrency(item.course.price)}</p>
                        
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <p className="text-xs text-gray-500">Revenue</p>
                            <p className="font-semibold text-orange-600">{formatCurrency(item.totalRevenue)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Sales</p>
                            <p className="font-semibold text-gray-800">{item.totalSales}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Students</p>
                            <p className="font-semibold text-gray-800">{item.uniqueStudents}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Monthly Revenue Trend */}
          {revenueData.monthlyRevenue.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800">Monthly Revenue Trend</h2>
                <p className="text-sm text-gray-600">Last {revenueData.monthlyRevenue.length} months</p>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="space-y-4">
                  {revenueData.monthlyRevenue.map((month) => {
                    const maxRevenue = Math.max(...revenueData.monthlyRevenue.map(m => m.revenue))
                    const percentage = maxRevenue > 0 ? (month.revenue / maxRevenue) * 100 : 0
                    
                    return (
                      <div key={month.month} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-gray-700">{formatMonthYear(month.month)}</span>
                          <div className="flex items-center gap-4">
                            <span className="text-sm text-gray-500">{month.sales} sales</span>
                            <span className="font-semibold text-orange-600">{formatCurrency(month.revenue)}</span>
                          </div>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-orange-500 h-full rounded-full transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Transactions */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">All Transactions</h2>
                <p className="text-sm text-gray-600">
                  {getFilteredTransactions().length} of {revenueData.allTransactions.length} transactions
                </p>
              </div>
              
              {/* Filters */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none text-sm bg-white"
                  />
                </div>

                <select
                  value={filterCourse}
                  onChange={(e) => setFilterCourse(e.target.value)}
                  className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none text-sm bg-white"
                >
                  <option value="all">All Courses</option>
                  {revenueData.revenueByCourse.map((item) => (
                    <option key={item.course._id} value={item.course._id}>
                      {item.course.title}
                    </option>
                  ))}
                </select>

                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none text-sm bg-white"
                >
                  <option value="all">All Time</option>
                  <option value="7days">Last 7 Days</option>
                  <option value="30days">Last 30 Days</option>
                  <option value="90days">Last 90 Days</option>
                </select>
              </div>
            </div>

            {getFilteredTransactions().length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
                <CreditCard className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-800 mb-2">No Transactions Found</h3>
                <p className="text-gray-600 text-sm">
                  {searchTerm || filterCourse !== 'all' || dateFilter !== 'all'
                    ? 'No transactions match your filters'
                    : 'Transactions will appear here once students purchase your courses'}
                </p>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Student</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Course</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Progress</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Transaction ID</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {getFilteredTransactions().map((transaction) => (
                        <tr key={transaction._id} className="hover:bg-gray-50 transition">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{formatDate(transaction.paidAt)}</div>
                            <div className="text-xs text-gray-500">{new Date(transaction.paidAt).toLocaleTimeString()}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center">
                              <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs font-bold mr-3 flex-shrink-0">
                                {transaction.student.name.charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">{transaction.student.name}</p>
                                <p className="text-xs text-gray-500 truncate">{transaction.student.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-sm text-gray-900 truncate max-w-xs">{transaction.course.title}</p>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <p className="text-sm font-semibold text-orange-600">{formatCurrency(transaction.amount)}</p>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className="w-16 bg-gray-200 rounded-full h-1.5">
                                <div
                                  className="bg-orange-500 h-1.5 rounded-full"
                                  style={{ width: `${transaction.progress || 0}%` }}
                                />
                              </div>
                              <span className="text-xs text-gray-600">{transaction.progress || 0}%</span>
                            </div>
                            {transaction.completed && (
                              <span className="inline-block mt-1 px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded">
                                Completed
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-xs font-mono text-gray-500 bg-gray-50 px-2 py-1 rounded">
                              {transaction.transactionId}
                            </p>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}