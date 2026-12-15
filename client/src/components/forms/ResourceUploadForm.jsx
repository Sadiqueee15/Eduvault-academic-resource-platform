import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, FileText, UploadCloud, X } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { resourceFormSchema } from '../../validation/schemas';
import { ACADEMIC_YEARS, SEMESTERS, formatFileSize } from '../../utils/formatters';
import { Input, Select, Textarea } from '../common/FormFields';
import { Button } from '../common/Button';

const ALLOWED_EXTENSIONS = ['.pdf', '.ppt', '.pptx', '.doc', '.docx'];
const MAX_SIZE_BYTES = 20 * 1024 * 1024;

export function ResourceUploadForm({
  initialValues = null,
  onSubmitForm,
  isEdit = false,
  submitLabel = 'Upload & Submit for Review',
}) {
  const { user, taxonomies } = useAuth();
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [progress, setProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const categories = taxonomies?.categories || [];
  const subjects = taxonomies?.subjects || [];
  const branches = taxonomies?.branches || [];

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resourceFormSchema),
    defaultValues: {
      title: initialValues?.title || '',
      description: initialValues?.description || '',
      subject: initialValues?.subject || '',
      branch: initialValues?.branch || user?.branch || 'Computer Science & Engineering',
      semester: initialValues?.semester || user?.semester || 1,
      category: initialValues?.category || categories[0]?.name || 'Lecture Notes',
      academicYear: initialValues?.academicYear || ACADEMIC_YEARS[1],
      tags: Array.isArray(initialValues?.tags) ? initialValues.tags.join(', ') : '',
    },
  });

  const handleFileChange = (file) => {
    setFileError('');
    if (!file) {
      setSelectedFile(null);
      return;
    }

    const ext = `.${file.name.split('.').pop()?.toLowerCase()}`;
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setFileError('Invalid file format. Allowed: PDF, PPT, PPTX, DOC, DOCX.');
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setFileError('File exceeds maximum allowed size of 20 MB.');
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
  };

  const handleFormSubmit = async (values) => {
    if (!isEdit && !selectedFile) {
      setFileError('Please select a file to upload.');
      toast.error('Please select an academic file.');
      return;
    }

    const formData = new FormData();
    Object.entries(values).forEach(([key, val]) => {
      formData.append(key, val);
    });
    if (selectedFile) {
      formData.append('file', selectedFile);
      const ext = selectedFile.name.split('.').pop()?.toUpperCase();
      if (ext) formData.append('resourceType', ext);
    }

    setSubmitting(true);
    setProgress(0);
    try {
      await onSubmitForm(formData, (event) => {
        if (event.total) {
          setProgress(Math.round((event.loaded * 100) / event.total));
        }
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <Input
            label="Resource Title *"
            placeholder="e.g. Data Structures & Algorithms Complete Unit 1-5 Notes"
            error={errors.title?.message}
            {...register('title')}
          />
        </div>

        <div className="md:col-span-2">
          <Textarea
            label="Description *"
            rows={4}
            placeholder="Summarize the syllabus topics covered, professor/university context, and key chapters..."
            error={errors.description?.message}
            {...register('description')}
          />
        </div>

        <div>
          <Input
            label="Subject *"
            placeholder="e.g. Data Structures & Algorithms"
            list="upload-subjects-list"
            error={errors.subject?.message}
            {...register('subject')}
          />
          <datalist id="upload-subjects-list">
            {subjects.map((s) => (
              <option key={s._id || s.name} value={s.name} />
            ))}
          </datalist>
        </div>

        <div>
          <Select label="Category *" error={errors.category?.message} {...register('category')}>
            {categories.map((c) => (
              <option key={c._id || c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <Select label="Branch *" error={errors.branch?.message} {...register('branch')}>
            {branches.map((b) => (
              <option key={b._id || b.name} value={b.name}>
                {b.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select label="Semester *" error={errors.semester?.message} {...register('semester')}>
            {SEMESTERS.map((s) => (
              <option key={s} value={s}>
                Semester {s}
              </option>
            ))}
          </Select>

          <Select
            label="Academic Year *"
            error={errors.academicYear?.message}
            {...register('academicYear')}
          >
            {ACADEMIC_YEARS.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </Select>
        </div>

        <div className="md:col-span-2">
          <Input
            label="Tags (comma-separated)"
            placeholder="e.g. trees, graphs, sorting, exam-prep"
            hint="Add up to 10 searchable keywords separated by commas."
            error={errors.tags?.message}
            {...register('tags')}
          />
        </div>
      </div>

      {/* File Dropzone */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
          {isEdit ? 'Replace File (Optional)' : 'Academic File *'}
        </label>

        {selectedFile ? (
          <div className="flex items-center justify-between rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 dark:border-indigo-900 dark:bg-indigo-950/30">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {formatFileSize(selectedFile.size)} • Ready to upload
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedFile(null)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-red-600 dark:hover:bg-slate-800"
              aria-label="Remove selected file"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50/30 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-indigo-500">
            <UploadCloud className="mb-2 h-8 w-8 text-indigo-500" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Click to select a file from your device
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Supported: PDF, PPT, PPTX, DOC, DOCX • Max size 20 MB
            </p>
            <input
              type="file"
              className="hidden"
              accept=".pdf,.ppt,.pptx,.doc,.docx"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
            />
          </label>
        )}
        {fileError && <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{fileError}</p>}
        {isEdit && initialValues?.originalFileName && !selectedFile && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            Current file: {initialValues.originalFileName} ({formatFileSize(initialValues.fileSize)})
          </p>
        )}
      </div>

      {submitting && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
            <span>Uploading to secure storage...</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <Button type="submit" loading={submitting} size="lg">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
