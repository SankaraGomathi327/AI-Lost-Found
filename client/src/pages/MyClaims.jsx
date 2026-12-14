
import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import {
  ShieldCheck,
  FileCheck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MessageSquare,
  ArrowRight,
  Loader2
} from 'lucide-react';

export default function MyClaims() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const itemIdParam = searchParams.get('itemId');
  const itemTypeParam = searchParams.get('itemType') || 'FoundItem';
  const matchIdParam = searchParams.get('matchId');

  const currentUserId = String(user?._id || user?.id || '');

  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(!!itemIdParam);
  const [submitting, setSubmitting] = useState(false);
  const [reviewingId, setReviewingId] = useState(null);
  const [modalError, setModalError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [formData, setFormData] = useState({
    itemId: itemIdParam || '',
    itemType: itemTypeParam,
    matchId: matchIdParam || '',
    description: '',
    hiddenAnswer: '',
    serialNumber: '',
    additionalDetails: '',
  });

  const fetchClaims = useCallback(async () => {
    setLoading(true);

    try {
      const res = await api.get('/claims');

      if (res.data.success) {
        setClaims(res.data.data || []);
      }
    } catch (err) {
      console.error('Fetch claims error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClaims();
  }, [fetchClaims]);

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError('');
    setSuccessMessage('');

    try {
      const res = await api.post('/claims', formData);

      if (res.data.success) {
        setShowCreateModal(false);
        setSuccessMessage('Your ownership claim was submitted successfully!');

        setFormData({
          itemId: '',
          itemType: 'FoundItem',
          matchId: '',
          description: '',
          hiddenAnswer: '',
          serialNumber: '',
          additionalDetails: '',
        });

        await fetchClaims();
      }
    } catch (err) {
      setModalError(
        err.response?.data?.message || 'Failed to submit claim.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewClaim = async (claimId, status) => {
    const action = status === 'approved' ? 'approve' : 'reject';

    if (!window.confirm(`Are you sure you want to ${action} this claim?`)) {
      return;
    }

    setReviewingId(claimId);
    setSuccessMessage('');

    try {
      const res = await api.put(`/claims/${claimId}/review`, { status });

      if (res.data.success) {
        setSuccessMessage(`Claim ${status} successfully.`);
        await fetchClaims();
      }
    } catch (err) {
      alert(
        err.response?.data?.message || `Unable to ${action} claim.`
      );
    } finally {
      setReviewingId(null);
    }
  };

  const getOwnerId = (claim) => {
    const owner = claim.ownerId;
    return String(owner?._id || owner?.id || owner || '');
  };

  const getClaimantId = (claim) => {
    const claimant = claim.claimantId;
    return String(claimant?._id || claimant?.id || claimant || '');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold">
            Ownership Claims & Evidence
          </span>

          <h1 className="text-3xl font-extrabold text-white mt-2">
            Item Claims & Verification
          </h1>

          <p className="text-slate-400 text-xs mt-1">
            Manage submitted claims, verify proof of ownership, and unlock safe direct messages.
          </p>
        </div>

        <button
          onClick={() => {
            setModalError('');
            setShowCreateModal(true);
          }}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 flex items-center gap-2"
        >
          <ShieldCheck className="w-4 h-4" />
          Submit New Claim
        </button>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          {successMessage}
        </div>
      )}

      {/* Claims List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-slate-900 border border-slate-800 rounded-2xl h-32 animate-pulse"
            />
          ))}
        </div>
      ) : claims.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto">
            <FileCheck className="w-8 h-8" />
          </div>

          <h3 className="text-xl font-bold text-white">
            No Claims Recorded
          </h3>

          <p className="text-slate-400 text-xs max-w-sm mx-auto">
            When you claim an item or receive an ownership claim on a found item, it will appear here for review.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {claims.map((claim) => {
            const isClaimOwner =
              getOwnerId(claim) === currentUserId;

            const isClaimant =
              getClaimantId(claim) === currentUserId;

            const itemId =
              claim.itemId?._id || claim.itemId;

            const itemTitle =
              claim.itemId?.title || `Item #${String(itemId || '').substring(0, 8)}`;

            return (
              <div
                key={claim._id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-slate-700 transition-all"
              >
                <div className="space-y-3 flex-1 min-w-0">

                  <div className="flex flex-wrap items-center gap-3">
                    <StatusBadge status={claim.status} />

                    <span className="text-xs text-slate-500">
                      Submitted {new Date(claim.createdAt).toLocaleDateString()}
                    </span>

                    <span className="px-2 py-1 rounded-lg bg-slate-800 text-slate-300 text-[10px] font-semibold">
                      {claim.itemType === 'FoundItem' ? 'FOUND ITEM' : 'LOST ITEM'}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white">
                    {itemTitle}
                  </h3>

                  <p className="text-xs text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <span className="font-semibold text-slate-400">
                      Claimant Evidence:
                    </span>{' '}
                    "{claim.evidence?.description || 'No description provided'}"
                  </p>

                  {claim.evidence?.hiddenAnswer && (
                    <p className="text-xs text-indigo-300 font-mono">
                      Verification Detail Provided:{' '}
                      {isClaimOwner || isClaimant
                        ? claim.evidence.hiddenAnswer
                        : 'Provided'}
                    </p>
                  )}

                  <p className="text-xs text-slate-500">
                    {isClaimOwner
                      ? 'You received this ownership claim.'
                      : 'You submitted this ownership claim.'}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto shrink-0">

                  {claim.status === 'approved' && (
                    <Link
                      to="/messages"
                      className="w-full md:w-auto px-5 py-2.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/30 text-xs font-bold flex items-center justify-center gap-2"
                    >
                      <MessageSquare className="w-4 h-4 text-cyan-400" />
                      Open Safe Messages
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}

                  {claim.status === 'pending' && isClaimOwner && (
                    <div className="flex gap-2 w-full md:w-auto">

                      <button
                        onClick={() => handleReviewClaim(claim._id, 'approved')}
                        disabled={reviewingId === claim._id}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1"
                      >
                        {reviewingId === claim._id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                        Approve
                      </button>

                      <button
                        onClick={() => handleReviewClaim(claim._id, 'rejected')}
                        disabled={reviewingId === claim._id}
                        className="px-4 py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>

                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Submit Claim Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">

            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-cyan-400" />
                Submit Ownership Claim Evidence
              </h3>

              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {modalError && (
              <div className="p-3 bg-rose-500/20 text-rose-300 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleClaimSubmit} className="space-y-4 text-xs">

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  {formData.itemType === 'FoundItem' ? 'Found Item ID *' : 'Lost Item ID *'}
                </label>

                <input
                  type="text"
                  required
                  value={formData.itemId}
                  onChange={(e) =>
                    setFormData({ ...formData, itemId: e.target.value })
                  }
                  placeholder="Paste Item MongoDB ID"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Detailed Ownership Evidence *
                </label>

                <textarea
                  rows="3"
                  required
                  placeholder="Describe unique marks, serial numbers, wallpapers, contents, or purchase info..."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Answer to Hidden Verification Question
                </label>

                <input
                  type="text"
                  placeholder="e.g. Mountain sunset wallpaper / Initial AM"
                  value={formData.hiddenAnswer}
                  onChange={(e) =>
                    setFormData({ ...formData, hiddenAnswer: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Serial Number (Optional)
                </label>

                <input
                  type="text"
                  value={formData.serialNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, serialNumber: e.target.value })
                  }
                  placeholder="Enter serial number if available"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Additional Details (Optional)
                </label>

                <textarea
                  rows="2"
                  value={formData.additionalDetails}
                  onChange={(e) =>
                    setFormData({ ...formData, additionalDetails: e.target.value })
                  }
                  placeholder="Any other information that proves ownership..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-medium"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold disabled:opacity-50 flex items-center gap-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {submitting ? 'Submitting...' : 'Submit Claim'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
