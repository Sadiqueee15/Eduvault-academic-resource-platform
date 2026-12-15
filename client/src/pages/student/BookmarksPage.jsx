import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { toast } from 'sonner';
import { interactionService } from '../../services/interactionService';
import { getErrorMessage } from '../../api/axios';
import { ResourceCard } from '../../components/resources/ResourceCard';
import { CardSkeleton, EmptyState, Pagination } from '../../components/common/UiHelpers';
import { Button } from '../../components/common/Button';

export function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);

  const loadBookmarks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await interactionService.getBookmarks({ page, limit: 12 });
      setBookmarks(res.data.bookmarks || []);
      setPagination(res.data.pagination || { page: 1, totalPages: 1 });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadBookmarks();
  }, [loadBookmarks]);

  const handleRemoveBookmark = async (resource) => {
    setRemovingId(resource._id);
    try {
      await interactionService.removeBookmark(resource._id);
      toast.success('Removed from bookmarks');
      setBookmarks((prev) => prev.filter((b) => b.resource._id !== resource._id));
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Bookmarked Resources
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Your personal collection of saved academic materials for quick exam revision.
        </p>
      </div>

      {loading ? (
        <CardSkeleton count={6} />
      ) : bookmarks.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No bookmarks saved yet"
          description="Explore the academic library and click the bookmark icon on materials you want to save."
          action={
            <Link to="/library">
              <Button>Browse Resource Library</Button>
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {bookmarks.map((item) => (
              <ResourceCard
                key={item._id}
                resource={{ ...item.resource, isBookmarked: true }}
                onToggleBookmark={handleRemoveBookmark}
                bookmarkLoading={removingId === item.resource._id}
              />
            ))}
          </div>

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
