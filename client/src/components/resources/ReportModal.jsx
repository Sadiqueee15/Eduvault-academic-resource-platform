import { useState } from 'react';
import { toast } from 'sonner';
import { Modal } from '../common/Modal';
import { Select, Textarea } from '../common/FormFields';
import { Button } from '../common/Button';
import { interactionService } from '../../services/interactionService';
import { getErrorMessage } from '../../api/axios';
import { REPORT_REASONS } from '../../utils/formatters';

export function ReportModal({ isOpen, onClose, resource }) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!resource) return;
    setLoading(true);
    try {
      await interactionService.createReport({
        resourceId: resource._id,
        reason,
        description,
      });
      toast.success('Report submitted to administrators.');
      setDescription('');
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Report Resource"
      subtitle={resource?.title}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select label="Reason" value={reason} onChange={(e) => setReason(e.target.value)}>
          {REPORT_REASONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </Select>
        <Textarea
          label="Additional Details (Optional)"
          rows={3}
          placeholder="Describe why this resource should be reviewed by moderators..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" loading={loading}>
            Submit Report
          </Button>
        </div>
      </form>
    </Modal>
  );
}
