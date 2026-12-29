"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <div className="min-h-screen w-full max-w-full space-y-4 overflow-x-hidden bg-[#eef4fb] p-4 md:p-6">
      <div>
        <div className="text-xs text-slate-500">Home / Settings</div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Settings</h1>
        <p className="mt-0.5 text-sm text-slate-600">Manage your application settings</p>
      </div>

      <Card className="w-full max-w-4xl border-blue-200/80 bg-white shadow-sm">
        <CardHeader className="border-b border-blue-100 bg-blue-50/40 pb-3">
          <CardTitle className="text-base text-slate-900">Application Settings</CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <p className="text-sm text-slate-500">
            Settings functionality will be added in future updates.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
