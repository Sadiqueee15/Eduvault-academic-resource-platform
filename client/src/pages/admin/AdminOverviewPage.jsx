import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  Clock,
  Download,
  Files,
  Flag,
  Users,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { adminService } from '../../services/adminService';
import { getErrorMessage } from '../../api/axios';
import { formatDate } from '../../utils/formatters';
import { Card, StatusBadge } from '../../components/common/CardBadge';
import { Button } from '../../components/common/Button';

export function AdminOverviewPage() {
  const [stats, setStats] = useState(null);
  const [recentUploads, setRecentUploads] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      try {
        const [dashRes, analyticsRes] = await Promise.all([
          adminService.getDashboard(),
          adminService.getAnalytics(30),
        ]);
        if (!active) return;
        setStats(dashRes.data.stats);
        setRecentUploads(dashRes.data.recentUploads || []);
        setCategoryData(analyticsRes.data.categoryDistribution || []);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load admin dashboard.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const cards = [
    { label: 'Total Students', value: stats?.totalStudents ?? 0, icon: Users, accent: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-400' },
    { label: 'Total Resources', value: stats?.totalResources ?? 0, icon: Files, accent: 'text-slate-700 bg-slate-100 dark:bg-slate-800 dark:text-slate-300' },
    { label: 'Approved', value: stats?.approvedResources ?? 0, icon: CheckCircle2, accent: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400' },
    { label: 'Pending Review', value: stats?.pendingResources ?? 0, icon: Clock, accent: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-400' },
    { label: 'Rejected', value: stats?.rejectedResources ?? 0, icon: XCircle, accent: 'text-red-600 bg-red-50 dark:bg-red-950/60 dark:text-red-400' },
    { label: 'Total Downloads', value: stats?.totalDownloads ?? 0, icon: Download, accent: 'text-violet-600 bg-violet-50 dark:bg-violet-950/60 dark:text-violet-400' },
    { label: 'Total Bookmarks', value: stats?.totalBookmarks ?? 0, icon: Bookmark, accent: 'text-sky-600 bg-sky-50 dark:bg-sky-950/60 dark:text-sky-400' },
    { label: 'Open Reports', value: stats?.openReports ?? 0, icon: Flag, accent: 'text-rose-600 bg-rose-50 dark:bg-rose-950/60 dark:text-rose-400' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Admin Platform Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Real-time metrics across users, uploaded materials, moderation queues, and reports.
          </p>
        </div>

        <div className="flex gap-2">
          <Link to="/admin/resources?status=PENDING">
            <Button variant="primary" size="sm">
              Review Pending ({stats?.pendingResources ?? 0})
            </Button>
          </Link>
          <Link to="/admin/analytics">
            <Button variant="outline" size="sm">
              Full Analytics
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className="p-5">
              <div className="flex items-center justify-between">
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${c.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white">
                {loading ? '—' : c.value.toLocaleString()}
              </p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{c.label}</p>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Category Distribution Chart */}
        <Card className="p-6 lg:col-span-5">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Approved Resources by Category
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Distribution across repository categories
          </p>

          <div className="mt-4 h-64">
            {categoryData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No approved resources yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis dataKey="category" type="category" width={115} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#4f46e5" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        {/* Recent Uploads */}
        <Card className="overflow-hidden lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Recent Uploads
            </h2>
            <Link
              to="/admin/resources"
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Manage all →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-xs uppercase text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Resource</th>
                  <th className="px-5 py-3 font-semibold">Uploader</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {recentUploads.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-slate-400">
                      No uploads recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentUploads.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3.5">
                        <Link
                          to={`/resources/${item._id}`}
                          className="font-medium text-slate-900 hover:text-indigo-600 dark:text-white"
                        >
                          {item.title}
                        </Link>
                        <p className="text-xs text-slate-500">{item.subject}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                        {item.uploadedBy?.name || 'Student'}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={item.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
