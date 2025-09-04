import { DashboardNavbar, NotificationProvider } from '@/components/layout/DashboardNavbar';

export default function CalendarLayout({ children }: { children: React.ReactNode }) {
  return (
    <NotificationProvider>
      <DashboardNavbar />
      <div className="pt-20">{children}</div>
    </NotificationProvider>
  );
} 