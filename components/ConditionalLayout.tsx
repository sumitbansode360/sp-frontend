"use client";

import { usePathname } from "next/navigation";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { Navbar } from "./navbar";

export default function ConditionalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const hideSidebar =
    pathname === "/" ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password");

  if (hideSidebar) {
    return <>{children}</>;
  }

  return (
  <SidebarProvider>
    <div className="flex min-h-screen w-full min-w-0 max-w-full overflow-hidden">
      {/* Sidebar */}
      <AppSidebar />

      {/* Main Content */}
      <main className="flex min-w-0 flex-1 flex-col overflow-x-hidden bg-gray-50">

        {/* Navbar */}
        <div className="shrink-0 border-b bg-white px-4 py-2">
          <Navbar />
        </div>

        {/* Page Content */}
        <div className="min-w-0 flex-1 overflow-x-hidden p-4">
          {children}
        </div>

      </main>
    </div>
  </SidebarProvider>
);
}
