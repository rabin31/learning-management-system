
import Hero from '@/components/Hero'
import React from 'react'
import Trust from '@/components/Trust'
import CoursesOffered from '@/components/Offered'
import Features from '@/components/Features'
import Testimonials from '@/components/Testominals'
import Message from '@/components/Message'
import FAQ from '@/components/Faq'

const page = () => {
  return (
    <div>
      <Hero />
      <Trust />
      <CoursesOffered />
      <Features />
      <Testimonials />
      <Message />
      <FAQ />
    </div>
  )
}

export default page