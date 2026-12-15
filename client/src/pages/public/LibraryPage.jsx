import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BookOpen, Filter, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { resourceService } from '../../services/resourceService';
import { interactionService } from '../../services/interactionService';
import { getErrorMessage } from '../../api/axios';
import { useDebounce } from '../../hooks/useDebounce';
import { FilterPanel } from '../../components/resources/FilterPanel';
import { ResourceCard } from '../../components/resources/ResourceCard';
import { CardSkeleton, EmptyState, Pagination } from '../../components/common/UiHelpers';
import { Button } from '../../components/common/Button';

export function LibraryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated, taxonomies } = useAuth();

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(searchInput, 350);

  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    branch: searchParams.get('branch') || '',
    semester: searchParams.get('semester') || '',
    subject: searchParams.get('subject') || '',
    resourceType: searchParams.get('resourceType') || '',
    academicYear: searchParams.get('academicYear') || '',
    sort: searchParams.get('sort') || 'latest',
    page: Number.parseInt(searchParams.get('page'), 10) || 1,
  });

  const [resources, setResources] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [bookmarkLoadingId, setBookmarkLoadingId] = useState(null);

  const fetchResources = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: filters.page,
        limit: 12,
        sort: filters.sort,
      };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (filters.category) params.category = filters.category;
      if (filters.branch) params.branch = filters.branch;
      if (filters.semester) params.semester = filters.semester;
      if (filters.subject) params.subject = filters.subject;
      if (filters.resourceType) params.resourceType = filters.resourceType;
      if (filters.academicYear) params.academicYear = filters.academicYear;

      const res = await resourceService.getAll(params);
      setResources(res.data.resources || []);
      setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load resources.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filters]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  useEffect(() => {
    const nextParams = new URLSearchParams();
    if (debouncedSearch.trim()) nextParams.set('search', debouncedSearch.trim());
    if (filters.category) nextParams.set('category', filters.category);
    if (filters.branch) nextParams.set('branch', filters.branch);
    if (filters.semester) nextParams.set('semester', filters.semester);
    if (filters.subject) nextParams.set('subject', filters.subject);
    if (filters.resourceType) nextParams.set('resourceType', filters.resourceType);
    if (filters.academicYear) nextParams.set('academicYear', filters.academicYear);
    if (filters.sort !== 'latest') nextParams.set('sort', filters.sort);
    if (filters.page > 1) nextParams.set('page', String(filters.page));
    setSearchParams(nextParams, { replace: true });
  }, [debouncedSearch, filters, setSearchParams]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: 1,
    }));
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setFilters({
      category: '',
      branch: '',
      semester: '',
      subject: '',
      resourceType: '',
      academicYear: '',
      sort: 'latest',
      page: 1,
    });
  };

  const handleToggleBookmark = async (resource) => {
    if (!isAuthenticated) {
      toast.info('Please log in to bookmark resources.');
      navigate('/login');
      return;
    }

    setBookmarkLoadingId(resource._id);
    try {
      if (resource.isBookmarked) {
        await interactionService.removeBookmark(resource._id);
        toast.success('Removed from bookmarks');
      } else {
        await interactionService.addBookmark(resource._id);
        toast.success('Saved to bookmarks');
      }
      setResources((prev) =>
        prev.map((item) =>
          item._id === resource._id ? { ...item, isBookmarked: !item.isBookmarked } : item
        )
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBookmarkLoadingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
            Academic Resource Library
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Browse verified notes, question papers, practical files, and presentations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            size="md"
            className="lg:hidden"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
          >
            <Filter className="h-4 w-4" />
            Filters
          </Button>
          <select
            aria-label="Sort resources"
            value={filters.sort}
            onChange={(e) => handleFilterChange('sort', e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="latest">Latest Uploads</option>
            <option value="downloads">Most Downloaded</option>
            <option value="rating">Highest Rated</option>
            <option value="alphabetical">Alphabetical (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6 flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setFilters((prev) => ({ ...prev, page: 1 }));
            }}
            placeholder="Search by title, subject, description, category, or tags..."
            className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-10 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:col-span-3 lg:block">
          <FilterPanel
            filters={filters}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            taxonomies={taxonomies}
          />
        </aside>

        {/* Mobile Filters */}
        {mobileFiltersOpen && (
          <div className="lg:hidden">
            <FilterPanel
              filters={filters}
              onChange={handleFilterChange}
              onReset={handleResetFilters}
              taxonomies={taxonomies}
            />
          </div>
        )}

        {/* Results Grid */}
        <div className="lg:col-span-9">
          <div className="mb-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              Showing <strong className="text-slate-800 dark:text-slate-200">{resources.length}</strong>{' '}
              of <strong className="text-slate-800 dark:text-slate-200">{pagination.total}</strong>{' '}
              approved materials
            </span>
          </div>

          {loading ? (
            <CardSkeleton count={6} />
          ) : resources.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No matching resources found"
              description="Try adjusting your search keywords or clearing some active filters."
              action={
                <Button variant="outline" onClick={handleResetFilters}>
                  Clear All Filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {resources.map((resource) => (
                  <ResourceCard
                    key={resource._id}
                    resource={resource}
                    onToggleBookmark={handleToggleBookmark}
                    bookmarkLoading={bookmarkLoadingId === resource._id}
                  />
                ))}
              </div>

              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={(nextPage) => setFilters((prev) => ({ ...prev, page: nextPage }))}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
