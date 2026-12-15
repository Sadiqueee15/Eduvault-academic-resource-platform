import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Download,
  Eye,
  FileText,
  Flag,
  GraduationCap,
  HardDrive,
  Tag,
  User as UserIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { resourceService } from '../../services/resourceService';
import { interactionService } from '../../services/interactionService';
import { getErrorMessage } from '../../api/axios';
import { formatDate, formatFileSize } from '../../utils/formatters';
import { Badge, Card, StatusBadge } from '../../components/common/CardBadge';
import { Button } from '../../components/common/Button';
import { StarRating } from '../../components/resources/StarRating';
import { ReviewSection } from '../../components/resources/ReviewSection';
import { ReportModal } from '../../components/resources/ReportModal';
import { PdfPreviewModal } from '../../components/resources/PdfPreviewModal';

export function ResourceDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [resource, setResource] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [bookmarking, setBookmarking] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const loadResourceAndReviews = useCallback(async () => {
    try {
      const res = await resourceService.getById(id);
      const item = res.data.resource;
      setResource(item);

      if (item.status === 'APPROVED') {
        const revRes = await interactionService.getReviews(id, { limit: 50 });
        setReviews(revRes.data.reviews || []);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to load resource.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadResourceAndReviews();
  }, [loadResourceAndReviews]);

  const handleDownload = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to download academic resources.');
      navigate('/login');
      return;
    }

    setDownloading(true);
    try {
      await resourceService.download(resource._id, resource.originalFileName);
      toast.success('Download started');
      if (resource.status === 'APPROVED') {
        setResource((prev) => ({
          ...prev,
          downloadCount: (prev.downloadCount || 0) + 1,
        }));
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Download failed.'));
    } finally {
      setDownloading(false);
    }
  };

  const handleToggleBookmark = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to bookmark resources.');
      navigate('/login');
      return;
    }

    setBookmarking(true);
    try {
      if (resource.isBookmarked) {
        await interactionService.removeBookmark(resource._id);
        toast.success('Removed from bookmarks');
      } else {
        await interactionService.addBookmark(resource._id);
        toast.success('Added to bookmarks');
      }
      setResource((prev) => ({ ...prev, isBookmarked: !prev.isBookmarked }));
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBookmarking(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="animate-pulse space-y-6">
          <div className="h-6 w-32 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-48 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-40 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Resource not found
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          This material may have been removed or is pending moderation approval.
        </p>
        <Link to="/library" className="mt-6 inline-block">
          <Button variant="primary">Back to Library</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/library"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Resource Library
      </Link>

      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">{resource.category}</Badge>
            <Badge variant="secondary">{resource.resourceType}</Badge>
            <Badge variant="neutral">{resource.academicYear}</Badge>
            {resource.status !== 'APPROVED' && <StatusBadge status={resource.status} />}
          </div>

          {resource.status === 'APPROVED' && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleToggleBookmark}
                loading={bookmarking}
              >
                <Bookmark
                  className={`h-4 w-4 ${resource.isBookmarked ? 'fill-indigo-600 text-indigo-600' : ''}`}
                />
                {resource.isBookmarked ? 'Bookmarked' : 'Bookmark'}
              </Button>
              {isAuthenticated && (
                <Button variant="ghost" size="sm" onClick={() => setReportOpen(true)}>
                  <Flag className="h-4 w-4 text-red-500" />
                  Report
                </Button>
              )}
            </div>
          )}
        </div>

        <h1 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          {resource.title}
        </h1>

        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <StarRating value={resource.averageRating} size="md" />
            <span className="font-semibold text-slate-900 dark:text-white">
              {resource.averageRating ? resource.averageRating.toFixed(1) : '0.0'}
            </span>
            <span>({resource.reviewCount || 0} reviews)</span>
          </div>
          <span>•</span>
          <span className="inline-flex items-center gap-1">
            <Download className="h-4 w-4 text-indigo-500" />
            {resource.downloadCount || 0} downloads
          </span>
        </div>

        <p className="mt-6 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
          {resource.description}
        </p>

        {/* Metadata Grid */}
        <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-center gap-3">
            <FileText className="h-4 w-4 shrink-0 text-indigo-500" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Subject</p>
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                {resource.subject}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <GraduationCap className="h-4 w-4 shrink-0 text-indigo-500" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Branch & Semester
              </p>
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                {resource.branch} (Sem {resource.semester})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <UserIcon className="h-4 w-4 shrink-0 text-indigo-500" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Uploaded By</p>
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                {resource.uploadedBy?.name || 'Student'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Calendar className="h-4 w-4 shrink-0 text-indigo-500" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Upload Date</p>
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                {formatDate(resource.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <HardDrive className="h-4 w-4 shrink-0 text-indigo-500" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">File Info</p>
              <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                {resource.resourceType} • {formatFileSize(resource.fileSize)}
              </p>
            </div>
          </div>
        </div>

        {/* Tags */}
        {resource.tags?.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Tag className="h-3.5 w-3.5 text-slate-400" />
            {resource.tags.map((tag) => (
              <Link
                key={tag}
                to={`/library?search=${encodeURIComponent(tag)}`}
                className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-slate-800 dark:text-slate-300"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        {/* Primary Action Buttons */}
        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-6 dark:border-slate-800">
          <Button size="lg" onClick={handleDownload} loading={downloading}>
            <Download className="h-4 w-4" />
            Download {resource.resourceType}
          </Button>
          {resource.resourceType === 'PDF' && (
            <Button variant="outline" size="lg" onClick={() => setPreviewOpen(true)}>
              <Eye className="h-4 w-4" />
              Preview PDF
            </Button>
          )}
        </div>
      </Card>

      {/* Reviews */}
      {resource.status === 'APPROVED' && (
        <div className="mt-8">
          <ReviewSection
            resourceId={resource._id}
            reviews={reviews}
            onReviewsChange={loadResourceAndReviews}
          />
        </div>
      )}

      <ReportModal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        resource={resource}
      />

      <PdfPreviewModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        resource={resource}
      />
    </div>
  );
}
