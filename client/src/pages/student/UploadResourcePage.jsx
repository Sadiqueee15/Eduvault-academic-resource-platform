import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { resourceService } from '../../services/resourceService';
import { getErrorMessage } from '../../api/axios';
import { Card } from '../../components/common/CardBadge';
import { ResourceUploadForm } from '../../components/forms/ResourceUploadForm';

export function UploadResourcePage() {
  const navigate = useNavigate();

  const handleUpload = async (formData, onProgress) => {
    try {
      await resourceService.create(formData, onProgress);
      toast.success('Resource uploaded! It will appear publicly once approved by an admin.');
      navigate('/dashboard/uploads');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to upload resource.'));
      throw error;
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Upload Study Resource
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Contribute notes, presentations, practical files, or question papers to EduVault.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-sm text-indigo-900 dark:border-indigo-900/60 dark:bg-indigo-950/30 dark:text-indigo-200">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
        <div>
          <p className="font-semibold">Moderation Policy</p>
          <p className="mt-0.5 text-xs leading-relaxed opacity-90">
            All new uploads enter <strong>PENDING</strong> status and are verified by administrators
            before becoming visible in the public library. Ensure your file is legible and accurately
            tagged.
          </p>
        </div>
      </div>

      <Card className="p-6 sm:p-8">
        <ResourceUploadForm onSubmitForm={handleUpload} />
      </Card>
    </div>
  );
}
