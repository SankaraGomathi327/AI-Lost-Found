import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { MapPin, Calendar, Tag, ArrowRight } from 'lucide-react';

export default function ItemCard({ item, type = 'lost' }) {
  if (!item) return null;

  const defaultImg =
    'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=800&auto=format&fit=crop';
  const imageUrl = item.images && item.images.length > 0 ? item.images[0].url : defaultImg;
  const isLost = type === 'lost';
  const detailPath = isLost ? `/lost-items/${item._id}` : `/found-items/${item._id}`;
  const dateStr = item.dateLost
    ? new Date(item.dateLost).toLocaleDateString()
    : item.dateFound
    ? new Date(item.dateFound).toLocaleDateString()
    : 'Unknown Date';

  return (
    <div className="group bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 hover:shadow-xl hover:shadow-cyan-500/5 transition-all flex flex-col h-full">
      {/* Image Thumbnail with Overlay Badges */}
      <div className="relative aspect-video w-full bg-slate-950 overflow-hidden">
        <img
          src={imageUrl}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.src = defaultImg;
          }}
        />
        <div className="absolute top-3 left-3">
          <span
            className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider shadow-md ${
              isLost
                ? 'bg-rose-500 text-white shadow-rose-500/30'
                : 'bg-emerald-500 text-white shadow-emerald-500/30'
            }`}
          >
            {isLost ? 'LOST' : 'FOUND'}
          </span>
        </div>

        <div className="absolute top-3 right-3">
          <StatusBadge status={item.status} />
        </div>

        {item.reward > 0 && (
          <div className="absolute bottom-3 right-3 bg-amber-500 text-slate-950 font-extrabold text-xs px-2.5 py-1 rounded-lg shadow-lg">
            Reward: ${item.reward}
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-cyan-400 mb-1">
            <Tag className="w-3.5 h-3.5" />
            <span>{item.category}</span>
            {item.brand && <span>• {item.brand}</span>}
          </div>

          <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
            {item.title}
          </h3>

          <p className="text-slate-400 text-xs mt-1.5 line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        </div>

        {/* Location & Date Footer */}
        <div className="pt-3 border-t border-slate-800/80 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-1 max-w-[65%] truncate">
              <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="truncate">{item.location}</span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <span>{dateStr}</span>
            </div>
          </div>

          <Link
            to={detailPath}
            className="w-full mt-2 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors group/btn"
          >
            <span>View Item & Matches</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
