import { Outlet } from 'react-router-dom';
import {
  Bookmark,
  FileUp,
  FolderOpen,
  History,
  LayoutDashboard,
  Settings,
} from 'lucide-react';
import { DashboardSidebar } from '../components/layout/DashboardSidebar';
import { ThemeToggle } from '../components/common/UiHelpers';

const STUDENT_NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/uploads', label: 'My Uploads', icon: FolderOpen },
  { to: '/dashboard/upload', label: 'Upload Resource', icon: FileUp },
  { to: '/dashboard/bookmarks', label: 'Bookmarks', icon: Bookmark },
  { to: '/dashboard/downloads', label: 'Download History', icon: History },
  { to: '/dashboard/profile', label: 'Profile Settings', icon: Settings },
];

export function DashboardLayout() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 lg:flex">
      <DashboardSidebar
        items={STUDENT_NAV}
        title="Student Workspace"
        subtitle="Manage your materials & activity"
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="hidden h-16 items-center justify-between border-b border-slate-200 bg-white px-8 dark:border-slate-800 dark:bg-slate-950 lg:flex">
          <h2 className="font-display text-sm font-semibold text-slate-600 dark:text-slate-300">
            EduVault Student Portal
          </h2>
          <ThemeToggle />
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
