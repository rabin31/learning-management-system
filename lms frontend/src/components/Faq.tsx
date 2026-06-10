'use client';
import React, { useState, useRef, useEffect } from 'react'
import { Plus, Minus } from 'lucide-react'

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0)
  const contentRefs = useRef<HTMLDivElement[]>([])

  useEffect(() => {
    contentRefs.current.forEach((content, index) => {
      if (content) {
        if (openIndex === index) {
          // Smooth expand animation
          const height = content.scrollHeight
          content.style.maxHeight = `Rs.{height}px`
          content.style.opacity = '1'
          content.style.transform = 'translateY(0)'
        } else {
          // Smooth collapse animation
          content.style.maxHeight = '0px'
          content.style.opacity = '0'
          content.style.transform = 'translateY(-10px)'
        }
      }
    })
  }, [openIndex])

  const faqs = [
    {
      question: "What kind of analytics does Learning provide?",
      answer: "Our platform is a next-generation Learning Management System (LMS) where students can enroll in courses, track progress, join live group discussions, and take secure online exams with cheat prevention."
    },
    {
      question: "Is there a limit to the number of users?",
      answer: "Our platform supports unlimited users across all plans. You can scale your learning community without worrying about user limitations or additional fees per user."
    },
    {
      question: "How does course progress tracking work?",
      answer: "Course progress is automatically tracked as students complete lessons, quizzes, and assignments. You can view detailed analytics including completion rates, time spent, quiz scores, and overall performance metrics in real-time."
    },
    {
      question: "How does course progress tracking work?",
      answer: "The platform provides comprehensive progress tracking with visual dashboards, completion percentages, milestone achievements, and personalized learning paths based on individual student performance."
    },
    {
      question: "Can I interact with other students or instructors?",
      answer: "Yes! Our platform includes live group discussions, chat features, Q&A forums, and video conferencing capabilities. You can connect with instructors for one-on-one support and collaborate with peers on group projects."
    }
  ]

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? -1 : index)
  }

  return (
    <div className='min-h-screen py-12 sm:py-16 md:py-20 w-full bg-white flex flex-col items-center px-4 sm:px-6 md:px-8'>
      {/* Header */}
      <div className='max-w-4xl w-full mb-10 sm:mb-12 md:mb-16 text-center'>
        <h1 className="text-3xl sm:text-4xl md:text-5xl text-black font-bold mb-4 sm:mb-6">
          All your Questions, Answered
        </h1>
        <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
          Find quick answers to the most commonly asked questions about our platform.<br className='hidden sm:block' />
          <span className='sm:hidden'> </span>If you need further help, feel free to contact our support team.
        </p>
      </div>

      {/* FAQ Accordion */}
      <div className='max-w-6xl w-full'>
        {faqs.map((faq, index) => (
          <div 
            key={index}
            className='border-b border-gray-200'
          >
            <button
              onClick={() => toggleAccordion(index)}
              className='w-full py-4 sm:py-5 md:py-6 flex items-center justify-between text-left transition-colors px-1 sm:px-2'
            >
              <h3 className='text-base sm:text-lg md:text-xl font-medium text-black pr-4 sm:pr-6 md:pr-8'>
                {faq.question}
              </h3>
              <div className='flex-shrink-0 relative w-5 h-5 sm:w-6 sm:h-6'>
                <div 
                  className='absolute inset-0 transition-all duration-400 ease-in-out'
                  style={{
                    opacity: openIndex === index ? '0' : '1',
                    transform: openIndex === index ? 'rotate(90deg) scale(0.8)' : 'rotate(0deg) scale(1)'
                  }}
                >
                  <Plus className='w-5 h-5 sm:w-6 sm:h-6 text-orange-500' strokeWidth={2.5} />
                </div>
                <div 
                  className='absolute inset-0 transition-all duration-400 ease-in-out'
                  style={{
                    opacity: openIndex === index ? '1' : '0',
                    transform: openIndex === index ? 'rotate(0deg) scale(1)' : 'rotate(-90deg) scale(0.8)'
                  }}
                >
                  <Minus className='w-5 h-5 sm:w-6 sm:h-6 text-orange-500' strokeWidth={2.5} />
                </div>
              </div>
            </button>
            
            <div 
              ref={el => { if (el) contentRefs.current[index] = el; }}
              className='overflow-hidden'
              style={{
                maxHeight: '0px',
                opacity: '0',
                transform: 'translateY(-10px)',
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
              }}
            >
              <div className='pb-4 sm:pb-5 md:pb-6 px-1 sm:px-2'>
                <p className='text-gray-700 text-sm sm:text-base leading-relaxed'>
                  {faq.answer}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default FAQ