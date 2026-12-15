import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  Clock,
  Download,
  FileUp,
  FolderOpen,
  History,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { interactionService } from '../../services/interactionService';
import { getErrorMessage } from '../../api/axios';
import { formatDate } from '../../utils/formatters';
import { Card } from '../../components/common/CardBadge';
import { Button } from '../../components/common/Button';

export function StudentOverviewPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadProfileStats = async () => {
      try {
        const res = await interactionService.getProfile();
        if (!active) return;
        setStats(res.data.stats);
        setActivity(res.data.recentActivity || []);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load dashboard overview.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProfileStats();
    return () => {
      active = false;
    };
  }, []);

  const statCards = [
    {
      label: 'Total Uploads',
      value: stats?.totalUploads ?? 0,
      icon: FolderOpen,
      color: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
    },
    {
      label: 'Approved',
      value: stats?.approvedUploads ?? 0,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
    },
    {
      label: 'Pending Review',
      value: stats?.pendingUploads ?? 0,
      icon: Clock,
      color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
    },
    {
      label: 'Downloads Received',
      value: stats?.totalDownloadsReceived ?? 0,
      icon: Download,
      color: 'bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400',
    },
    {
      label: 'Bookmarked',
      value: stats?.totalBookmarks ?? 0,
      icon: Bookmark,
      color: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {user?.college} • {user?.branch} (Semester {user?.semester})
          </p>
        </div>

        <Link to="/dashboard/upload">
          <Button size="md">
            <FileUp className="h-4 w-4" />
            Upload New Resource
          </Button>
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="p-5">
              <div className="flex items-center justify-between">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
                {loading ? '—' : item.value}
              </p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
            </Card>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Recent Activity
            </h2>
            <Link
              to="/dashboard/uploads"
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              View uploads →
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              ))}
            </div>
          ) : activity.length === 0 ? (
            <p className="py-6 text-sm text-slate-500 dark:text-slate-400">
              No activity yet. Browse the library or upload your first academic material!
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {activity.map((entry, idx) => (
                <div key={`${entry.type}-${entry.id}-${idx}`} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        entry.type === 'upload'
                          ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400'
                          : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                      }`}
                    >
                      {entry.type === 'upload' ? (
                        <FileUp className="h-4 w-4" />
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {entry.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {entry.type === 'upload' ? 'Uploaded' : 'Downloaded'} • {entry.subtitle}
                      </p>
                    </div>
                  </div>
                  <span className="ml-4 shrink-0 text-xs text-slate-400">
                    {formatDate(entry.date)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="flex flex-col justify-between p-6">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Quick Links
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Jump to your saved study tools.
            </p>

            <div className="mt-5 space-y-2.5">
              <Link
                to="/library"
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span>Browse Approved Library</span>
                <span>→</span>
              </Link>
              <Link
                to="/dashboard/bookmarks"
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span className="inline-flex items-center gap-2">
                  <Bookmark className="h-4 w-4 text-indigo-500" /> Saved Bookmarks
                </span>
                <span>{stats?.totalBookmarks ?? 0}</span>
              </Link>
              <Link
                to="/dashboard/downloads"
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span className="inline-flex items-center gap-2">
                  <History className="h-4 w-4 text-indigo-500" /> Download History
                </span>
                <span>{stats?.totalMyDownloads ?? 0}</span>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
