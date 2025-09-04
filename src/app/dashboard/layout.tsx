"use client";

import { DashboardNavbar } from "@/components/layout/DashboardNavbar";
import { NotificationProvider } from "@/components/layout/DashboardNavbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <NotificationProvider>
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <DashboardNavbar />
        <div className="pt-16">
          {children}
        </div>
      </div>
    </NotificationProvider>
  );
} 