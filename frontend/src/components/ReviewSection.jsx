import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import API from '../api/axiosConfig';
function StarPicker({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          className="text-2xl leading-none transition-transform hover:scale-110 focus:outline-none"
        >
          <span className={(hovered || value) >= n ? 'text-yellow-400' : 'text-gray-300'}>★</span>
        </button>
      ))}
    </div>
  );
}
export function StarDisplay({ rating, size = 'sm' }) {
  const sz = size === 'lg' ? 'text-xl' : 'text-sm';
  return (
    <span className={`${sz} leading-none`}>
      {[1, 2, 3, 4, 5].map(n => (
        <span key={n} className={rating >= n ? 'text-yellow-400' : 'text-gray-300'}>★</span>
      ))}
    </span>
  );
}
export default function ReviewSection({ shopId }) {
  const { isLoggedIn, isUser } = useAuth();

  const [reviews,    setReviews]    = useState([]);
  const [myReview,   setMyReview]   = useState(null);
  const [loadingR,   setLoadingR]   = useState(true);
  const [showForm,   setShowForm]   = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form,       setForm]       = useState({ rating: 0, comment: '' });

  // Load reviews + user's own review
  useEffect(() => {
    if (!shopId) return;
    loadReviews();
    if (isLoggedIn && isUser) loadMyReview();
  }, [shopId, isLoggedIn]);

  const loadReviews = async () => {
    setLoadingR(true);
    try {
      const r = await API.get(`/api/reviews/shop/${shopId}`);
      setReviews(r.data.data);
    } catch { /* silent */ }
    finally { setLoadingR(false); }
  };

  const loadMyReview = async () => {
    try {
      const r = await API.get(`/api/reviews/my/${shopId}`);
      if (r.data.data) {
        setMyReview(r.data.data);
        setForm({ rating: r.data.data.rating, comment: r.data.data.comment || '' });
      }
    } catch { /* silent */ }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.rating) { toast.error('Please select a star rating'); return; }
    setSubmitting(true);
    try {
      await API.post('/api/reviews', { shopId, rating: form.rating, comment: form.comment });
      toast.success(myReview ? 'Review updated!' : 'Review submitted!');
      setShowForm(false);
      loadReviews();
      loadMyReview();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete your review?')) return;
    try {
      await API.delete(`/api/reviews/${myReview._id}`);
      toast.success('Review deleted');
      setMyReview(null);
      setForm({ rating: 0, comment: '' });
      setShowForm(false);
      loadReviews();
    } catch { toast.error('Could not delete review'); }
  };

  // Average from live list
  const avg = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="mt-8">
      <div className="border-t border-gray-200 pt-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-gray-900">Customer Reviews</h2>
            {avg
              ? <p className="text-sm text-gray-500 mt-0.5">
                  <StarDisplay rating={Math.round(avg)} /> {avg} / 5 &nbsp;·&nbsp; {reviews.length} review{reviews.length !== 1 ? 's' : ''}
                </p>
              : <p className="text-sm text-gray-500 mt-0.5">No reviews yet</p>
            }
          </div>

          {/* Write / Edit review button */}
          {isLoggedIn && isUser && !showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="px-4 py-2 border border-blue-600 text-blue-600 text-sm font-medium rounded-md hover:bg-blue-50 transition-colors"
            >
              {myReview ? 'Edit my review' : 'Write a review'}
            </button>
          )}
          {!isLoggedIn && (
            <Link to="/login" className="text-sm text-blue-600 hover:underline">
              Sign in to write a review
            </Link>
          )}
        </div>

        {/* Review form */}
        {showForm && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-5">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">
              {myReview ? 'Update your review' : 'Share your experience'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Rating *</label>
                <StarPicker value={form.rating} onChange={v => setForm(f => ({ ...f, rating: v }))} />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Comment (optional)</label>
                <textarea
                  value={form.comment}
                  onChange={e => setForm(f => ({ ...f, comment: e.target.value }))}
                  rows={3}
                  maxLength={400}
                  placeholder="How was your experience with this shop? Quality, delivery, freshness..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:border-blue-500 outline-none resize-none"
                />
                <p className="text-right text-xs text-gray-400">{form.comment.length}/400</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 py-2 border border-gray-300 text-gray-600 text-sm rounded-md hover:bg-gray-100">
                  Cancel
                </button>
                {myReview && (
                  <button type="button" onClick={handleDelete}
                    className="px-4 py-2 border border-red-300 text-red-600 text-sm rounded-md hover:bg-red-50">
                    Delete
                  </button>
                )}
                <button type="submit" disabled={submitting || !form.rating}
                  className="flex-1 py-2 bg-blue-600 text-white text-sm font-semibold rounded-md hover:bg-blue-700 disabled:opacity-60 transition-colors">
                  {submitting ? 'Submitting...' : myReview ? 'Update' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Review list */}
        {loadingR ? (
          <p className="text-sm text-gray-400 py-4">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="text-sm text-gray-400 py-4">
            No reviews yet. {isLoggedIn && isUser ? 'Be the first to review this shop!' : ''}
          </p>
        ) : (
          <div className="space-y-4">
            {reviews.map(review => (
              <div key={review._id} className={`pb-4 border-b border-gray-100 last:border-0 ${myReview?._id === review._id ? 'bg-blue-50 rounded-lg px-3 pt-3' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {/* Avatar initials */}
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center shrink-0">
                      {review.user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 leading-tight">
                        {review.user?.name || 'Customer'}
                        {myReview?._id === review._id && (
                          <span className="ml-2 text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-medium">You</span>
                        )}
                      </p>
                      <StarDisplay rating={review.rating} />
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 shrink-0">
                    {new Date(review.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                {review.comment && (
                  <p className="text-sm text-gray-700 mt-2 ml-10 leading-relaxed">{review.comment}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
