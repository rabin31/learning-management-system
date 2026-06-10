"use client"

import type { ReactNode } from "react"
import { InstructorSidebar } from "@/components/instructor/instructor-sidebar"

interface UserLayoutProps {
  children: ReactNode
}

export default function UserLayout({ children }: UserLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        <div className="sticky top-0 h-screen">
          <InstructorSidebar />
        </div>
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  )
}