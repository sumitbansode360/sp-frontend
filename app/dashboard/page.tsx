"use client";

import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export default function DashboardPage() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-zinc-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Dashboard</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-lg">
              Hello, <span className="font-semibold">{user?.email || user?.username}</span>
            </p>
            <p className="text-sm text-muted-foreground">
              Role: {user?.groups?.join(", ") || "None"}
            </p>
          </div>

          <div className="space-y-2 pt-4 border-t">
            <Link href="/branches" className="block">
              <Button variant="outline" className="w-full justify-start">
                Branch Master
              </Button>
            </Link>
            <Link href="/salespersons" className="block">
              <Button variant="outline" className="w-full justify-start">
                Sales Person Master
              </Button>
            </Link>
          </div>

          <Button onClick={handleLogout} variant="outline" className="w-full">
            Logout
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
