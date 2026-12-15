import { BookOpenCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Logo({ to = '/', size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const boxSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <span
        className={`${boxSize} flex items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm transition-transform group-hover:scale-105`}
      >
        <BookOpenCheck className={iconSize} />
      </span>
      <span className={`font-display font-bold tracking-tight text-slate-900 dark:text-white ${textSize}`}>
        Edu<span className="text-indigo-600 dark:text-indigo-400">Vault</span>
      </span>
    </Link>
  );
}
