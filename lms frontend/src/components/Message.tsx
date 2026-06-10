import React from 'react'

const Message = () => {
  return (
    <div className='h-auto py-8 sm:py-10 md:py-12 w-full bg-[#FE8235] flex flex-col sm:flex-row justify-center items-center gap-6 sm:gap-4 md:gap-6 px-4 sm:px-6 md:px-8'>
        <div className='h-auto sm:h-40 w-full sm:w-1/2 md:w-1/4 flex flex-col items-start justify-center gap-3 sm:gap-4'>
        <h1 className='text-3xl sm:text-4xl font-medium'>15.00+</h1>
        <p className='text-sm'>Achieve success with expert guidance and
        interactive learning.</p>
        </div>
        <div className='h-auto sm:h-40 w-full sm:w-1/2 md:w-1/4 flex flex-col items-start justify-center gap-3 sm:gap-4'>
        <h1 className='text-3xl sm:text-4xl font-medium'>500+</h1>
        <p className='text-sm'>Expert-led courses covering practical skills
        and real-world applications.</p>
        </div>
        <div className='h-auto sm:h-40 w-full sm:w-1/2 md:w-1/4 flex flex-col items-start justify-center gap-3 sm:gap-4'>
        <h1 className='text-3xl sm:text-4xl font-medium'>24/7</h1>
        <p className='text-sm'>Learn anytime, anywhere, at your own
        pace with confidence and ease.</p>
        </div>
        <div className='h-auto sm:h-40 w-full sm:w-1/2 md:w-1/4 flex flex-col items-start justify-center gap-3 sm:gap-4'>
        <h1 className='text-3xl sm:text-4xl font-medium'>95%</h1>
        <p className='text-sm'>High completion rate, helping learners
        advance in their careeRs.</p>
        </div>
    </div>
  )
}

export default Message