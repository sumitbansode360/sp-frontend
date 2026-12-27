"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { User, Lock, LogIn, ShieldCheck, Users } from "lucide-react";


export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await login(username, password);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

      return (
    <div className="relative min-h-screen w-full overflow-x-hidden flex items-center justify-center p-4 sm:p-6 md:p-10 font-sans">
      {/* Full-screen layered SVG Backdrop (no silhouettes) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none fixed inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="bgSky" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#eef6ff" />
            <stop offset="48%" stopColor="#e1effd" />
            <stop offset="100%" stopColor="#d6e8fb" />
          </linearGradient>

          <radialGradient id="ambientGlow" cx="24%" cy="32%" r="55%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#d6e8fb" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="rightCurve" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#f4f9ff" stopOpacity="0.68" />
          </linearGradient>

          <linearGradient id="cityBack" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8bb8e8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#cfe4fa" stopOpacity="0.05" />
          </linearGradient>

          <linearGradient id="cityFront" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#6aa3dc" stopOpacity="0.36" />
            <stop offset="100%" stopColor="#b5d5f5" stopOpacity="0.08" />
          </linearGradient>

          <linearGradient id="waveMid" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4d94e8" stopOpacity="0.38" />
            <stop offset="50%" stopColor="#75b2f5" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#2b75db" stopOpacity="0.36" />
          </linearGradient>

          <linearGradient id="waveFront" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0047b3" />
            <stop offset="50%" stopColor="#005ce6" />
            <stop offset="100%" stopColor="#0066ff" />
          </linearGradient>
        </defs>

        {/* Atmospheric sky-blue base + soft radial highlight */}
        <rect width="1440" height="900" fill="url(#bgSky)" />
        <rect width="1440" height="900" fill="url(#ambientGlow)" />

        {/* Sweeping white curved backdrop framing the right login card */}
        <path
          d="M745,0 L1440,0 L1440,900 L585,900 C705,620 795,310 745,0 Z"
          fill="url(#rightCurve)"
        />
        <path
          d="M825,0 L1440,0 L1440,900 L690,900 C795,630 865,320 825,0 Z"
          fill="#ffffff"
          fillOpacity="0.45"
        />

        {/* Delicate translucent dot-matrix grid in top-right corner */}
        <g fill="#5b9bd5" fillOpacity="0.25">
          {Array.from({ length: 5 }).map((_, row) =>
            Array.from({ length: 7 }).map((__, col) => (
              <circle
                key={`${row}-${col}`}
                cx={1135 + col * 42}
                cy={34 + row * 36}
                r="3.2"
              />
            ))
          )}
        </g>

        {/* Distant cityscape skyline layer */}
        <g fill="url(#cityBack)">
          <rect x="425" y="555" width="46" height="245" rx="2" />
          <rect x="484" y="485" width="56" height="315" rx="2" />
          <rect x="554" y="420" width="66" height="380" rx="2" />
          <polygon points="587,365 584,420 590,420" />
          <rect x="634" y="505" width="52" height="295" rx="2" />
          <rect x="700" y="455" width="62" height="345" rx="2" />
          <polygon points="731,395 728,455 734,455" />
        </g>

        {/* Foreground translucent cityscape skyline */}
        <g fill="url(#cityFront)">
          <polygon points="452,585 504,568 504,815 452,815" />
          <polygon points="518,468 574,488 574,815 518,815" />
          <rect x="541" y="435" width="4" height="36" />
          <polygon points="592,542 646,522 646,815 592,815" />
          <polygon points="660,418 724,442 724,815 660,815" />
          <rect x="689" y="378" width="4" height="44" />
          <polygon points="738,528 790,546 790,815 738,815" />
        </g>

        {/* Smooth layered royal-blue waves along the bottom edge */}
        <path
          d="M0,712 C260,788 560,842 920,782 C1160,742 1330,768 1440,802 L1440,900 L0,900 Z"
          fill="url(#waveMid)"
        />
        <path
          d="M0,754 C300,856 620,866 980,792 C1195,749 1335,765 1440,726 L1440,900 L0,900 Z"
          fill="url(#waveFront)"
        />
        <path
          d="M0,806 C360,884 740,880 1140,816 C1280,794 1380,783 1440,773 L1440,900 L0,900 Z"
          fill="#00368c"
          fillOpacity="0.48"
        />
      </svg>

      {/* Main Responsive Split-Screen Container */}
      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
        {/* Left Branding Column */}
        <div className="flex flex-col items-start space-y-6 px-2 pt-4 lg:col-span-7 lg:pt-0 lg:pl-4">
          <div className="flex items-center gap-3.5 select-none">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center">
              <svg
                viewBox="0 0 64 64"
                className="h-14 w-14"
                fill="none"
                aria-label="Edelweiss Logo"
              >
                <path
                  d="M 52.5 18.5 A 25 25 0 1 0 52.5 45.5"
                  stroke="#0047b3"
                  strokeWidth="4.6"
                  strokeLinecap="round"
                />
                <line
                  x1="7.5"
                  y1="32"
                  x2="23"
                  y2="32"
                  stroke="#0047b3"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                <g transform="translate(33, 32)" fill="#0047b3">
                  {[0, 60, 120, 180, 240, 300].map((angle) => (
                    <path
                      key={angle}
                      d="M0,-2.5 C-3.4,-6.5 -4.2,-12.5 0,-15.5 C4.2,-12.5 3.4,-6.5 0,-2.5 Z"
                      transform={`rotate(${angle})`}
                    />
                  ))}
                  <circle cx="0" cy="0" r="2.6" fill="#0052cc" />
                </g>
              </svg>
            </div>
            <div className="leading-none">
              <div className="text-[2.15rem] font-extrabold tracking-tight text-[#0047b3]">
                Edelweiss
              </div>
              <div className="mt-1 text-[12.5px] font-semibold tracking-[0.015em] text-[#0b2e59]">
                Ideas create, values protect
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <h1 className="text-4xl font-extrabold tracking-tight text-[#071d3a] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
              Sales Master
            </h1>
            <p className="text-lg font-semibold tracking-wide text-[#0f294a] sm:text-xl">
              Manage <span className="mx-1 text-[#0052cc]">&bull;</span> Validate{" "}
              <span className="mx-1 text-[#0052cc]">&bull;</span> Track
            </p>
            <div className="h-1.5 w-16 rounded-full bg-[#0052cc]" />
          </div>
        </div>

        {/* Right Login Card Column */}
        <div className="w-full max-w-md justify-self-center lg:col-span-5 lg:justify-self-end">
          <Card className="w-full rounded-2xl border border-white/95 bg-white/95 shadow-[0_24px_60px_rgba(0,71,179,0.14),0_6px_20px_rgba(7,29,58,0.06)] backdrop-blur-md">
            <CardHeader className="items-center space-y-2 pb-4 pt-8 text-center">
              <div className="relative mb-1 flex h-20 w-20 items-center justify-center rounded-full bg-[#e8f1fc] text-[#0052cc] ring-4 ring-[#f2f7fd]">
                <Users className="h-9 w-9" strokeWidth={1.8} />
                <span className="absolute bottom-0.5 right-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#0052cc] text-white shadow-md ring-2 ring-white">
                  <ShieldCheck className="h-4 w-4" strokeWidth={2.2} />
                </span>
              </div>
              <CardTitle className="text-3xl font-bold tracking-tight text-[#071d3a]">
                Login
              </CardTitle>
              <CardDescription className="text-sm text-slate-600">
                Enter your credentials to access your account
              </CardDescription>
            </CardHeader>

            <CardContent className="px-7 pb-8">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="username"
                    className="flex items-center gap-2 text-sm font-semibold text-[#071d3a]"
                  >
                    <User className="h-4 w-4 text-[#0052cc]" />
                    Username
                  </Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="h-11 rounded-lg border-slate-200/90 bg-[#eef4fc] px-3.5 text-sm text-[#071d3a] placeholder-slate-400 focus-visible:border-[#0052cc] focus-visible:bg-white focus-visible:ring-[#0052cc]/20"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="password"
                    className="flex items-center gap-2 text-sm font-semibold text-[#071d3a]"
                  >
                    <Lock className="h-4 w-4 text-[#0052cc]" />
                    Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-11 rounded-lg border-slate-200/90 bg-[#eef4fc] px-3.5 text-sm text-[#071d3a] placeholder-slate-400 focus-visible:border-[#0052cc] focus-visible:bg-white focus-visible:ring-[#0052cc]/20"
                  />
                </div>

                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  className="mt-2 h-11 w-full rounded-lg bg-[#0052cc] text-sm font-semibold text-white shadow-md shadow-[#0052cc]/25 transition-all hover:bg-[#0041a3]"
                  disabled={isLoading}
                >
                  <LogIn className="mr-2 h-4 w-4" />
                  {isLoading ? "Logging in..." : "Login"}
                </Button>

                <div className="relative my-2 flex items-center py-2">
                  <div className="grow border-t border-slate-200" />
                  <span className="mx-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                    OR
                  </span>
                  <div className="grow border-t border-slate-200" />
                </div>

                <div className="text-center">
                  <Link
                    href="/forgot-password"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0052cc] hover:underline"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Forgot your password?
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}