import React from 'react'
import { Users, BookOpen, BarChart3, HelpCircle, TrendingUp, DollarSign, Target, Award } from 'lucide-react'

const Features = () => {
  return (
    <div className='min-h-screen py-8 sm:py-12 md:py-16 w-full bg-white flex flex-col justify-center items-center'>
        {/* header */}
        <div className='mb-8 sm:mb-12 px-4'>
          <h1 className="text-3xl sm:text-4xl text-black font-bold text-center mb-4">Smart Features for Better Learning</h1>
          <p className="text-center text-gray-600 text-base sm:text-lg max-w-2xl mx-auto">
            Learn from experts, track your progress, and achieve your goals with our affordable, up-to-date courses
          </p>
        </div>

        <div className='w-full max-w-7xl px-4 sm:px-6 flex flex-col lg:flex-row gap-4 sm:gap-6'>

            {/* left - 2/3 width */}
            <div className='flex-[2] flex flex-col gap-4 sm:gap-6'>
                 {/* left top - Experienced Instructors */}
                 <div className='bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow'>
                    <div className='flex items-center gap-3 mb-3'>
                      <Users className='h-7 w-7 text-orange-500' />
                      <h2 className='text-xl sm:text-2xl font-bold text-black'>Experienced Instructors</h2>
                    </div>
                    <p className='text-sm sm:text-base text-gray-600 mb-6 sm:mb-8'>Learn from industry experts with years of real-world experience. Get personalized guidance and mentorship.</p>
                    <div className='flex justify-center items-center h-32 sm:h-40 md:h-48'>
                      <img 
                        src="/features/performance.png" 
                        alt="Experienced Instructors" 
                        className='w-full h-full object-contain'
                      />
                    </div>
                 </div>

                 {/* left bottom - 2 cards */}
                 <div className='flex flex-col sm:flex-row gap-4 sm:gap-6'>
                    {/* Personalized Progress Tracking */}
                    <div className='flex-1 bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow'>
                      <div className='flex items-center gap-3 mb-3'>
                        <Target className='h-7 w-7 text-orange-500' />
                        <h2 className='text-xl sm:text-2xl font-bold text-black'>Progress Tracking</h2>
                      </div>
                      <p className='text-sm sm:text-base text-gray-600 mb-6 sm:mb-8'>Personalized dashboards to track your learning journey, achievements, and skill growth.</p>
                      <div className='flex justify-center items-center h-32 sm:h-40 md:h-48'>
                        <img 
                          src="/features/progress.png" 
                          alt="Progress Tracking" 
                          className='w-full h-full object-contain'
                        />
                      </div>
                    </div>

                    {/* New Syllabus Courses */}
                    <div className='flex-1 bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow'>
                      <div className='flex items-center gap-3 mb-3'>
                        <TrendingUp className='h-7 w-7 text-orange-500' />
                        <h2 className='text-xl sm:text-2xl font-bold text-black'>New Syllabus</h2>
                      </div>
                      <p className='text-sm sm:text-base text-gray-600 mb-6 sm:mb-8'>Stay ahead with updated courses covering the latest industry trends and technologies.</p>
                      <div className='flex justify-center items-end h-32 sm:h-40 md:h-48'>
                        <img 
                          src="/features/leaderboard.png" 
                          alt="New Syllabus" 
                          className='w-full h-full object-contain'
                        />
                      </div>
                    </div>
                 </div>
            </div>

            {/* right - 1/3 width */}
            <div className='flex-[1] flex flex-col gap-4 sm:gap-6'>
                {/* Affordable */}
                <div className='bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow flex-[2]'>
                  <div className='flex items-center gap-3 mb-4'>
                    <DollarSign className='h-7 w-7 text-orange-500' />
                    <h2 className='text-xl sm:text-2xl font-bold text-black'>Affordable</h2>
                  </div>
                  
                  <div className='relative h-48 sm:h-56 md:h-64 flex items-center justify-center mb-6 sm:mb-8'>
                    <img 
                      src="/features/community.png" 
                      alt="Affordable" 
                      className='w-full h-full object-contain'
                    />
                  </div>
                  
                  <p className='text-sm sm:text-base text-gray-600'>Quality education at budget-friendly prices. Learn without breaking the bank.</p>
                </div>

                {/* Strength in Community */}
                <div className='bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow flex-[1]'>
                  <div className='flex items-center gap-3 mb-3'>
                    <Award className='h-7 w-7 text-orange-500' />
                    <h2 className='text-xl sm:text-2xl font-bold text-black'>Community Strength</h2>
                  </div>
                  <p className='text-sm sm:text-base text-gray-600 mb-4 sm:mb-6'>Connect, share insights, and grow together with fellow learners worldwide</p>
                  
                  <div className='flex justify-center items-center gap-8 h-24 sm:h-32'>
                    <img 
                      src="/features/quiz.png" 
                      alt="Community" 
                      className='w-full h-full object-contain'
                    />
                  </div>
                </div>
            </div>

        </div>
    </div>
  )
}

export default Features