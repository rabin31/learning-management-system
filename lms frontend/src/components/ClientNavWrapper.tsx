'use client';
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";

export default function ClientNavWrapper() {
  const pathname = usePathname();
  const hideNav = pathname === "/register/user" || pathname === "/register/instructor" || pathname.startsWith("/user") || pathname.startsWith("/instructor") || pathname.startsWith("/admin") || pathname === "/login/user" || pathname === "/login/instructor" || pathname === "/login/admin";
  return !hideNav ? <Navbar /> : null;
}
