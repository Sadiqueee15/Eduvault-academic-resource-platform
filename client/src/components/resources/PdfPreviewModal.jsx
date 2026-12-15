import { Modal } from '../common/Modal';
import { resourceService } from '../../services/resourceService';

export function PdfPreviewModal({ isOpen, onClose, resource }) {
  if (!resource) return null;

  const previewUrl = resourceService.getPreviewUrl(resource._id);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Preview: ${resource.title}`}
      subtitle={resource.originalFileName}
      size="xl"
    >
      <div className="h-[70vh] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950">
        <iframe
          title={resource.title}
          src={previewUrl}
          className="h-full w-full"
        />
      </div>
    </Modal>
  );
}
