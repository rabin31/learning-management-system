"use client"

import type { ReactNode } from "react"
import { UserSidebar } from "../../components/user/user-sidebar"

interface UserLayoutProps {
  children: ReactNode
}

export default function UserLayout({ children }: UserLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        <div className="sticky top-0 h-screen">
          <UserSidebar />
        </div>
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  )
}