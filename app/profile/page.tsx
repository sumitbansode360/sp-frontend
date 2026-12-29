"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { authApi } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";

export default function ProfilePage() {
  const { user } = useAuth();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setLoading(true);
    try {
      await authApi.changePassword(oldPassword, newPassword, confirmPassword);
      toast.success("Password changed successfully");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      console.error('Error changing password:', error);
      toast.error(error.response?.data?.detail || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full space-y-4 overflow-x-hidden bg-[#eef4fb] p-4 md:p-6">
      <div>
        <div className="text-xs text-slate-500">Home / Profile</div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Profile</h1>
        <p className="mt-0.5 text-sm text-slate-600">View your profile and manage your account</p>
      </div>

      <Card className="w-full max-w-4xl border-blue-200/80 bg-white shadow-sm">
        <CardHeader className="border-b border-blue-100 bg-blue-50/40 pb-3">
          <CardTitle className="text-base text-slate-900">User Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-4 sm:p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label className="text-xs font-medium text-slate-600">First Name</Label>
              <p className="text-sm font-medium text-slate-900">{user?.first_name || "-"}</p>
            </div>
            <div>
              <Label className="text-xs font-medium text-slate-600">Last Name</Label>
              <p className="text-sm font-medium text-slate-900">{user?.last_name || "-"}</p>
            </div>
            <div>
              <Label className="text-xs font-medium text-slate-600">Username</Label>
              <p className="text-sm font-medium text-slate-900">{user?.username}</p>
            </div>
            <div>
              <Label className="text-xs font-medium text-slate-600">Email</Label>
              <p className="text-sm font-medium text-slate-900">{user?.email}</p>
            </div>
          </div>

          <Separator className="bg-blue-100" />

          <div>
            <Label className="text-xs font-medium text-slate-600">Roles</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {user?.groups?.length ? (
                user.groups.map((group) => (
                  <Badge key={group} variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-100">
                    {group}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-slate-500">No roles assigned</p>
              )}
            </div>
          </div>

          <Separator className="bg-blue-100" />

          <div>
            <Label className="text-xs font-medium text-slate-600">Permissions</Label>
            <div className="mt-2 max-h-48 overflow-y-auto">
              {user?.user_permissions?.length ? (
                <div className="flex flex-wrap gap-2">
                  {user.user_permissions.map((permission) => (
                    <Badge key={permission} variant="outline" className="text-xs border-blue-200 text-slate-700">
                      {permission}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">No permissions assigned</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="w-full max-w-4xl border-blue-200/80 bg-white shadow-sm">
        <CardHeader className="border-b border-blue-100 bg-blue-50/40 pb-3">
          <CardTitle className="text-base text-slate-900">Change Password</CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
            <div className="space-y-2">
              <Label htmlFor="old-password" className="text-xs font-medium text-slate-600">Old Password</Label>
              <Input
                id="old-password"
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                required
                className="border-blue-200/90 bg-white focus-visible:ring-blue-600"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password" className="text-xs font-medium text-slate-600">New Password</Label>
              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                className="border-blue-200/90 bg-white focus-visible:ring-blue-600"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password" className="text-xs font-medium text-slate-600">Confirm New Password</Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                className="border-blue-200/90 bg-white focus-visible:ring-blue-600"
              />
            </div>
            <Button type="submit" disabled={loading} className="bg-blue-700 text-white hover:bg-blue-800">
              {loading ? "Changing..." : "Change Password"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
