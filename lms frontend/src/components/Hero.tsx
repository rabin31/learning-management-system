import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import Link from 'next/link';

const Hero = () => {
  const progressOptions = [
  { id: 1, text: "200+ Active Learners", completed: true },
  { id: 2, text: "15+ Qualified Instructors", completed: true },
  { id: 3, text: "Your Progress: 65%", completed: false },
  { id: 4, text: "Next Goal: 75%", completed: false },
]

  const topUsers = [
    { name: "Rabin Thapa", points: 48413, img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" },
    { name: "Ramit Thapa", points: 48413, img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=761&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"  },
    { name: "Samir Thapa", points: 48413, img: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=880&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"  }
  ];

  return (
    <div className='w-full bg-white min-h-screen'>
      {/* Hero Section */}
      <div className='relative w-full flex flex-col justify-center items-center px-4 py-20 md:py-30'>
        {/* Main Heading */}
        <div className='relative mb-6'>
          <h1 className='text-black text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-center max-w-4xl leading-tight font-normal'>
            Unlock <span className='relative inline-block mx-2 md:mx-4'>
              <span className='relative z-10'>Abilities</span>
              <img 
                src="/text_bg.png" 
                alt="" 
                className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-auto min-w-[120%] z-0 pointer-events-none select-none'
              />
            </span> Learning
            <br />Through Global Connections
          </h1>
        </div>

        {/* Subtitle */}
        <p className='text-center max-w-2xl text-sm sm:text-base text-[#505050] mb-8 px-4'>
          Connect with experienced instructors, track your course progress at a glance, and experience a clean, intuitive interface that makes learning seamless.
        </p>

        {/* CTA Button */}
        <Link href="/courses">
        <button className='group pl-6 pr-1 py-1 bg-[#414141] flex items-center justify-center rounded-full gap-3 hover:bg-[#2a2a2a] transition-all duration-300 shadow-lg hover:shadow-xl'>
          <span className='text-white text-sm font-medium'>Start Learning</span>
          <span className='h-10 w-10 bg-[#FD7623] rounded-full flex items-center justify-center group-hover:bg-[#ff8534] transition-colors'>
            <ArrowRight className='w-5 h-5 text-white group-hover:translate-x-1 transition-transform' />
          </span>
        </button>
        </Link>
      </div>

      {/* Content Grid - Positioned to show 50% initially */}
      <div className='max-w-7xl mx-auto px-4 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-6'>
        {/* Daily Language Challenges */}
       <div className='bg-gradient-to-br from-[#FF8C42] to-[#FD7623] rounded-xl p-5 shadow-lg lg:col-span-3'>
  <div className='mb-4'>
    <h3 className='text-white text-lg font-medium mb-2'>Your Learning Progress</h3>
    <div className='flex justify-between items-center'>
      <span className='text-white text-xs opacity-90'>Track 03/12</span>
      <span className='text-white text-xs opacity-90'>65%</span>
    </div>
  </div>

  <div className='bg-white rounded-xl px-4 py-8'>
    <p className='text-black font-medium mb-3 text-xs'>Platform Stats</p>
    
    <div className='space-y-2'>
      {progressOptions.map((option) => (
        <div
          key={option.id}
          className={`w-full text-left px-3 py-2 rounded-lg border-2 text-xs ${
            option.completed
              ? 'border-[#FD7623] bg-[#FFF5F0]'
              : 'border-gray-200 bg-white'
          }`}
        >
          <div className='flex items-center justify-between'>
            <span className='text-gray-700'>{option.text}</span>
            {option.completed && (
              <div className='w-4 h-4 rounded-full bg-[#FD7623] flex items-center justify-center'>
                <Check className='w-2.5 h-2.5 text-white' />
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  </div>
</div>

        {/* Center Image */}
        <div className='bg-white rounded-xl overflow-hidden shadow-lg lg:col-span-6 min-h-[300px] sm:min-h-[400px]'>
          <img 
            src="/hero.avif" 
            alt="Language learning community" 
            className='w-full h-full object-cover'
          />
        </div>

        {/* Right Sidebar */}
        <div className='space-y-6 lg:col-span-3'>
          {/* Top Users */}
          <div className='bg-[#414141] rounded-xl p-5 shadow-lg'>
            <h3 className='text-white text-lg font-medium mb-3'>Top Instructors This Week</h3>
            <div className='space-y-2'>
              {topUsers.map((user, index) => (
                <div key={index} className='flex items-center justify-between p-2.5 bg-[#525252] rounded-xl'>
                  <div className='flex items-center gap-2.5'>
                  <img
                    key={user.name}
                    src={user.img}
                    alt={user.name}
                    className='w-10 h-10 rounded-full border-2 border-white object-cover'
                  />
                    <span className='text-white text-xs font-medium'>{user.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Section */}
          <div className='bg-gradient-to-br from-[#FF8C42] to-[#FD7623] rounded-xl p-5 shadow-lg'>
            <h3 className='text-white text-base font-medium mb-3'>Recommended by 10k+ Learners</h3>
            <div className='flex items-center justify-center -space-x-3'>
              {topUsers.map((i) => (
                <div key={i.name}>
                  <img
                    src={i.img}
                    alt={i.name}
                    className='w-10 h-10 rounded-full border-2 border-white object-cover'
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;