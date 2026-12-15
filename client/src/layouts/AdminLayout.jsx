import { Outlet } from 'react-router-dom';
import {
  BarChart3,
  Files,
  Flag,
  LayoutDashboard,
  Tags,
  Users,
} from 'lucide-react';
import { DashboardSidebar } from '../components/layout/DashboardSidebar';
import { ThemeToggle } from '../components/common/UiHelpers';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/resources', label: 'Resource Moderation', icon: Files },
  { to: '/admin/users', label: 'Student Accounts', icon: Users },
  { to: '/admin/reports', label: 'Reports Queue', icon: Flag },
  { to: '/admin/taxonomies', label: 'Categories & Subjects', icon: Tags },
  { to: '/admin/analytics', label: 'Platform Analytics', icon: BarChart3 },
];

export function AdminLayout() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 lg:flex">
      <DashboardSidebar
        items={ADMIN_NAV}
        title="Admin Console"
        subtitle="Moderation, users & insights"
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="hidden h-16 items-center justify-between border-b border-slate-200 bg-white px-8 dark:border-slate-800 dark:bg-slate-950 lg:flex">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <h2 className="font-display text-sm font-semibold text-slate-700 dark:text-slate-200">
              EduVault Administration & Moderation
            </h2>
          </div>
          <ThemeToggle />
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
