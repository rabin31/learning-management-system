"use client"

import { Search } from 'lucide-react'

interface NavbarProps {
  instructorName: string;
  instructorAvatar: string;
}

export default function Navbar({ instructorName, instructorAvatar }: NavbarProps) {
  return (
    <nav className="bg-white px-4 sm:px-6 py-5 sticky top-0 z-50 shadow-sm">
      <div className="flex flex-col sm:flex-row items-center justify-between max-w-7xl mx-auto gap-4 sm:gap-6">
        <div className="flex items-center gap-3 w-full sm:flex-1 sm:max-w-2xl">
          <div className="flex items-center flex-1 bg-gray-50 rounded-full px-4 sm:px-5 py-2.5 sm:py-3 border border-gray-200 focus-within:border-orange-300 transition-all">
            <Search className="text-gray-400 mr-3 flex-shrink-0" size={16} aria-hidden="true" />
            <input 
              type="search" 
              placeholder="Search courses..."
              className="flex-1 outline-none text-gray-700 text-sm bg-transparent placeholder:text-gray-400 min-w-0"
              aria-label="Search courses"
            />
          </div>
        </div>
        
        <button 
          className="flex items-center gap-3 hover:bg-gray-50 transition-all px-4 py-2 rounded-full w-full sm:w-auto justify-center sm:justify-start"
          aria-label="Profile"
        >
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-400 to-orange-500 overflow-hidden flex-shrink-0">
            <img 
              src={instructorAvatar}
              alt={instructorName}
              className="w-full h-full object-cover"
            />
          </div>
          <span className="font-medium text-gray-900 text-sm">{instructorName}</span>
        </button>
      </div>
    </nav>
  )
}