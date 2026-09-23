import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';

export default function AdminReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/reports');
      if (res.data.success) {
        setReports(res.data.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleResolve = async (reportId, status) => {
    try {
      await api.put(`/admin/reports/${reportId}/resolve`, {
        status,
        adminNote: `Resolved by admin on ${new Date().toLocaleDateString()}`,
      });
      fetchReports();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="border-b border-slate-800 pb-6">
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
          <AlertTriangle className="w-7 h-7 text-amber-400" />
          Flagged Content Reports
        </h1>
        <p className="text-slate-400 text-xs mt-1">Review user-submitted reports regarding fake listings, scams, or abuse</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="bg-slate-900 border border-slate-800 rounded-2xl h-28 animate-pulse" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
          <p className="text-sm font-semibold">No pending platform reports</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <div key={r._id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex items-start justify-between gap-6">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold uppercase">
                    {r.reason}
                  </span>
                  <span className="text-slate-500">Reported by {r.reporterId?.name || 'User'}</span>
                </div>
                <p className="text-xs text-slate-300 font-medium bg-slate-950 p-3 rounded-xl border border-slate-800">
                  "{r.description}"
                </p>
              </div>

              {r.status === 'pending' && (
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleResolve(r._id, 'resolved')}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold"
                  >
                    Resolve Report
                  </button>
                  <button
                    onClick={() => handleResolve(r._id, 'rejected')}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
