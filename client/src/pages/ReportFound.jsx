import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import LocationPicker from '../components/LocationPicker';
import { PlusCircle, Upload, Sparkles, ShieldCheck, Lock, AlertCircle } from 'lucide-react';

const CATEGORIES = [
  'Electronics',
  'Mobile Phone',
  'Laptop',
  'Tablet',
  'Wallet',
  'ID / Documents',
  'Keys',
  'Bag / Backpack',
  'Jewelry',
  'Clothing',
  'Books',
  'Accessories',
  'Pets',
  'Vehicles',
  'Other',
];

export default function ReportFound() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    category: 'Electronics',
    description: '',
    dateFound: new Date().toISOString().split('T')[0],
    timeFound: '14:00',
    location: '',
    latitude: 13.0827,
    longitude: 80.2707,
    locationDescription: '',
    color: '',
    brand: '',
    model: '',
    identifyingFeatures: '',
    condition: 'Good',
    currentLocation: 'With Finder',
    sensitiveQuestion: 'What unique identifying detail or mark is on this item?',
    sensitiveAnswer: '',
  });
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLocationChange = (lat, lng) => {
    setFormData((prev) => ({ ...prev, latitude: lat, longitude: lng }));
  };

  const handleImageChange = (e) => {
    if (e.target.files) {
      setImages(Array.from(e.target.files));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        data.append(key, formData[key]);
      });

      images.forEach((img) => {
        data.append('images', img);
      });

      const res = await api.post('/found-items', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        navigate(`/found-items/${res.data.data.item._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit found report.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div className="border-b border-slate-800 pb-6">
        <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
          Found Item Report
        </span>
        <h1 className="text-3xl font-extrabold text-white mt-2">Report a Found Item</h1>
        <p className="text-slate-400 text-xs mt-1">
          Help reunite an item with its owner while keeping sensitive verification details safe
        </p>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 text-xs">
        {/* Title & Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Item Title *</label>
            <input
              type="text"
              name="title"
              required
              placeholder="e.g. Samsung Black Smartphone with Blue Cover"
              value={formData.title}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Category *</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:border-cyan-500 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-slate-300 font-semibold mb-1">Public Description *</label>
          <p className="text-[11px] text-slate-500 mb-1">
            Keep public description general (e.g., "Black wallet found near station" rather than listing full name inside).
          </p>
          <textarea
            name="description"
            rows="3"
            required
            placeholder="General description visible to public visitors..."
            value={formData.description}
            onChange={handleChange}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:border-cyan-500 focus:outline-none"
          />
        </div>

        {/* Sensitive Verification Details (HIDDEN FROM PUBLIC) */}
        <div className="bg-gradient-to-r from-indigo-950/40 via-slate-900 to-slate-900 border border-indigo-500/30 p-5 rounded-2xl space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
            <div>
              <h4 className="text-sm font-bold text-white">Hidden Ownership Verification (Private)</h4>
              <p className="text-[11px] text-slate-400">
                This question & answer will NOT be displayed publicly. Claimants must provide this answer to prove legitimate ownership.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-indigo-200 font-semibold mb-1 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-indigo-400" />
                Verification Question
              </label>
              <input
                type="text"
                name="sensitiveQuestion"
                required
                placeholder="e.g. What wallpaper image is on the lock screen?"
                value={formData.sensitiveQuestion}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-indigo-200 font-semibold mb-1 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-indigo-400" />
                Expected Correct Answer
              </label>
              <input
                type="text"
                name="sensitiveAnswer"
                required
                placeholder="e.g. Mountain sunset wallpaper"
                value={formData.sensitiveAnswer}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Date Found *</label>
            <input
              type="date"
              name="dateFound"
              required
              value={formData.dateFound}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Approximate Time</label>
            <input
              type="time"
              name="timeFound"
              value={formData.timeFound}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Location & Map */}
        <div className="space-y-4 bg-slate-950 p-4 rounded-2xl border border-slate-800">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Location Where Found *</label>
            <input
              type="text"
              name="location"
              required
              placeholder="e.g. Chennai Central Railway Station Helpdesk"
              value={formData.location}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <LocationPicker latitude={formData.latitude} longitude={formData.longitude} onChangeLocation={handleLocationChange} />
        </div>

        {/* Color, Brand, Model, Current Holding Location */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Color</label>
            <input
              type="text"
              name="color"
              placeholder="e.g. Black"
              value={formData.color}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Brand</label>
            <input
              type="text"
              name="brand"
              placeholder="e.g. Samsung"
              value={formData.brand}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Model</label>
            <input
              type="text"
              name="model"
              placeholder="e.g. Galaxy"
              value={formData.model}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Current Item Location</label>
            <input
              type="text"
              name="currentLocation"
              placeholder="e.g. With Finder / Station Security"
              value={formData.currentLocation}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Image Upload Dropzone */}
        <div>
          <label className="block text-slate-300 font-semibold mb-1">Upload Found Item Photos (Up to 5)</label>
          <div className="bg-slate-950 border-2 border-dashed border-slate-800 rounded-2xl p-6 text-center space-y-2">
            <Upload className="w-8 h-8 text-emerald-400 mx-auto" />
            <p className="text-slate-400 text-xs">Select photos of the found item (Max 5MB each)</p>
            <input type="file" multiple accept="image/*" onChange={handleImageChange} className="text-slate-400 text-xs mx-auto block" />
            {images.length > 0 && (
              <p className="text-emerald-400 font-semibold text-xs mt-2">{images.length} file(s) selected</p>
            )}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 shadow-xl shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>Submit Report & Search Potential Owners</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
