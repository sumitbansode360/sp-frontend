"use client";

import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e6f1fc] via-[#eef6fe] to-[#dcebfd] p-4 sm:p-6 space-y-6">
      {/* Header Section */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#071d3a]">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome back to Sales Person Management
          </p>
        </div>

        {/* Date Pill */}
        <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-xs">
          <svg
            className="h-4 w-4 text-slate-500"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>
            Today,{" "}
            {new Date().toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </div>
      </div>

      {/* Greeting Status Pill */}
      <div className="inline-flex items-center gap-2.5 rounded-full border border-slate-200/80 bg-white px-4 py-1.5 text-sm text-slate-700 shadow-xs">
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
        <span>
          Hello,{" "}
          <strong className="font-semibold text-[#071d3a]">
            {user?.username || "admin"}
          </strong>
        </span>
        {user?.groups && user.groups.length > 0 && (
          <>
            <span className="text-slate-300">&bull;</span>
            <span className="text-slate-600">
              Role: {user.groups[0]}
            </span>
          </>
        )}
      </div>

      {/* KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Total Sales Persons */}
        <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-xs transition hover:shadow-md">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">
                  Total Sales Persons
                </p>
                <p className="mt-2 text-2xl font-extrabold text-[#071d3a]">
                  142
                </p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e8f1fc] text-[#0052cc]">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
            </div>
            <div className="mt-2 flex items-end justify-between">
              <p className="text-xs font-medium text-emerald-600">
                +12% this month
              </p>
              {/* Mini Trend Sparkline */}
              <svg className="h-6 w-20 text-[#0052cc]" viewBox="0 0 80 24" fill="none">
                <path
                  d="M2 20 L18 14 L34 18 L52 8 L66 11 L78 3"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Active Branches */}
        <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-xs transition hover:shadow-md">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">
                  Active Branches
                </p>
                <p className="mt-2 text-2xl font-extrabold text-[#071d3a]">
                  18 Branches
                </p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e8f1fc] text-[#0052cc]">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
                  <path d="M9 22v-4h6v4" />
                  <path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
                </svg>
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-500">98% operational</p>
          </CardContent>
        </Card>

        {/* Card 3: Total Branches */}
        <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-xs transition hover:shadow-md">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">
                  Total Branches
                </p>
                <p className="mt-2 text-2xl font-extrabold text-[#071d3a]">24</p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e8f1fc] text-[#0052cc]">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path d="M3 21h18" />
                  <path d="M5 21V7l8-4v18" />
                  <path d="M19 21V11l-6-4" />
                </svg>
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-500">Across 4 regions</p>
          </CardContent>
        </Card>

        {/* Card 4: System Activity */}
        <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-xs transition hover:shadow-md">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">
                  System Activity
                </p>
                <p className="mt-2 text-2xl font-extrabold text-[#071d3a]">
                  99.9% Normal
                </p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e8f1fc] text-[#0052cc]">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-500">Last sync: 5 mins ago</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid: User Profile & Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* User Profile Card */}
        <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:col-span-6">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3.5">
              {/* User Initials Avatar with Verified Check */}
              <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[#e8f1fc] text-base font-bold text-[#071d3a]">
                {(
                  (user?.first_name?.[0] || "") + (user?.last_name?.[0] || "") ||
                  user?.username?.slice(0, 2) ||
                  "AD"
                ).toUpperCase()}
                <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#0052cc] text-[10px] text-white ring-2 ring-white">
                  ✓
                </span>
              </div>
              <div>
                <CardTitle className="text-lg font-bold text-[#071d3a]">
                  User Profile
                </CardTitle>
                <p className="text-xs text-slate-500">
                  {user?.first_name || user?.last_name
                    ? `${user?.first_name || ""} ${user?.last_name || ""}`.trim()
                    : user?.username || "Admin User"}
                </p>
              </div>
            </div>
            {user?.groups?.[0] && (
              <Badge className="rounded-full bg-[#e8f1fc] px-3 py-1 text-xs font-semibold text-[#0052cc]">
                {user.groups[0]}
              </Badge>
            )}
          </CardHeader>

          <CardContent className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <svg className="mt-0.5 h-4 w-4 text-slate-400" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20a8 8 0 0 1 16 0" />
              </svg>
              <div>
                <p className="text-xs font-medium text-slate-500">Name</p>
                <p className="mt-0.5 text-sm font-semibold text-[#071d3a]">
                  {user?.first_name || user?.last_name
                    ? `${user?.first_name || ""} ${user?.last_name || ""}`.trim()
                    : "Not provided"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <svg className="mt-0.5 h-4 w-4 text-slate-400" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="4" />
                <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
              </svg>
              <div>
                <p className="text-xs font-medium text-slate-500">Username</p>
                <p className="mt-0.5 text-sm font-semibold text-[#071d3a]">
                  {user?.username || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 sm:col-span-2">
              <svg className="mt-0.5 h-4 w-4 text-slate-400" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-10 6L2 7" />
              </svg>
              <div>
                <p className="text-xs font-medium text-slate-500">Email</p>
                <p className="mt-0.5 text-sm font-semibold text-[#071d3a]">
                  {user?.email || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 sm:col-span-2">
              <svg className="mt-0.5 h-4 w-4 text-slate-400" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
              </svg>
              <div>
                <p className="text-xs font-medium text-slate-500">Roles</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {user?.groups && user.groups.length > 0 ? (
                    user.groups.map((group) => (
                      <Badge
                        key={group}
                        variant="secondary"
                        className="rounded-full border border-[#0052cc]/15 bg-[#eef4fc] px-3 py-0.5 text-xs font-semibold text-[#0052cc]"
                      >
                        {group}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-slate-400">
                      No roles assigned
                    </span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions Card */}
        <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:col-span-6">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg font-bold text-[#071d3a]">
              <svg className="h-5 w-5 text-[#0052cc]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
              Quick Actions
            </CardTitle>
            <p className="text-xs text-slate-500">
              Use the sidebar or quick links below to manage your organization
            </p>
          </CardHeader>

          <CardContent className="space-y-3 p-6 pt-2">
            {/* Branch Master */}
            <Link
              href="/branches"
              className="group flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 transition hover:border-[#0052cc]/40 hover:bg-[#eef4fc]/60"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e8f1fc] text-[#0052cc]">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
                  <path d="M9 22v-4h6v4" />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#071d3a] group-hover:text-[#0052cc]">
                  Branch Master
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  View, search, and manage corporate branches across regions
                </p>
                <span className="mt-1.5 inline-block text-xs font-semibold text-[#0052cc]">
                  Go to Branches &rarr;
                </span>
              </div>
            </Link>

            {/* Sales Person Master */}
            <Link
              href="/sales-person-master"
              className="group flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 transition hover:border-[#0052cc]/40 hover:bg-[#eef4fc]/60"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e8f1fc] text-[#0052cc]">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#071d3a] group-hover:text-[#0052cc]">
                  Sales Person Master
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Manage salespersons, view performance, and assign territories
                </p>
                <span className="mt-1.5 inline-block text-xs font-semibold text-[#0052cc]">
                  Manage Salespersons &rarr;
                </span>
              </div>
            </Link>

            {/* View Reports */}
            <Link
              href="/reports"
              className="group flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 transition hover:border-[#0052cc]/40 hover:bg-[#eef4fc]/60"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e8f1fc] text-[#0052cc]">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <line x1="18" y1="20" x2="18" y2="10" />
                  <line x1="12" y1="20" x2="12" y2="4" />
                  <line x1="6" y1="20" x2="6" y2="14" />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#071d3a] group-hover:text-[#0052cc]">
                  View Reports
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Generate performance analytics and audits
                </p>
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}