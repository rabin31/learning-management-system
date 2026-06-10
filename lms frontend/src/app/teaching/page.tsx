'use client';
import React from 'react';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

const TeachWithUs = () => {
  return (
    <div className='w-full bg-white min-h-screen'>
      {/* Main Section */}
      <div className='max-w-6xl mx-auto px-8 py-20'>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-20 items-center'>
          {/* Left Content */}
          <div className='space-y-6'>
            <h2 className='text-[#1a1a1a] text-5xl sm:text-6xl lg:text-7xl font-light leading-tight tracking-tight'>
              Come teach<br />with us
            </h2>
            
            <p className='text-[#666666] text-lg leading-relaxed'>
              Become an instructor and change lives<br />— including your own
            </p>


            <Link href="/register/instructor">
            <button className='group pl-8 pr-1.5 py-1.5 bg-[#1a1a1a] hover:cursor-pointer flex items-center justify-center rounded-full gap-4 hover:bg-[#2a2a2a] transition-all duration-300 mt-12'>
              <span className='text-white text-base font-normal'>Get started</span>
              <span className='h-12 w-12 bg-[#FD7623] rounded-full flex items-center justify-center group-hover:bg-[#ff8534] transition-colors'>
                <ArrowRight className='w-5 h-5 text-white group-hover:translate-x-1 transition-transform' />
              </span>
            </button>
            </Link>
          </div>

          {/* Right Image */}
          <div className='relative'>
            <div className='rounded-3xl overflow-hidden'>
              <img 
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=988&auto=format&fit=crop" 
                alt="Smiling instructor" 
                className='w-full h-[600px] object-cover'
              />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className='max-w-6xl mx-auto px-8 py-32 border-t border-gray-200'>
        <div className='grid grid-cols-1 sm:grid-cols-3 gap-16'>
          <div>
            <h3 className='text-6xl font-light text-[#1a1a1a] mb-4'>10k+</h3>
            <p className='text-[#666666] text-base'>Active Instructors</p>
          </div>
          <div>
            <h3 className='text-6xl font-light text-[#1a1a1a] mb-4'>50k+</h3>
            <p className='text-[#666666] text-base'>Students Taught</p>
          </div>
          <div>
            <h3 className='text-6xl font-light text-[#1a1a1a] mb-4'>100+</h3>
            <p className='text-[#666666] text-base'>Languages Offered</p>
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className='max-w-6xl mx-auto px-8 py-32 border-t border-gray-200'>
        <h3 className='text-[#1a1a1a] text-4xl font-light text-left mb-20'>
          Why teach with us?
        </h3>
        
        <div className='grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-16'>
          {/* Benefit 1 */}
          <div className='space-y-4'>
            <h4 className='text-[#1a1a1a] text-xl font-normal'>Flexible Income</h4>
            <p className='text-[#666666] text-base leading-relaxed'>Set your own rates and teaching schedule that works for you.</p>
          </div>

          {/* Benefit 2 */}
          <div className='space-y-4'>
            <h4 className='text-[#1a1a1a] text-xl font-normal'>Global Reach</h4>
            <p className='text-[#666666] text-base leading-relaxed'>Connect with students from around the world from anywhere.</p>
          </div>

          {/* Benefit 3 */}
          <div className='space-y-4'>
            <h4 className='text-[#1a1a1a] text-xl font-normal'>Teaching Resources</h4>
            <p className='text-[#666666] text-base leading-relaxed'>Access our library of materials and tools to enhance your lessons.</p>
          </div>

          {/* Benefit 4 */}
          <div className='space-y-4'>
            <h4 className='text-[#1a1a1a] text-xl font-normal'>Community Support</h4>
            <p className='text-[#666666] text-base leading-relaxed'>Join a community of passionate educators and language experts.</p>
          </div>

          {/* Benefit 5 */}
          <div className='space-y-4'>
            <h4 className='text-[#1a1a1a] text-xl font-normal'>Build Your Brand</h4>
            <p className='text-[#666666] text-base leading-relaxed'>Grow your reputation and establish yourself as an expert.</p>
          </div>

          {/* Benefit 6 */}
          <div className='space-y-4'>
            <h4 className='text-[#1a1a1a] text-xl font-normal'>Easy to Start</h4>
            <p className='text-[#666666] text-base leading-relaxed'>Simple onboarding process to get you teaching in no time.</p>
          </div>
        </div>
      </div>

      {/* How to Begin Section */}
      <div className='max-w-6xl mx-auto px-8 py-32 border-t border-gray-200'>
        <h3 className='text-[#1a1a1a] text-4xl font-light text-left mb-20'>
          How to begin as a teacher
        </h3>
        
        <div className='space-y-24'>
          {/* Step 1 */}
          <div className='grid grid-cols-1 lg:grid-cols-12 gap-12 items-start'>
            <div className='lg:col-span-2'>
              <span className='text-7xl font-light text-[#FD7623]'>01</span>
            </div>
            <div className='lg:col-span-10 space-y-4'>
              <h4 className='text-[#1a1a1a] text-2xl font-normal'>Create your profile</h4>
              <p className='text-[#666666] text-base leading-relaxed max-w-2xl'>
                Sign up and complete your instructor profile. Share your teaching experience, 
                expertise, and what makes you passionate about teaching languages.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className='grid grid-cols-1 lg:grid-cols-12 gap-12 items-start'>
            <div className='lg:col-span-2'>
              <span className='text-7xl font-light text-[#FD7623]'>02</span>
            </div>
            <div className='lg:col-span-10 space-y-4'>
              <h4 className='text-[#1a1a1a] text-2xl font-normal'>Set your schedule</h4>
              <p className='text-[#666666] text-base leading-relaxed max-w-2xl'>
                Choose your availability and set your rates. You have complete control over 
                when you teach and how much you charge per session.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className='grid grid-cols-1 lg:grid-cols-12 gap-12 items-start'>
            <div className='lg:col-span-2'>
              <span className='text-7xl font-light text-[#FD7623]'>03</span>
            </div>
            <div className='lg:col-span-10 space-y-4'>
              <h4 className='text-[#1a1a1a] text-2xl font-normal'>Get verified</h4>
              <p className='text-[#666666] text-base leading-relaxed max-w-2xl'>
                Complete a quick verification process to ensure quality and safety for 
                our learning community. We'll review your credentials within 48 houRs.
              </p>
            </div>
          </div>

          {/* Step 4 */}
          <div className='grid grid-cols-1 lg:grid-cols-12 gap-12 items-start'>
            <div className='lg:col-span-2'>
              <span className='text-7xl font-light text-[#FD7623]'>04</span>
            </div>
            <div className='lg:col-span-10 space-y-4'>
              <h4 className='text-[#1a1a1a] text-2xl font-normal'>Start teaching</h4>
              <p className='text-[#666666] text-base leading-relaxed max-w-2xl'>
                Once approved, you'll be visible to students worldwide. Accept bookings, 
                conduct lessons, and start making an impact while earning.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeachWithUs;