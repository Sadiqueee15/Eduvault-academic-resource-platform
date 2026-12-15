import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { interactionService } from '../../services/interactionService';
import { getErrorMessage } from '../../api/axios';
import { formatDate, getInitials } from '../../utils/formatters';
import { StarRating } from './StarRating';
import { Button } from '../common/Button';
import { Textarea } from '../common/FormFields';
import { ConfirmDialog } from '../common/Modal';

export function ReviewSection({ resourceId, reviews, onReviewsChange }) {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const myReview = reviews.find((r) => r.user?._id === user?._id);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (comment.trim().length < 3) {
      toast.error('Please write at least 3 characters in your review.');
      return;
    }

    setSubmitting(true);
    try {
      await interactionService.createReview(resourceId, {
        rating,
        comment: comment.trim(),
      });
      toast.success('Review submitted!');
      setComment('');
      setRating(5);
      onReviewsChange?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (review) => {
    setEditingReviewId(review._id);
    setEditRating(review.rating);
    setEditComment(review.comment);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (editComment.trim().length < 3) {
      toast.error('Review comment must be at least 3 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await interactionService.updateReview(editingReviewId, {
        rating: editRating,
        comment: editComment.trim(),
      });
      toast.success('Review updated!');
      setEditingReviewId(null);
      onReviewsChange?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await interactionService.deleteReview(deleteTarget._id);
      toast.success('Review deleted.');
      setDeleteTarget(null);
      onReviewsChange?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Student Ratings & Reviews ({reviews.length})
        </h2>
      </div>

      {isAuthenticated ? (
        !myReview && (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/60"
          >
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Write a Review
            </h3>
            <div className="mt-3 flex items-center gap-3">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Your rating:
              </span>
              <StarRating value={rating} onChange={setRating} interactive size="lg" />
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                {rating} / 5
              </span>
            </div>
            <div className="mt-3">
              <Textarea
                rows={3}
                placeholder="How helpful were these notes or materials? Share constructive feedback..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>
            <div className="mt-3 flex justify-end">
              <Button type="submit" loading={submitting} size="sm">
                Submit Review
              </Button>
            </div>
          </form>
        )
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
          Please{' '}
          <Link to="/login" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
            sign in
          </Link>{' '}
          to rate and review this academic resource.
        </div>
      )}

      {reviews.length === 0 ? (
        <p className="py-4 text-sm text-slate-500 dark:text-slate-400">
          No reviews yet. Be the first student to review this resource!
        </p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const isOwner = review.user?._id === user?._id;
            const isEditing = editingReviewId === review._id;

            return (
              <div
                key={review._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                      {getInitials(review.user?.name)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {review.user?.name || 'Student'}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {review.user?.branch} • {formatDate(review.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <StarRating value={review.rating} size="sm" />
                    {(isOwner || isAdmin) && !isEditing && (
                      <div className="ml-2 flex items-center gap-1">
                        {isOwner && (
                          <button
                            type="button"
                            onClick={() => startEdit(review)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                            aria-label="Edit review"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(review)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                          aria-label="Delete review"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {isEditing ? (
                  <form onSubmit={handleUpdate} className="mt-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <StarRating
                        value={editRating}
                        onChange={setEditRating}
                        interactive
                        size="md"
                      />
                    </div>
                    <Textarea
                      rows={3}
                      value={editComment}
                      onChange={(e) => setEditComment(e.target.value)}
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingReviewId(null)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" size="sm" loading={submitting}>
                        Save Changes
                      </Button>
                    </div>
                  </form>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {review.comment}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Review"
        message="Are you sure you want to remove this review? This will update the resource rating."
        confirmText="Delete Review"
        loading={deleting}
      />
    </div>
  );
}
