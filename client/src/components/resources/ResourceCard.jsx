import { Link } from 'react-router-dom';
import {
  Bookmark,
  Download,
  FileText,
  GraduationCap,
  Star,
} from 'lucide-react';
import { Badge } from '../common/CardBadge';
import { formatDate, formatFileSize } from '../../utils/formatters';

const FILE_TYPE_COLORS = {
  PDF: 'danger',
  PPT: 'warning',
  PPTX: 'warning',
  DOC: 'primary',
  DOCX: 'primary',
};

export function ResourceCard({ resource, onToggleBookmark, bookmarkLoading = false }) {
  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-card dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="primary">{resource.category}</Badge>
            <Badge variant={FILE_TYPE_COLORS[resource.resourceType] || 'neutral'}>
              {resource.resourceType}
            </Badge>
          </div>
          {onToggleBookmark && (
            <button
              type="button"
              disabled={bookmarkLoading}
              onClick={() => onToggleBookmark(resource)}
              aria-label={resource.isBookmarked ? 'Remove bookmark' : 'Bookmark resource'}
              className={`rounded-lg p-1.5 transition-colors ${
                resource.isBookmarked
                  ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${resource.isBookmarked ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>

        <Link to={`/resources/${resource._id}`} className="block">
          <h3 className="line-clamp-2 font-display text-base font-bold text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
            {resource.title}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
          {resource.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
            <FileText className="h-3.5 w-3.5 text-indigo-500" />
            {resource.subject}
          </span>
          <span className="inline-flex items-center gap-1">
            <GraduationCap className="h-3.5 w-3.5" />
            Sem {resource.semester} • {resource.branch}
          </span>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800">
        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {resource.averageRating ? resource.averageRating.toFixed(1) : '0.0'}
            <span className="text-slate-400">({resource.reviewCount || 0})</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Download className="h-3.5 w-3.5" />
            {resource.downloadCount || 0}
          </span>
          <span className="hidden sm:inline">{formatFileSize(resource.fileSize)}</span>
        </div>

        <Link
          to={`/resources/${resource._id}`}
          className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
        >
          View Details →
        </Link>
      </div>

      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
        <span className="truncate">By {resource.uploadedBy?.name || 'Student'}</span>
        <span>{formatDate(resource.createdAt)}</span>
      </div>
    </article>
  );
}
