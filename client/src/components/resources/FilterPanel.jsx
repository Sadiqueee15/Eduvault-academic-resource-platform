import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { Select, Input } from '../common/FormFields';
import { Button } from '../common/Button';
import { ACADEMIC_YEARS, RESOURCE_TYPES, SEMESTERS } from '../../utils/formatters';

export function FilterPanel({ filters, onChange, onReset, taxonomies }) {
  const categories = taxonomies?.categories || [];
  const subjects = taxonomies?.subjects || [];
  const branches = taxonomies?.branches || [];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Filters
          </h3>
        </div>
        <Button variant="ghost" size="sm" onClick={onReset} className="text-xs">
          <RotateCcw className="h-3.5 w-3.5" />
          Clear
        </Button>
      </div>

      <div className="space-y-4">
        <Select
          label="Category"
          value={filters.category}
          onChange={(e) => onChange('category', e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id || c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </Select>

        <Select
          label="Branch"
          value={filters.branch}
          onChange={(e) => onChange('branch', e.target.value)}
        >
          <option value="">All Branches</option>
          {branches.map((b) => (
            <option key={b._id || b.name} value={b.name}>
              {b.name}
            </option>
          ))}
        </Select>

        <Select
          label="Semester"
          value={filters.semester}
          onChange={(e) => onChange('semester', e.target.value)}
        >
          <option value="">All Semesters</option>
          {SEMESTERS.map((sem) => (
            <option key={sem} value={sem}>
              Semester {sem}
            </option>
          ))}
        </Select>

        <div>
          <Input
            label="Subject"
            placeholder="e.g. Data Structures"
            value={filters.subject}
            onChange={(e) => onChange('subject', e.target.value)}
            list="filter-subject-suggestions"
          />
          <datalist id="filter-subject-suggestions">
            {subjects.map((s) => (
              <option key={s._id || s.name} value={s.name} />
            ))}
          </datalist>
        </div>

        <Select
          label="File Type"
          value={filters.resourceType}
          onChange={(e) => onChange('resourceType', e.target.value)}
        >
          <option value="">All Formats</option>
          {RESOURCE_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </Select>

        <Select
          label="Academic Year"
          value={filters.academicYear}
          onChange={(e) => onChange('academicYear', e.target.value)}
        >
          <option value="">All Years</option>
          {ACADEMIC_YEARS.map((yr) => (
            <option key={yr} value={yr}>
              {yr}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
