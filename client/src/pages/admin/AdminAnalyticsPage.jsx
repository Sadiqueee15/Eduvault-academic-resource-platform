import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { adminService } from '../../services/adminService';
import { getErrorMessage } from '../../api/axios';
import { Card } from '../../components/common/CardBadge';

const PIE_COLORS = ['#4f46e5', '#7c3aed', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#6366f1'];

export function AdminAnalyticsPage() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState({
    uploadTrends: [],
    downloadTrends: [],
    categoryDistribution: [],
    registrationTrends: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadAnalytics = async () => {
      setLoading(true);
      try {
        const res = await adminService.getAnalytics(days);
        if (!active) return;
        setData(res.data);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load analytics.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAnalytics();
    return () => {
      active = false;
    };
  }, [days]);

  const EmptyChart = () => (
    <div className="flex h-full items-center justify-center text-sm text-slate-400">
      {loading ? 'Loading chart data...' : 'No recorded data for this time period yet.'}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Platform Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track resource uploads, download velocity, category breakdown, and student signups.
          </p>
        </div>

        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        >
          <option value={7}>Last 7 Days</option>
          <option value={30}>Last 30 Days</option>
          <option value={90}>Last 90 Days</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Resource Upload Trends */}
        <Card className="p-6">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Resource Upload Trends
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">Daily study material submissions</p>
          <div className="mt-4 h-72">
            {data.uploadTrends.length === 0 ? (
              <EmptyChart />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.uploadTrends}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="uploads"
                    stroke="#4f46e5"
                    fill="#4f46e5"
                    fillOpacity={0.2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        {/* Downloads Over Time */}
        <Card className="p-6">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Downloads Over Time
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">Daily authenticated downloads</p>
          <div className="mt-4 h-72">
            {data.downloadTrends.length === 0 ? (
              <EmptyChart />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.downloadTrends}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="downloads"
                    stroke="#7c3aed"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        {/* Resource Category Distribution */}
        <Card className="p-6">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Category Distribution
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">Approved resources per category</p>
          <div className="mt-4 h-72">
            {data.categoryDistribution.length === 0 ? (
              <EmptyChart />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.categoryDistribution}
                    dataKey="count"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label={({ category, count }) => `${category} (${count})`}
                  >
                    {data.categoryDistribution.map((entry, index) => (
                      <Cell key={entry.category} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        {/* User Registration Trends */}
        <Card className="p-6">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Student Registration Trends
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">New student accounts created</p>
          <div className="mt-4 h-72">
            {data.registrationTrends.length === 0 ? (
              <EmptyChart />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.registrationTrends}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="registrations" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
