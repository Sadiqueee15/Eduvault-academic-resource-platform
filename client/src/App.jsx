import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute, GuestOnlyRoute } from './routes/ProtectedRoute';

import { PublicLayout } from './layouts/PublicLayout';
import { DashboardLayout } from './layouts/DashboardLayout';
import { AdminLayout } from './layouts/AdminLayout';

import { LandingPage } from './pages/public/LandingPage';
import { LibraryPage } from './pages/public/LibraryPage';
import { ResourceDetailsPage } from './pages/public/ResourceDetailsPage';
import { NotFoundPage } from './pages/public/NotFoundPage';

import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';

import { StudentOverviewPage } from './pages/student/StudentOverviewPage';
import { MyUploadsPage } from './pages/student/MyUploadsPage';
import { UploadResourcePage } from './pages/student/UploadResourcePage';
import { BookmarksPage } from './pages/student/BookmarksPage';
import { DownloadHistoryPage } from './pages/student/DownloadHistoryPage';
import { ProfileSettingsPage } from './pages/student/ProfileSettingsPage';

import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminResourcesPage } from './pages/admin/AdminResourcesPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminTaxonomiesPage } from './pages/admin/AdminTaxonomiesPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster richColors position="top-right" closeButton />
          <Routes>
            {/* Public Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="/resources/:id" element={<ResourceDetailsPage />} />

              <Route element={<GuestOnlyRoute />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
              </Route>
            </Route>

            {/* Student Protected Dashboard */}
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<StudentOverviewPage />} />
                <Route path="uploads" element={<MyUploadsPage />} />
                <Route path="upload" element={<UploadResourcePage />} />
                <Route path="bookmarks" element={<BookmarksPage />} />
                <Route path="downloads" element={<DownloadHistoryPage />} />
                <Route path="profile" element={<ProfileSettingsPage />} />
              </Route>
            </Route>

            {/* Admin Protected Dashboard */}
            <Route element={<ProtectedRoute requiredRole="admin" />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminOverviewPage />} />
                <Route path="resources" element={<AdminResourcesPage />} />
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="reports" element={<AdminReportsPage />} />
                <Route path="taxonomies" element={<AdminTaxonomiesPage />} />
                <Route path="analytics" element={<AdminAnalyticsPage />} />
              </Route>
            </Route>

            {/* 404 Fallback */}
            <Route element={<PublicLayout />}>
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
