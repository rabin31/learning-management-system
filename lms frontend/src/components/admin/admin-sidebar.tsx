"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  Settings, 
  LogOut,
  PlusCircle,
  ChevronDown,
  ArrowBigLeft,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  ScanBarcode,
  TrendingUp,
  GraduationCap
} from "lucide-react"

interface SidebarItem {
  title: string
  href: string
  icon: React.ReactNode
  submenu?: { title: string; href: string }[]
}

export function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null)
  const [isCollapsed, setIsCollapsed] = useState(false)

  const sidebarItems: SidebarItem[] = [
    {
      title: "Go Back",
      href: "/",
      icon: <ArrowBigLeft className="h-5 w-5" />,
    },
    {
      title: "Dashboard",
      href: "/admin/dashboard",
      icon: <LayoutDashboard className="h-5 w-5" />,
    },
    {
      title: "Users",
      href: "/admin/users",
      icon: <Users className="h-5 w-5" />,
    },
    {
      title: "Courses",
      href: "/admin/courses",
      icon: <BookOpen className="h-5 w-5" />,
    },
    {
      title: "Progress",
      href: "/admin/progress",
      icon: <GraduationCap className="h-5 w-5" />,
    },
    {
      title: "Earnings",
      href: "/admin/revenue",
      icon: <TrendingUp className="h-5 w-5" />,
    },
    {
      title: "Settings",
      href: "/admin/settings",
      icon: <Settings className="h-5 w-5" />,
    }
  ]

  const isActive = (href: string) => {
    return pathname === href || pathname?.startsWith(`Rs.{href}/`)
  }

  const toggleSubmenu = (title: string) => {
    setOpenSubmenu(openSubmenu === title ? null : title)
  }

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed)
  }

  const handleLogout = () => {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_data')
    router.push('/')
  }

  const cn = (...classes: (string | boolean | undefined)[]) => {
    return classes.filter(Boolean).join(' ')
  }

   //procted
      const [userName, setUserName] = useState("")
      const [userAvatar, setUserAvatar] = useState("")
    
      useEffect(() => {
      const token = localStorage.getItem('admin_token')
      const userDataStr = localStorage.getItem('admin_data')
      
      if (!token) {
        router.push('/login/admin')
        return
      }
      
      if (userDataStr) {
        try {
          const userData = JSON.parse(userDataStr)
          console.log('admin data:', userData) // Debug
          
          setUserName(userData.name || "admin")
          
          // Set avatar
          if (userData.profilePicture) {
            // Construct the correct URL
            // If profilePicture is "profile-WhatsApp Image 2025-11-25 at 7.30.36 PM.jpeg"
            // The URL should be: http://localhost:5000/storage/profile/[filename]
            const filename = userData.profilePicture;
            console.log('Profile picture filename:', filename); // Debug
            
            // URL encode the filename to handle spaces
            const encodedFilename = encodeURIComponent(filename);
            const avatarUrl = `http://localhost:3000/storage/profile/${encodedFilename}`;
            console.log('Avatar URL:', avatarUrl); // Debug
            
          setUserAvatar(avatarUrl);
          }
        } catch (error) {
          console.error('Error:', error);
        }
      }
    }, [router])
    
      // If no user data yet, show loading
      if (!userName) {
        return (
          <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FD7623]"></div>
          </div>
        )
      }

  return (
    <>
      {/* Collapsed Sidebar (Mini Version) */}
      {isCollapsed && (
        <div className="hidden sticky border-r bg-[#FD7623] md:flex flex-col w-16 h-screen">
          {/* Toggle Button */}
          <button
            onClick={toggleSidebar}
            className="p-4 text-white hover:bg-orange-600 transition-colors"
            aria-label="Expand sidebar"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Collapsed Menu Items */}
          <div className="flex-1 flex flex-col items-center py-4 space-y-4">
            {sidebarItems.map((item) => (
              <Link key={item.title} href={item.href} title={item.title}>
                <div className={cn(
                  "p-3 rounded-lg hover:bg-orange-600 transition-colors text-white",
                  isActive(item.href) && "bg-orange-700"
                )}>
                  {item.icon}
                </div>
              </Link>
            ))}
          </div>

          {/* Collapsed Logout Icon */}
          <div className="flex flex-col items-center py-4">
            <button
              onClick={handleLogout}
              className="p-3 rounded-lg hover:bg-orange-600 transition-colors text-white"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Expanded Sidebar */}
      {!isCollapsed && (
        <div className="hidden sticky border-r bg-[#FD7623] md:block w-64 overflow-y-auto h-screen">
          <div className="flex flex-col h-full">
            {/* Header with Toggle Button */}
            <div className="p-6 border-b border-orange-400 flex justify-between items-center">
              <div>
                <img src="/logo1.png" alt="lern logo" className='h-8 w-full' />
                <p className="text-sm text-orange-100 mt-1">admin Panel</p>
              </div>
              <button
                onClick={toggleSidebar}
                className="p-2 text-white hover:bg-orange-600 rounded-lg transition-colors"
                aria-label="Collapse sidebar"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            </div>

            {/* Navigation Items */}
            <div className="flex-1 flex flex-col gap-1 p-4">
              {sidebarItems.map((item) => (
                <div key={item.title}>
                  {item.submenu ? (
                    <div>
                      <button
                        onClick={() => toggleSubmenu(item.title)}
                        className={cn(
                          "w-full flex items-center justify-between p-3 rounded-lg text-left hover:bg-orange-600 transition-colors font-medium text-white",
                          (isActive(item.href) || openSubmenu === item.title) && "bg-orange-700"
                        )}
                      >
                        <div className="flex items-center">
                          {item.icon}
                          <span className="ml-3 text-white">{item.title}</span>
                        </div>
                        <ChevronDown
                          className={cn("h-4 w-4 text-white transition-transform", openSubmenu === item.title && "rotate-180")}
                        />
                      </button>
                      {openSubmenu === item.title && (
                        <div className="pl-11 pt-1 space-y-1">
                          {item.submenu.map((subitem) => (
                            <Link key={subitem.href} href={subitem.href}>
                              <div
                                className={cn(
                                  "w-full flex items-center p-2 rounded-md text-sm hover:bg-orange-600 transition-colors font-normal text-white",
                                  isActive(subitem.href) && "bg-orange-700"
                                )}
                              >
                                <span>{subitem.title}</span>
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link href={item.href}>
                      <div
                        className={cn(
                          "w-full flex items-center p-3 rounded-lg hover:bg-orange-600 transition-colors font-medium text-white",
                          isActive(item.href) && "bg-orange-700"
                        )}
                      >
                        {item.icon}
                        <span className="ml-3">{item.title}</span>
                      </div>
                    </Link>
                  )}
                </div>
              ))}
            </div>

            {/* Logout Button - Bottom */}
            <div className="p-4 border-t border-orange-400">
              <button
                onClick={handleLogout}
                className={cn(
                  "w-full flex items-center p-3 rounded-lg hover:bg-orange-600 transition-colors font-medium text-white"
                )}
              >
                <LogOut className="h-5 w-5" />
                <span className="ml-3">Logout</span>
              </button>
            </div>

            <div className="p-4 border-t border-orange-400">
              <button
                className={cn(
                  "w-full flex items-center p-3 gap-2 rounded-lg hover:bg-orange-600 transition-colors font-medium text-white"
                )}
              >
                <img src={userAvatar || "https://static.vecteezy.com/system/resources/thumbnails/009/292/244/small/default-avatar-icon-of-social-media-user-vector.jpg"} alt="username" className="h-10 w-10 object-cover rounded-full" />
                <span className="ml-3">{userName}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Sidebar Toggle Button */}
      <div className="md:hidden fixed bottom-4 right-4 z-50">
        <button
          onClick={toggleSidebar}
          className="p-4 rounded-full bg-[#FD7623] text-white shadow-lg hover:bg-[#fd6c23] transition-colors"
          aria-label={isCollapsed ? "Show sidebar" : "Hide sidebar"}
        >
          {isCollapsed ? <Menu className="h-6 w-6" /> : <X className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Sidebar Overlay */}
      {!isCollapsed && (
        <div className="md:hidden fixed inset-0 z-40">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={toggleSidebar}
          />
          
          {/* Mobile Sidebar */}
          <div className="absolute left-0 top-0 w-64 h-full bg-[#FD7623] overflow-y-auto">
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="p-6 border-b border-orange-400 flex justify-between items-center">
                <div>
                  <h1 className="text-2xl font-bold text-white">Learn-ing</h1>
                  <p className="text-sm text-orange-100 mt-1">admin Panel</p>
                </div>
                <button
                  onClick={toggleSidebar}
                  className="p-2 text-white hover:bg-orange-600 rounded-lg transition-colors"
                  aria-label="Close sidebar"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Navigation Items */}
              <div className="flex-1 flex flex-col gap-1 p-4">
                {sidebarItems.map((item) => (
                  <div key={item.title}>
                    {item.submenu ? (
                      <div>
                        <button
                          onClick={() => toggleSubmenu(item.title)}
                          className={cn(
                            "w-full flex items-center justify-between p-3 rounded-lg text-left hover:bg-orange-600 transition-colors font-medium text-white",
                            (isActive(item.href) || openSubmenu === item.title) && "bg-orange-700"
                          )}
                        >
                          <div className="flex items-center">
                            {item.icon}
                            <span className="ml-3 text-white">{item.title}</span>
                          </div>
                          <ChevronDown
                            className={cn("h-4 w-4 text-white transition-transform", openSubmenu === item.title && "rotate-180")}
                          />
                        </button>
                        {openSubmenu === item.title && (
                          <div className="pl-11 pt-1 space-y-1">
                            {item.submenu.map((subitem) => (
                              <Link key={subitem.href} href={subitem.href} onClick={toggleSidebar}>
                                <div
                                  className={cn(
                                    "w-full flex items-center p-2 rounded-md text-sm hover:bg-orange-600 transition-colors font-normal text-white",
                                    isActive(subitem.href) && "bg-orange-700"
                                  )}
                                >
                                  <span>{subitem.title}</span>
                                </div>
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <Link href={item.href} onClick={toggleSidebar}>
                        <div
                          className={cn(
                            "w-full flex items-center p-3 rounded-lg hover:bg-orange-600 transition-colors font-medium text-white",
                            isActive(item.href) && "bg-orange-700"
                          )}
                        >
                          {item.icon}
                          <span className="ml-3">{item.title}</span>
                        </div>
                      </Link>
                    )}
                  </div>
                ))}
              </div>

              {/* Logout Button - Bottom */}
              <div className="p-4 border-t border-orange-400">
                <button
                  onClick={() => {
                    handleLogout()
                    toggleSidebar()
                  }}
                  className={cn(
                    "w-full flex items-center p-3 rounded-lg hover:bg-orange-600 transition-colors font-medium text-white"
                  )}
                >
                  <LogOut className="h-5 w-5" />
                  <span className="ml-3">Logout</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}