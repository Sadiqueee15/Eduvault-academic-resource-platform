import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Eye, FileUp, FolderOpen, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { resourceService } from '../../services/resourceService';
import { getErrorMessage } from '../../api/axios';
import { formatDate } from '../../utils/formatters';
import { Badge, Card, StatusBadge } from '../../components/common/CardBadge';
import { Button } from '../../components/common/Button';
import { ConfirmDialog, Modal } from '../../components/common/Modal';
import { EmptyState, Pagination } from '../../components/common/UiHelpers';
import { ResourceUploadForm } from '../../components/forms/ResourceUploadForm';

export function MyUploadsPage() {
  const [resources, setResources] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchMyUploads = useCallback(async () => {
    setLoading(true);
    try {
      const res = await resourceService.getMyUploads({
        page,
        limit: 10,
        ...(statusFilter ? { status: statusFilter } : {}),
      });
      setResources(res.data.resources || []);
      setPagination(res.data.pagination || { page: 1, totalPages: 1 });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchMyUploads();
  }, [fetchMyUploads]);

  const handleEditSubmit = async (formData, onProgress) => {
    try {
      await resourceService.update(editTarget._id, formData, onProgress);
      toast.success('Resource updated and submitted for moderation review.');
      setEditTarget(null);
      fetchMyUploads();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update resource.'));
      throw error;
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await resourceService.remove(deleteTarget._id);
      toast.success('Resource deleted.');
      setDeleteTarget(null);
      fetchMyUploads();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            My Uploaded Resources
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track moderation status, download counts, and manage your shared files.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <Link to="/dashboard/upload">
            <Button size="md">
              <FileUp className="h-4 w-4" />
              Upload
            </Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <Card className="p-6">
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
            ))}
          </div>
        </Card>
      ) : resources.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No uploaded resources found"
          description="Share your notes, assignments, or question papers to help fellow students."
          action={
            <Link to="/dashboard/upload">
              <Button>Upload Study Material</Button>
            </Link>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Title & Subject</th>
                  <th className="px-5 py-3.5 font-semibold">Category</th>
                  <th className="px-5 py-3.5 font-semibold">Uploaded</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Downloads</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {resources.map((res) => (
                  <tr key={res._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900 dark:text-white">{res.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {res.subject} • {res.resourceType}
                      </p>
                      {res.status === 'REJECTED' && res.rejectionReason && (
                        <div className="mt-2 inline-flex items-start gap-1.5 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs text-red-700 dark:bg-red-950/40 dark:text-red-300">
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>Reason: {res.rejectionReason}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant="primary">{res.category}</Badge>
                    </td>
                    <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
                      {formatDate(res.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={res.status} />
                    </td>
                    <td className="px-5 py-4 font-medium text-slate-700 dark:text-slate-300">
                      {res.downloadCount || 0}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/resources/${res._id}`}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setEditTarget(res)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                          title="Edit Resource"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(res)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                          title="Delete Resource"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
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
        isOpen={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit Academic Resource"
        subtitle="Updating a resource re-submits it for admin moderation review."
        size="lg"
      >
        {editTarget && (
          <ResourceUploadForm
            initialValues={editTarget}
            isEdit
            submitLabel="Save & Submit for Review"
            onSubmitForm={handleEditSubmit}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Resource"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}"?`}
        confirmText="Delete Resource"
        loading={deleting}
      />
    </div>
  );
}
