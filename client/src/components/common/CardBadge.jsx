export function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900 ${className}`}
    >
      {children}
    </div>
  );
}

const BADGE_VARIANTS = {
  neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  primary: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300',
  secondary: 'bg-violet-50 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300',
  success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
  warning: 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300',
  danger: 'bg-red-50 text-red-700 dark:bg-red-950/70 dark:text-red-300',
};

export function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral} ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const map = {
    APPROVED: { variant: 'success', label: 'Approved' },
    PENDING: { variant: 'warning', label: 'Pending' },
    REJECTED: { variant: 'danger', label: 'Rejected' },
    OPEN: { variant: 'warning', label: 'Open' },
    UNDER_REVIEW: { variant: 'primary', label: 'Under Review' },
    RESOLVED: { variant: 'success', label: 'Resolved' },
    DISMISSED: { variant: 'neutral', label: 'Dismissed' },
  };
  const cfg = map[status] || { variant: 'neutral', label: status };
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}
