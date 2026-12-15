import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  FileCheck2,
  FolderSearch,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Users,
} from 'lucide-react';
import { resourceService } from '../../services/resourceService';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/CardBadge';
import { ResourceCard } from '../../components/resources/ResourceCard';
import { CardSkeleton } from '../../components/common/UiHelpers';

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Admin-Moderated Quality',
    description:
      'Every uploaded note, paper, and presentation is reviewed before publishing so students only see accurate, syllabus-aligned materials.',
  },
  {
    icon: FolderSearch,
    title: 'Precision Search & Filters',
    description:
      'Filter instantaneously across branches, semesters, subjects, academic years, and file types to find exam materials in seconds.',
  },
  {
    icon: Award,
    title: 'Peer Ratings & Reviews',
    description:
      'Students rate and review materials after studying them, helping the best lecture notes and solved papers rise to the top.',
  },
  {
    icon: Layers,
    title: 'Personal Study Vault',
    description:
      'Bookmark essential resources, track your download history, and monitor your own contributions from one unified workspace.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: UploadCloud,
    title: 'Upload Study Materials',
    description:
      'Students share lecture notes, PPTs, lab files, or previous-year papers in PDF, DOC, or PPT formats.',
  },
  {
    step: '02',
    icon: FileCheck2,
    title: 'Moderation & Verification',
    description:
      'Administrators verify file clarity, subject categorization, and academic relevance before approval.',
  },
  {
    step: '03',
    icon: Download,
    title: 'Discover, Bookmark & Learn',
    description:
      'Peer students search, preview PDFs, download verified files, bookmark favorites, and leave helpful reviews.',
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState(null);
  const [trending, setTrending] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      try {
        const [statsRes, trendingRes, recentRes] = await Promise.all([
          resourceService.getPublicStats(),
          resourceService.getTrending(3),
          resourceService.getRecent(3),
        ]);
        if (!active) return;
        setStats(statsRes.data);
        setTrending(trendingRes.data.resources || []);
        setRecent(recentRes.data.resources || []);
      } catch {
        // Keep graceful empty state if API is offline
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/library?search=${encodeURIComponent(trimmed)}` : '/library');
  };

  const defaultSubjects = [
    'Data Structures & Algorithms',
    'Database Management Systems',
    'Operating Systems',
    'Computer Networks',
    'Machine Learning',
    'Software Engineering',
  ];

  const popularSubjects =
    stats?.popularSubjects?.length > 0
      ? stats.popularSubjects
      : defaultSubjects.map((s) => ({ subject: s, count: null }));

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Centralized Academic Repository for College Students
            </div>

            <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
              Organize, discover & share{' '}
              <span className="text-indigo-600 dark:text-indigo-400">verified study materials</span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-400 sm:text-lg">
              EduVault brings lecture notes, previous-year question papers, lab manuals, and
              presentations into one structured, peer-reviewed academic library.
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="mx-auto mt-8 flex max-w-2xl flex-col gap-2.5 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notes, subjects, question papers, or tags..."
                  className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 pl-11 pr-4 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <Button type="submit" size="lg" className="h-12 px-6">
                Search Library
              </Button>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link to="/library">
                <Button variant="outline" size="md">
                  <BookOpen className="h-4 w-4" />
                  Browse All Resources
                </Button>
              </Link>
              <Link to={isAuthenticated ? '/dashboard/upload' : '/register'}>
                <Button variant="secondary" size="md">
                  <UploadCloud className="h-4 w-4" />
                  {isAuthenticated ? 'Upload Study Material' : 'Join & Contribute'}
                </Button>
              </Link>
            </div>
          </div>

          {/* Live Platform Stats */}
          <div className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-3">
            <Card className="p-5 text-center">
              <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <BookOpen className="h-5 w-5" />
              </div>
              <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {stats ? stats.totalResources.toLocaleString() : '—'}
              </p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Approved Resources
              </p>
            </Card>

            <Card className="p-5 text-center">
              <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
                <Users className="h-5 w-5" />
              </div>
              <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {stats ? stats.totalStudents.toLocaleString() : '—'}
              </p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Registered Students
              </p>
            </Card>

            <Card className="col-span-2 p-5 text-center sm:col-span-1">
              <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                <Download className="h-5 w-5" />
              </div>
              <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {stats ? stats.totalDownloads.toLocaleString() : '—'}
              </p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Total Downloads
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Popular Subjects */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Popular Subjects
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Jump straight into curated materials by core academic subject.
            </p>
          </div>
          <Link
            to="/library"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
          >
            View all subjects <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {popularSubjects.map((item) => (
            <Link
              key={item.subject}
              to={`/library?subject=${encodeURIComponent(item.subject)}`}
              className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-soft transition-all hover:border-indigo-300 hover:shadow-card dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
            >
              <span className="truncate text-sm font-semibold text-slate-800 group-hover:text-indigo-600 dark:text-slate-200 dark:group-hover:text-indigo-400">
                {item.subject}
              </span>
              {item.count !== null ? (
                <span className="ml-2 shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {item.count}
                </span>
              ) : (
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-indigo-500" />
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured / Trending Resources */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Featured Academic Resources
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Most downloaded and highest-rated materials trusted by peers.
            </p>
          </div>
          <Link
            to="/library?sort=downloads"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
          >
            Explore top rated →
          </Link>
        </div>

        {loading ? (
          <CardSkeleton count={3} />
        ) : trending.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {trending.map((res) => (
              <ResourceCard key={res._id} resource={res} />
            ))}
          </div>
        ) : (
          <Card className="p-8 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No approved resources published yet. Sign up and upload the first study resource!
            </p>
          </Card>
        )}
      </section>

      {/* Recently Uploaded Materials */}
      {recent.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Recently Uploaded
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Freshly reviewed study notes and question papers added to the vault.
              </p>
            </div>
            <Link
              to="/library?sort=latest"
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              View latest →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {recent.map((res) => (
              <ResourceCard key={res._id} resource={res} />
            ))}
          </div>
        </section>
      )}

      {/* Feature Highlights */}
      <section className="border-y border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              Designed for serious academic collaboration
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Built with moderation workflows, structured metadata, and secure cloud storage.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <Card key={feat.title} className="p-6">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {feat.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            How EduVault Works
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            A streamlined workflow that keeps every shared document trustworthy.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.step} className="relative p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-2xl font-extrabold text-slate-200 dark:text-slate-800">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.description}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-indigo-200 bg-indigo-600 px-6 py-12 text-center text-white shadow-card dark:border-indigo-900 sm:px-12">
          <CheckCircle2 className="mx-auto mb-3 h-8 w-8 text-indigo-200" />
          <h2 className="font-display text-2xl font-bold sm:text-3xl">
            Ready to ace your semester?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-indigo-100 sm:text-base">
            Create your free student account to download verified notes, bookmark key materials, and
            contribute to your campus repository.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to={isAuthenticated ? '/dashboard' : '/register'}>
              <Button className="bg-white text-indigo-700 hover:bg-indigo-50" size="lg">
                {isAuthenticated ? 'Go to Dashboard' : 'Create Student Account'}
              </Button>
            </Link>
            <Link to="/library">
              <Button
                variant="outline"
                size="lg"
                className="border-indigo-300 bg-transparent text-white hover:bg-indigo-700"
              >
                Browse Library
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
