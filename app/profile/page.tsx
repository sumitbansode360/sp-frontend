"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { authApi } from "@/lib/api";
import { Pencil } from "lucide-react";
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

  // Profile editing states
  const [isEditing, setIsEditing] = useState(false);
  const [editFirstName, setEditFirstName] = useState("");
  const [editMiddleName, setEditMiddleName] = useState("");
  const [editLastName, setEditLastName] = useState("");

  const handleEdit = () => {
    setEditFirstName(user?.first_name || "");
    setEditMiddleName(user?.middle_name || "");
    setEditLastName(user?.last_name || "");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleSave = () => {
    setIsEditing(false);
    toast.success("Profile changes saved locally");
  };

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
      console.error("Error changing password:", error);
      toast.error(error.response?.data?.detail || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full space-y-4 overflow-x-hidden bg-[#eef4fb] p-4 md:p-6">
      <div>
        <div className="text-xs text-slate-500">Home / Profile</div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Profile
        </h1>
        <p className="mt-0.5 text-sm text-slate-600">
          View your profile and manage your account
        </p>
      </div>

      <Card className="w-full max-w-4xl border-blue-200/80 bg-white shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between border-b border-blue-100 bg-blue-50/40 pb-3">
          <CardTitle className="text-base text-slate-900">
            User Information
          </CardTitle>

          {!isEditing && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-blue-200 bg-white text-blue-700 hover:bg-blue-50"
              onClick={handleEdit}
            >
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </Button>
          )}
        </CardHeader>

        <CardContent className="space-y-4 p-4 sm:p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1">
              <Label className="text-xs font-medium text-slate-600">
                First Name
              </Label>

              {isEditing ? (
                <Input
                  value={editFirstName}
                  onChange={(e) => setEditFirstName(e.target.value)}
                  placeholder="Enter first name"
                  className="border-blue-200 focus-visible:ring-blue-600"
                />
              ) : (
                <p className="text-sm font-medium text-slate-900">
                  {user?.first_name || "-"}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-medium text-slate-600">
                Middle Name
              </Label>

              {isEditing ? (
                <Input
                  value={editMiddleName}
                  onChange={(e) => setEditMiddleName(e.target.value)}
                  placeholder="Enter middle name"
                  className="border-blue-200 focus-visible:ring-blue-600"
                />
              ) : (
                <p className="text-sm font-medium text-slate-900">
                  {user?.middle_name || "-"}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-medium text-slate-600">
                Last Name
              </Label>

              {isEditing ? (
                <Input
                  value={editLastName}
                  onChange={(e) => setEditLastName(e.target.value)}
                  placeholder="Enter last name"
                  className="border-blue-200 focus-visible:ring-blue-600"
                />
              ) : (
                <p className="text-sm font-medium text-slate-900">
                  {user?.last_name || "-"}
                </p>
              )}
            </div>

            <div>
              <Label className="text-xs font-medium text-slate-600">
                Email
              </Label>
              <p className="text-sm font-medium text-slate-900">
                {user?.email || "-"}
              </p>
            </div>
          </div>

          {isEditing && (
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="border-slate-300"
              >
                Cancel
              </Button>

              <Button
                type="button"
                onClick={handleSave}
                className="bg-blue-700 text-white hover:bg-blue-800"
              >
                Save
              </Button>
            </div>
          )}

          <Separator className="bg-blue-100" />

          <div>
            <Label className="text-xs font-medium text-slate-600">
              Roles
            </Label>

            <div className="flex flex-wrap gap-2 mt-2">
              {user?.groups?.length ? (
                user.groups.map((group) => (
                  <Badge
                    key={group}
                    variant="secondary"
                    className="bg-blue-100 text-blue-800 hover:bg-blue-100"
                  >
                    {group}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-slate-500">
                  No roles assigned
                </p>
              )}
            </div>
          </div>

          <Separator className="bg-blue-100" />

          <div>
            <Label className="text-xs font-medium text-slate-600">
              Permissions
            </Label>

            <div className="mt-2 max-h-48 overflow-y-auto">
              {user?.user_permissions?.length ? (
                <div className="flex flex-wrap gap-2">
                  {user.user_permissions.map((permission) => (
                    <Badge
                      key={permission}
                      variant="outline"
                      className="text-xs border-blue-200 text-slate-700"
                    >
                      {permission}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No permissions assigned
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="w-full max-w-4xl border-blue-200/80 bg-white shadow-sm">
        <CardHeader className="border-b border-blue-100 bg-blue-50/40 pb-3">
          <CardTitle className="text-base text-slate-900">
            Change Password
          </CardTitle>
        </CardHeader>

        <CardContent className="p-4 sm:p-6">
          <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
            <div className="space-y-2">
              <Label
                htmlFor="old-password"
                className="text-xs font-medium text-slate-600"
              >
                Old Password
              </Label>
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
              <Label
                htmlFor="new-password"
                className="text-xs font-medium text-slate-600"
              >
                New Password
              </Label>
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
              <Label
                htmlFor="confirm-password"
                className="text-xs font-medium text-slate-600"
              >
                Confirm New Password
              </Label>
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

            <Button
              type="submit"
              disabled={loading}
              className="bg-blue-700 text-white hover:bg-blue-800"
            >
              {loading ? "Changing..." : "Change Password"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}