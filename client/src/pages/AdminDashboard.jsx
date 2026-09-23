import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import {
  ShieldAlert,
  Users,
  Search,
  Sparkles,
  FileCheck,
  CheckCircle2,
  TrendingUp,
  AlertTriangle,
  Award,
} from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const res = await api.get('/admin/dashboard');
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminStats();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 flex justify-center">
        <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Admin Header Navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-bold">
            Administrator Control Hub
          </span>
          <h1 className="text-3xl font-extrabold text-white mt-2">Platform Moderation & Analytics</h1>
          <p className="text-slate-400 text-xs mt-1">Real-time aggregation stats directly from MongoDB Atlas</p>
        </div>

        <div className="flex gap-2">
          <Link
            to="/admin/users"
            className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs font-semibold hover:bg-slate-800 flex items-center gap-1.5"
          >
            <Users className="w-4 h-4 text-cyan-400" />
            Manage Users ({stats.users?.total})
          </Link>

          <Link
            to="/admin/reports"
            className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs font-semibold hover:bg-slate-800 flex items-center gap-1.5"
          >
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            Pending Reports ({stats.reports?.pending})
          </Link>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Platform Users</span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="text-3xl font-black text-white">{stats.users?.total || 0}</p>
          <div className="flex gap-3 text-[11px] text-slate-400 pt-1">
            <span className="text-emerald-400 font-semibold">{stats.users?.active} Active</span>
            <span className="text-rose-400 font-semibold">{stats.users?.suspended} Suspended</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Reported Items</span>
            <Search className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-3xl font-black text-white">
            {(stats.items?.lostTotal || 0) + (stats.items?.foundTotal || 0)}
          </p>
          <div className="flex gap-3 text-[11px] text-slate-400 pt-1">
            <span className="text-rose-400">{stats.items?.lostTotal} Lost</span>
            <span className="text-emerald-400">{stats.items?.foundTotal} Found</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>AI Matches Generated</span>
            <Sparkles className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-3xl font-black text-purple-400">{stats.matches?.total || 0}</p>
          <div className="flex gap-3 text-[11px] text-slate-400 pt-1">
            <span className="text-purple-300 font-semibold">{stats.matches?.highConfidence} High Confidence</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Items Recovered</span>
            <CheckCircle2 className="w-4 h-4 text-teal-400" />
          </div>
          <p className="text-3xl font-black text-teal-400">{stats.items?.totalRecovered || 0}</p>
          <div className="flex gap-3 text-[11px] text-slate-400 pt-1">
            <span className="text-cyan-400 font-semibold">{stats.claims?.approved} Verified Claims</span>
          </div>
        </div>
      </div>

      {/* Analytics Aggregations Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Matching Success Analytics */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-purple-400" />
            AI Engine Performance Aggregations
          </h3>

          <div className="grid grid-cols-2 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div>
              <span className="text-xs text-slate-400">Average Match Confidence</span>
              <p className="text-2xl font-black text-cyan-400 mt-1">{stats.matches?.avgConfidenceScore}%</p>
            </div>
            <div>
              <span className="text-xs text-slate-400">Matching Success Rate</span>
              <p className="text-2xl font-black text-emerald-400 mt-1">{stats.matches?.matchingSuccessRate}%</p>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <h4 className="text-xs font-semibold text-slate-300">Match Confidence Level Breakdown</h4>
            <div className="space-y-2 text-xs">
              {stats.matches?.confidenceDistribution?.map((dist) => (
                <div key={dist._id} className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-slate-800">
                  <span className="text-slate-300 font-medium">{dist._id}</span>
                  <span className="text-purple-400 font-bold">{dist.count} matches</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
            Most Reported Item Categories
          </h3>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {stats.categoryBreakdown?.map((cat) => (
              <div key={cat._id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                <span className="text-slate-200 font-semibold">{cat._id}</span>
                <span className="text-cyan-400 font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/10">
                  {cat.count} listings
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
