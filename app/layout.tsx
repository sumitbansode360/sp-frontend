import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Toaster } from "@/components/ui/sonner";
import ConditionalLayout from "@/components/ConditionalLayout";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sales Person Management",
  description: "Sales Person Management System",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
  <html
    lang="en"
    className={`${geistSans.variable} ${geistMono.variable} h-full antialiased overflow-x-hidden`}
  >
    <body className="flex min-h-full w-full min-w-0 flex-col overflow-x-hidden">
      <AuthProvider>
        <ProtectedRoute>
          <div className="flex w-full min-w-0 flex-1 flex-col overflow-x-hidden">
            <ConditionalLayout>
              {children}
            </ConditionalLayout>
          </div>
        </ProtectedRoute>

        <Toaster />
      </AuthProvider>
    </body>
  </html>
);
}
