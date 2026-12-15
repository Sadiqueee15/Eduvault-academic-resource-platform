import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Eye, Search, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { adminService } from '../../services/adminService';
import { getErrorMessage } from '../../api/axios';
import { useDebounce } from '../../hooks/useDebounce';
import { formatDate } from '../../utils/formatters';
import { Badge, Card, StatusBadge } from '../../components/common/CardBadge';
import { Button } from '../../components/common/Button';
import { ConfirmDialog, Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/UiHelpers';
import { Textarea } from '../../components/common/FormFields';

export function AdminResourcesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [page, setPage] = useState(1);

  const [resources, setResources] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchResources = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getResources({
        page,
        limit: 12,
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}),
      });
      setResources(res.data.resources || []);
      setPagination(res.data.pagination || { page: 1, totalPages: 1 });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, debouncedSearch]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  const handleStatusTab = (val) => {
    setStatusFilter(val);
    setPage(1);
    if (val) setSearchParams({ status: val });
    else setSearchParams({});
  };

  const handleApprove = async (resource) => {
    setActionLoading(true);
    try {
      await adminService.approveResource(resource._id);
      toast.success(`Approved "${resource.title}"`);
      fetchResources();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (rejectReason.trim().length < 5) {
      toast.error('Please enter a rejection reason of at least 5 characters.');
      return;
    }
    setActionLoading(true);
    try {
      await adminService.rejectResource(rejectTarget._id, rejectReason.trim());
      toast.success(`Rejected "${rejectTarget.title}"`);
      setRejectTarget(null);
      setRejectReason('');
      fetchResources();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    try {
      await adminService.deleteResource(deleteTarget._id);
      toast.success('Resource deleted permanently.');
      setDeleteTarget(null);
      fetchResources();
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
          Resource Moderation & Management
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Review pending submissions, approve valid study materials, or reject with feedback.
        </p>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {['', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
            <button
              key={st || 'ALL'}
              type="button"
              onClick={() => handleStatusTab(st)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === st
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {st || 'ALL'}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search title, subject, category..."
            className="h-9 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Resource Title</th>
                <th className="px-5 py-3.5 font-semibold">Uploaded By</th>
                <th className="px-5 py-3.5 font-semibold">Subject & Category</th>
                <th className="px-5 py-3.5 font-semibold">Upload Date</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                    Loading resources...
                  </td>
                </tr>
              ) : resources.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                    No resources match the selected criteria.
                  </td>
                </tr>
              ) : (
                resources.map((res) => (
                  <tr key={res._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900 dark:text-white">{res.title}</p>
                      <p className="text-xs text-slate-500">{res.originalFileName}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                        {res.uploadedBy?.name || 'Student'}
                      </p>
                      <p className="text-xs text-slate-500">{res.uploadedBy?.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        {res.subject}
                      </p>
                      <Badge variant="primary" className="mt-1">
                        {res.category}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">
                      {formatDate(res.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={res.status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/resources/${res._id}`}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                          title="Inspect Resource"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        {res.status !== 'APPROVED' && (
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => handleApprove(res)}
                            className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                            title="Approve Resource"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                        )}
                        {res.status !== 'REJECTED' && (
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => {
                              setRejectTarget(res);
                              setRejectReason(res.rejectionReason || '');
                            }}
                            className="rounded-lg p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                            title="Reject Resource"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => setDeleteTarget(res)}
                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                          title="Delete Resource"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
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

      {/* Reject Modal */}
      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Reject Resource"
        subtitle={rejectTarget?.title}
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <Textarea
            label="Rejection Reason *"
            rows={3}
            placeholder="Explain why this upload cannot be published (e.g., unreadable scan, wrong subject, duplicate)..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={actionLoading}>
              Confirm Rejection
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Resource Permanently"
        message={`This will permanently remove "${deleteTarget?.title}" and its file from cloud storage.`}
        confirmText="Delete Permanently"
        loading={actionLoading}
      />
    </div>
  );
}
