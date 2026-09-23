import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Shield, MapPin, Cpu, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4 text-cyan-200" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">AI Lost & Found</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Find What Matters. Faster. Real-world multi-signal AI platform matching lost and found items using visual similarity, text semantics, location Haversine scoring, and temporal decay.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Platform</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/discovery" className="hover:text-cyan-400 transition-colors">
                  Explore Items
                </Link>
              </li>
              <li>
                <Link to="/lost-items/create" className="hover:text-rose-400 transition-colors">
                  Report Lost Item
                </Link>
              </li>
              <li>
                <Link to="/found-items/create" className="hover:text-emerald-400 transition-colors">
                  Report Found Item
                </Link>
              </li>
              <li>
                <Link to="/matches" className="hover:text-purple-400 transition-colors">
                  AI Matching Engine
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust & Safety */}
          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Trust & Safety</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-1.5 text-slate-400">
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                Hidden Ownership Verification
              </li>
              <li className="flex items-center gap-1.5 text-slate-400">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                Approximate Location Privacy
              </li>
              <li className="flex items-center gap-1.5 text-slate-400">
                <Cpu className="w-3.5 h-3.5 text-purple-400" />
                Algorithmic Transparency
              </li>
            </ul>
          </div>

          {/* Technology & Compliance */}
          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Engine Architecture</h4>
            <p className="text-slate-400 text-xs leading-relaxed mb-3">
              Powered by Node.js, Express, MongoDB Atlas, Vision AI, TF-IDF semantic embeddings, and Haversine geographic scoring.
            </p>
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-[10px] text-cyan-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              AI Matching Engine Active
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} AI Lost & Found Inc. All rights reserved.</p>
          <p className="flex items-center gap-1 mt-2 sm:mt-0">
            Built with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for real-world impact.
          </p>
        </div>
      </div>
    </footer>
  );
}
