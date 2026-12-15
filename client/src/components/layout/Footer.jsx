import { Link } from 'react-router-dom';
import { Logo } from '../common/Logo';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              A centralized digital academic repository empowering students to organize, discover,
              review, and share verified study materials across semesters and branches.
            </p>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Platform
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/library" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Browse Library
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard/upload"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  Upload Resource
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard/bookmarks"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  Saved Bookmarks
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Resources
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link
                  to="/library?category=Lecture+Notes"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  Lecture Notes
                </Link>
              </li>
              <li>
                <Link
                  to="/library?category=Question+Papers"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  Question Papers
                </Link>
              </li>
              <li>
                <Link
                  to="/library?category=Practical+Files"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  Practical Files
                </Link>
              </li>
              <li>
                <Link
                  to="/library?category=Presentations"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  Presentations
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} EduVault Academic Repository. Built for students.</p>
          <p>Moderated study resources • Secure academic sharing</p>
        </div>
      </div>
    </footer>
  );
}
