'use client';
import { usePathname } from "next/navigation";
import Footer from "./Footer";

export default function ClientFooterWrapper() {
  const pathname = usePathname();
  const hideFooter = pathname === "/register/user" || pathname === "/register/instructor" || pathname.startsWith("/user") || pathname.startsWith("/instructor") || pathname.startsWith("/admin") || pathname === "/login/user" || pathname === "/login/instructor" || pathname === "/login/admin";
  return !hideFooter ? <Footer /> : null;
}
