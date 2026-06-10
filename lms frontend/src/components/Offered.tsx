'use client';
import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, BookOpen, Users, Clock, Video, Loader2, AlertCircle } from 'lucide-react';

interface Lesson {
  _id: string
  title: string
  duration: number
  order: number
}

interface Course {
  _id: string
  title: string
  description: string
  price: number
  category: string
  thumbnail: string
  instructor: {
    _id: string
    name: string
    email: string
  }
  lessons: Lesson[]
  createdAt: string
}

const CoursesOffered = () => {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('All Courses');
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -200, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 200, behavior: 'smooth' });
    }
  };

  // Fetch courses from API
  useEffect(() => {
    fetchAllCourses();
  }, []);

  const fetchAllCourses = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/course');
      if (response.ok) {
        const data = await response.json();
        setCourses(data || []);
      }
    } catch (err) {
      console.error('Error fetching courses:', err);
      setError('Failed to load courses');
    } finally {
      setIsLoading(false);
    }
  };

  // Get unique categories from API data
  const tabs = ['All Courses', ...new Set(courses.map(course => course.category))];

  const filteredCourses = activeTab === 'All Courses' 
    ? courses 
    : courses.filter(course => course.category === activeTab);

  const handleViewDetails = (courseId: string) => {
    router.push(`/courses/${courseId}`);
  };

  const formatPrice = (price: number) => {
    return price === 0 ? 'Free' : `Rs. ${price}`;
  };

  const calculateTotalDuration = (lessons: Lesson[]) => {
    return lessons.reduce((total, lesson) => total + (lesson.duration || 0), 0);
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-orange-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading courses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-12 sm:py-16 md:py-20 lg:py-28 px-4 sm:px-6 md:px-8 lg:px-14">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl sm:text-4xl text-black font-bold text-center mb-3">Courses Offered.</h1>
        <p className="text-center text-sm sm:text-base text-[#505050] mb-8 max-w-2xl mx-auto px-4">
          Choose from our industry-leading courses designed by experts and loved by students worldwide
        </p>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-center text-red-600 text-sm">
            <AlertCircle className="h-4 w-4 inline mr-2" />
            {error}
          </div>
        )}

        {/* Top Arrow Buttons */}
        <div className="relative flex items-center justify-center mb-8 sm:mb-12">
          <button
            onClick={scrollLeft}
            className="absolute left-0 z-10 p-2 bg-white border border-gray-300 rounded-full hover:bg-gray-100 transition-colors shadow-md"
          >
            <ChevronLeft className="w-5 h-5 text-gray-700" />
          </button>

          <div 
            ref={scrollContainerRef}
            className="flex overflow-x-auto gap-2 sm:gap-3 mx-12 scrollbar-hide scroll-smooth"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 sm:px-4 md:px-6 py-2 sm:py-3 rounded text-sm sm:text-base font-medium transition-all whitespace-nowrap flex-shrink-0 ${
                  activeTab === tab
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'bg-white text-gray-700 border border-gray-300 hover:border-gray-400'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            onClick={scrollRight}
            className="absolute right-0 z-10 p-2 bg-white border border-gray-300 rounded-full hover:bg-gray-100 transition-colors shadow-md"
          >
            <ChevronRight className="w-5 h-5 text-gray-700" />
          </button>
        </div>

        {/* Courses Grid */}
        {filteredCourses.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No courses found</h3>
            <p className="text-gray-600 text-sm">No courses available in this category</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredCourses.map((course) => {
              const totalDuration = calculateTotalDuration(course.lessons || []);
              
              return (
                <div key={course._id} className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative">
                    {course.thumbnail ? (
                      <img
                        src={`http://localhost:3000${course.thumbnail}`}
                        alt={course.title}
                        className="w-full h-48 object-cover"
                        onError={(e) => {
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=400&h=250&fit=crop';
                        }}
                      />
                    ) : (
                      <div className="w-full h-48 flex items-center justify-center bg-gray-100">
                        <BookOpen className="h-16 w-16 text-gray-300" />
                      </div>
                    )}
                    
                    <div className="absolute top-3 right-3">
                      <span className={`px-2 py-1 rounded text-xs font-semibold border ${
                        course.price === 0 
                          ? 'bg-white text-green-600 border-green-300' 
                          : 'bg-white text-orange-500 border-orange-300'
                      }`}>
                        {formatPrice(course.price)}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5">
                    <div className="flex gap-2 mb-3 flex-wrap">
                      <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-black border border-gray-300 rounded">
                        {course.category}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl text-black font-semibold mb-2 line-clamp-1">
                      {course.title}
                    </h3>

                    <div className="flex items-center gap-2 mb-3">
                      <Users className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-[#505050]">
                        {course.instructor?.name || 'Expert Instructor'}
                      </span>
                    </div>

                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {course.description}
                    </p>

                    <div className="flex items-center gap-4 mb-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Video className="h-4 w-4" />
                        <span>{course.lessons?.length || 0} lessons</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>{formatDuration(totalDuration)}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleViewDetails(course._id)}
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2.5 sm:py-3 rounded-lg text-sm sm:text-base font-medium transition-colors"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CoursesOffered;