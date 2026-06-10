'use client';
import React from 'react'
import { Facebook, Twitter, Instagram, Youtube } from 'lucide-react'

const FooterWithNewsletter = () => {
  return (
    <>
      {/* Footer */}
      <footer className="bg-white border-t border-gray-200">

      <div className='w-full h-auto px-4 sm:px-6 md:px-8 py-6 sm:py-8'>
        <div className='min-h-[40vh] w-full bg-[#FCF1EC] rounded-2xl flex flex-col md:flex-row justify-between items-center px-6 sm:px-8 md:px-16 py-8 md:py-0 gap-6 sm:gap-8'>
          {/* Left Content */}
          <div className="text-center md:text-left">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 text-black">
              Join 5000+ Learners
            </h2>
            <p className="text-sm sm:text-base text-gray-600">
              Stay updated with the latest insights and resources.
            </p>
          </div>

          {/* Right Content - Email Form */}
          <div className="w-full md:w-auto">
            <div className="flex flex-col sm:flex-row gap-3 mb-3">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 sm:min-w-80 px-4 py-3 rounded-lg border bg-[#FFFFFF] border-gray-300 text-[#414141] focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm sm:text-base"
              />
              <button className="px-6 sm:px-8 py-3 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg transition-colors whitespace-nowrap text-sm sm:text-base">
                Subscribe
              </button>
            </div>
            <p className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
              We respect your privacy. Read our{' '}
              <a href="#" className="text-orange-500 hover:text-orange-600 underline">
                policy
              </a>{' '}
              for details.
            </p>
          </div>
        </div>
      </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6">
          {/* Main Footer Content */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mb-8 sm:mb-12 relative">
            {/* Brand Section */}
            <div className="sm:col-span-2 md:col-span-1">
              <img 
                src="./logo.png" 
                alt="" 
                className='object-contain justify-start items-center w-full max-w-24 flex mb-3' 
              />
              <p className="text-sm text-gray-600">
                Explore new skills. Elevate your learning. Unlock your potential.
              </p>
            </div>

            {/* Explore Section */}
            <div>
              <h3 className="font-semibold mb-4 text-black">Explore</h3>
              <ul className="space-y-2.5">
                <li>
                  <a href="#" className="text-sm text-gray-600 hover:text-gray-900">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-gray-600 hover:text-gray-900">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-gray-600 hover:text-gray-900">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-gray-600 hover:text-gray-900">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-gray-600 hover:text-gray-900">
                    Testimonials
                  </a>
                </li>
              </ul>
            </div>

            {/* Company Section */}
            <div>
              <h3 className="font-semibold mb-4 text-black">Company</h3>
              <ul className="space-y-2.5">
                <li>
                  <a href="#" className="text-sm text-gray-600 hover:text-gray-900">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-gray-600 hover:text-gray-900">
                    Careers
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-gray-600 hover:text-gray-900">
                    Partnerships
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-gray-600 hover:text-gray-900">
                    Press & Media
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-gray-600 hover:text-gray-900">
                    Affiliate Program
                  </a>
                </li>
              </ul>
            </div>

            {/* Social Icons */}
            <div className="flex gap-4 sm:col-span-2 md:col-span-1 md:absolute md:right-0 md:top-0">
              <a href="#" className="text-gray-600 hover:text-gray-900">
                <Facebook size={20} />
              </a>
              <a href="#" className="text-gray-600 hover:text-gray-900">
                <Twitter size={20} />
              </a>
              <a href="#" className="text-gray-600 hover:text-gray-900">
                <Instagram size={20} />
              </a>
            </div>
          </div>

          {/* Bottom Footer */}
          <div className="pt-6 sm:pt-8 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
            {/* Links */}
            <div className="flex flex-wrap justify-center md:justify-start gap-4 sm:gap-6">
              <a href="#" className="text-xs sm:text-sm text-gray-600 hover:text-gray-900">
                Terms of service
              </a>
              <a href="#" className="text-xs sm:text-sm text-gray-600 hover:text-gray-900">
                Privacy policy
              </a>
              <a href="#" className="text-xs sm:text-sm text-gray-600 hover:text-gray-900">
                Cookies settings
              </a>
            </div>

            {/* Copyright */}
            <p className="text-xs sm:text-sm text-gray-600 text-center md:text-left md:ml-auto">
              © 2025 Your Learn-ing Platform. All Rights Reserved
            </p>
          </div>
        </div>
      </footer>
    </>
  )
}

export default FooterWithNewsletter