import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Flag, ShieldCheck, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { adminService } from '../../services/adminService';
import { getErrorMessage } from '../../api/axios';
import { formatDate } from '../../utils/formatters';
import { Card, StatusBadge } from '../../components/common/CardBadge';
import { Button } from '../../components/common/Button';
import { ConfirmDialog, Modal } from '../../components/common/Modal';
import { EmptyState, Pagination } from '../../components/common/UiHelpers';
import { Select, Textarea } from '../../components/common/FormFields';

export function AdminReportsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [reports, setReports] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [reviewTarget, setReviewTarget] = useState(null);
  const [nextStatus, setNextStatus] = useState('RESOLVED');
  const [resolutionNote, setResolutionNote] = useState('');
  const [deleteResourceTarget, setDeleteResourceTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getReports({
        page,
        limit: 12,
        ...(statusFilter ? { status: statusFilter } : {}),
      });
      setReports(res.data.reports || []);
      setPagination(res.data.pagination || { page: 1, totalPages: 1 });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleUpdateReport = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setActionLoading(true);
    try {
      await adminService.updateReport(reviewTarget._id, {
        status: nextStatus,
        resolutionNote,
      });
      toast.success('Report status updated.');
      setReviewTarget(null);
      fetchReports();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveReportedResource = async () => {
    if (!deleteResourceTarget) return;
    setActionLoading(true);
    try {
      await adminService.deleteResource(deleteResourceTarget._id);
      toast.success('Inappropriate resource deleted.');
      setDeleteResourceTarget(null);
      fetchReports();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Reported Resources Queue
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Investigate flagged materials, dismiss false reports, or remove violating resources.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {['', 'OPEN', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED'].map((st) => (
          <button
            key={st || 'ALL'}
            type="button"
            onClick={() => {
              setStatusFilter(st);
              setPage(1);
            }}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              statusFilter === st
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {st ? st.replace('_', ' ') : 'ALL'}
          </button>
        ))}
      </div>

      {loading ? (
        <Card className="p-8 text-center text-sm text-slate-400">Loading reports...</Card>
      ) : reports.length === 0 ? (
        <EmptyState
          icon={Flag}
          title="No reports in this queue"
          description="Flagged academic materials reported by students will appear here for moderation."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Resource</th>
                  <th className="px-5 py-3.5 font-semibold">Reason & Details</th>
                  <th className="px-5 py-3.5 font-semibold">Reported By</th>
                  <th className="px-5 py-3.5 font-semibold">Date</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {reports.map((rep) => (
                  <tr key={rep._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-4">
                      {rep.resource ? (
                        <Link
                          to={`/resources/${rep.resource._id}`}
                          className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          {rep.resource.title}
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      ) : (
                        <span className="text-xs italic text-slate-400">Resource Removed</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-900 dark:text-white">{rep.reason}</p>
                      {rep.description && (
                        <p className="mt-0.5 max-w-xs truncate text-xs text-slate-500">
                          {rep.description}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600 dark:text-slate-300">
                      {rep.reportedBy?.name || 'Student'}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">
                      {formatDate(rep.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={rep.status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setReviewTarget(rep);
                            setNextStatus(rep.status === 'OPEN' ? 'RESOLVED' : rep.status);
                            setResolutionNote(rep.resolutionNote || '');
                          }}
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Resolve
                        </Button>
                        {rep.resource && (
                          <button
                            type="button"
                            onClick={() => setDeleteResourceTarget(rep.resource)}
                            className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                            title="Delete Reported Resource"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 pb-4">
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={setPage}
            />
          </div>
        </Card>
      )}

      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title="Process Report"
        subtitle={reviewTarget?.reason}
      >
        <form onSubmit={handleUpdateReport} className="space-y-4">
          <Select
            label="Resolution Status"
            value={nextStatus}
            onChange={(e) => setNextStatus(e.target.value)}
          >
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="RESOLVED">Resolved</option>
            <option value="DISMISSED">Dismissed</option>
          </Select>

          <Textarea
            label="Resolution Note"
            rows={3}
            placeholder="Record moderation decision..."
            value={resolutionNote}
            onChange={(e) => setResolutionNote(e.target.value)}
          />

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setReviewTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={actionLoading}>
              Save Decision
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteResourceTarget)}
        onClose={() => setDeleteResourceTarget(null)}
        onConfirm={handleRemoveReportedResource}
        title="Remove Reported Resource"
        message={`Permanently delete "${deleteResourceTarget?.title}" from EduVault?`}
        confirmText="Delete Resource"
        loading={actionLoading}
      />
    </div>
  );
}
