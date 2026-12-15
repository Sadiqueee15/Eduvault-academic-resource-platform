export const formatFileSize = (bytes) => {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** i;
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
};

export const formatDate = (dateInput) => {
  if (!dateInput) return '—';
  return new Date(dateInput).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const getInitials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'EV';

export const getPasswordStrength = (password = '') => {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 2) return { score, label: 'Weak', color: 'bg-red-500', text: 'text-red-600 dark:text-red-400' };
  if (score === 3) return { score, label: 'Fair', color: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-400' };
  if (score === 4) return { score, label: 'Good', color: 'bg-indigo-500', text: 'text-indigo-600 dark:text-indigo-400' };
  return { score, label: 'Strong', color: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400' };
};

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

export const RESOURCE_TYPES = ['PDF', 'PPT', 'PPTX', 'DOC', 'DOCX'];

export const ACADEMIC_YEARS = ['2026-27', '2025-26', '2024-25', '2023-24', '2022-23', '2021-22'];

export const REPORT_REASONS = [
  'Inappropriate Content',
  'Copyright Violation',
  'Incorrect / Outdated Material',
  'Corrupted / Unreadable File',
  'Spam / Duplicate',
  'Other',
];
