import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, History } from 'lucide-react';
import { toast } from 'sonner';
import { interactionService } from '../../services/interactionService';
import { resourceService } from '../../services/resourceService';
import { getErrorMessage } from '../../api/axios';
import { formatDate, formatFileSize } from '../../utils/formatters';
import { Badge, Card } from '../../components/common/CardBadge';
import { Button } from '../../components/common/Button';
import { EmptyState, Pagination } from '../../components/common/UiHelpers';

export function DownloadHistoryPage() {
  const [downloads, setDownloads] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await interactionService.getDownloadHistory({ page, limit: 15 });
      setDownloads(res.data.downloads || []);
      setPagination(res.data.pagination || { page: 1, totalPages: 1 });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleRedownload = async (resource) => {
    setDownloadingId(resource._id);
    try {
      await resourceService.download(resource._id, resource.originalFileName);
      toast.success('Download started');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Download History
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Review and re-download study resources you have accessed previously.
        </p>
      </div>

      {loading ? (
        <Card className="p-6">
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
            ))}
          </div>
        </Card>
      ) : downloads.length === 0 ? (
        <EmptyState
          icon={History}
          title="No download history yet"
          description="Resources you download from the EduVault library will appear here."
          action={
            <Link to="/library">
              <Button>Explore Library</Button>
            </Link>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Resource</th>
                  <th className="px-5 py-3.5 font-semibold">Subject</th>
                  <th className="px-5 py-3.5 font-semibold">Format</th>
                  <th className="px-5 py-3.5 font-semibold">Downloaded On</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {downloads.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-4">
                      <Link
                        to={`/resources/${item.resource._id}`}
                        className="font-semibold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                      >
                        {item.resource.title}
                      </Link>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.resource.category} • {formatFileSize(item.resource.fileSize)}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                      {item.resource.subject}
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant="secondary">{item.resource.resourceType}</Badge>
                    </td>
                    <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
                      {formatDate(item.downloadedAt)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        loading={downloadingId === item.resource._id}
                        onClick={() => handleRedownload(item.resource)}
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download Again
                      </Button>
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
    </div>
  );
}
