'use client';
import React, { useEffect, useRef } from 'react'
import { Star } from 'lucide-react'

const testimonials = [
  {
    id: 1,
    text: "The experienced instructors made complex topics easy to understand. My progress tracking dashboard kept me motivated throughout the course!",
    name: "Rabin Thapa",
    role: "Entrepreneur",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop"
  },
  {
    id: 2,
    text: "I love how affordable the courses are! The personalized progress tracking helped me stay on top of my learning goals every single day.",
    name: "Priya Sharma",
    role: "Software Engineer",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop"
  },
  {
    id: 3,
    text: "The new syllabus courses are up-to-date with industry trends. I landed my dream job right after completing the program!",
    name: "Amit Patel",
    role: "Data Scientist",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop"
  },
  {
    id: 4,
    text: "Being part of such a supportive learning community made all the difference. The instructors truly care about your success.",
    name: "Sneha Gurung",
    role: "Marketing Manager",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop"
  },
  {
    id: 5,
    text: "The progress tracking feature is a game-changer! I can see exactly where I am and what I need to focus on next.",
    name: "Sujan Karki",
    role: "Product Designer",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop"
  },
  {
    id: 6,
    text: "Best investment in my career! The instructors are experienced, the content is fresh, and the community is incredibly supportive.",
    name: "Rita Thapa",
    role: "Business Analyst",
    image: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=150&h=150&fit=crop"
  },
  {
    id: 7,
    text: "The personalized progress tracking helped me stay consistent. I completed my course in just 3 months!",
    name: "Bikash Rai",
    role: "Web Developer",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop"
  },
  {
    id: 8,
    text: "Affordable pricing and quality content - this platform is a gem. The community support is unmatched!",
    name: "Nisha Adhikari",
    role: "Digital Marketer",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop"
  },
  {
    id: 9,
    text: "The new syllabus courses prepared me for real-world challenges. Got promoted within 6 months of learning!",
    name: "Sagar Basnet",
    role: "Cloud Architect",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop"
  },
  {
    id: 10,
    text: "Experienced instructors who actually work in the industry. Their practical insights were invaluable.",
    name: "Manisha K.C.",
    role: "AI Engineer",
    image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=150&h=150&fit=crop"
  },
  {
    id: 11,
    text: "The progress tracking dashboard made me accountable. I never missed a single lesson!",
    name: "Rajesh Hamal",
    role: "Full Stack Developer",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop"
  },
  {
    id: 12,
    text: "Being part of this learning community helped me network with like-minded professionals across the globe.",
    name: "Sarita Thapa",
    role: "Project Manager",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop"
  },
  {
    id: 13,
    text: "The course syllabus is updated regularly. I learned the latest tools and technologies used in the industry.",
    name: "Dipendra Singh",
    role: "DevOps Engineer",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop"
  },
  {
    id: 14,
    text: "Best decision ever! The affordable pricing and EMI options made it easy for me to start learning without financial stress.",
    name: "Anjali Shrestha",
    role: "UI/UX Designer",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop"
  },
  {
    id: 15,
    text: "The instructors are patient and knowledgeable. The progress tracking feature kept me motivated to complete every module.",
    name: "Kushal Limbu",
    role: "Cybersecurity Analyst",
    image: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=150&h=150&fit=crop"
  }
]

type Testimonial = {
  id: number;
  text: string;
  name: string;
  role: string;
  image: string;
};

const TestimonialCard = ({ testimonial }: { testimonial: Testimonial }) => {
  return (
    <div className='min-w-[280px] sm:min-w-[300px] bg-white rounded-2xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow duration-300 flex-shrink-0 border border-gray-200'>
      <div className='flex gap-1 mb-4 sm:mb-6'>
        {[...Array(5)].map((_, i) => (
          <Star key={i} className='w-4 h-4 sm:w-5 sm:h-5 fill-yellow-400 text-yellow-400' />
        ))}
      </div>

      <p className='text-gray-700 text-sm sm:text-base mb-6 sm:mb-8 leading-relaxed'>
        {testimonial.text}
      </p>

      <div className='flex items-center gap-3'>
        <img 
          src={testimonial.image}
          alt={testimonial.name}
          className='w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover'
        />
        <div>
          <h3 className='font-semibold text-gray-900 text-sm sm:text-base'>{testimonial.name}</h3>
          <p className='text-gray-500 text-xs sm:text-sm'>{testimonial.role}</p>
        </div>
      </div>
    </div>
  )
}

const ScrollingRow = ({ 
  direction, 
  rowRef, 
  testimonials
}: { 
  direction: string; 
  rowRef: React.RefObject<HTMLDivElement | null>; 
  testimonials: Testimonial[] 
}) => (
  <div className='w-full overflow-hidden mb-4 sm:mb-5'>
    <div ref={rowRef} className='flex gap-4 sm:gap-5 px-4 sm:px-6 will-change-transform'>
      {testimonials.map((testimonial, index) => (
        <TestimonialCard 
          key={`${direction}-${testimonial.id}-${index}`}
          testimonial={testimonial}
        />
      ))}
    </div>
  </div>
)

const Testimonials = () => {
  const topRowRef = useRef<HTMLDivElement>(null)
  const bottomRowRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const animateScroll = (element: HTMLDivElement | null, speed: number) => {
      if (!element) return

      let scrollPos = 0
      let animationId: number
      const elementWidth = element.scrollWidth / 3

      const scroll = () => {
        scrollPos += speed
        
        if (Math.abs(scrollPos) >= elementWidth) {
          scrollPos = 0
        }
        
        element.style.transform = `translateX(${scrollPos}px)`
        animationId = requestAnimationFrame(scroll)
      }

      const pause = () => cancelAnimationFrame(animationId)
      const resume = () => { animationId = requestAnimationFrame(scroll) }

      element.addEventListener('mouseenter', pause)
      element.addEventListener('mouseleave', resume)

      animationId = requestAnimationFrame(scroll)

      return () => {
        cancelAnimationFrame(animationId)
        element.removeEventListener('mouseenter', pause)
        element.removeEventListener('mouseleave', resume)
      }
    }

    const topCleanup = animateScroll(topRowRef.current, -0.5)
    const bottomCleanup = animateScroll(bottomRowRef.current, 0.5)

    return () => {
      topCleanup?.()
      bottomCleanup?.()
    }
  }, [])

  const tripleTestimonials = [...testimonials, ...testimonials, ...testimonials]

  return (
    <div className='min-h-screen py-12 sm:py-16 md:py-20 w-full bg-white flex flex-col items-center overflow-hidden'>
      <div className='mb-10 sm:mb-12 md:mb-16 px-4 sm:px-6 max-w-4xl'>
        <h1 className="text-3xl sm:text-4xl md:text-5xl text-gray-900 font-bold text-center mb-4 sm:mb-5">
          What Our Students Say
        </h1>
        <p className="text-center text-gray-600 text-sm sm:text-base leading-relaxed">
          Join 200+ happy learners who have transformed their careers with our expert instructors, 
          personalized progress tracking, and supportive community.
        </p>
      </div>

      <ScrollingRow 
        direction="left"
        rowRef={topRowRef}
        testimonials={tripleTestimonials}
      />

      <ScrollingRow 
        direction="right"
        rowRef={bottomRowRef}
        testimonials={tripleTestimonials}
      />
    </div>
  )
}

export default Testimonials