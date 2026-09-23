import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import LocationPicker from '../components/LocationPicker';
import { PlusCircle, Upload, Sparkles, MapPin, AlertCircle } from 'lucide-react';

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

export default function ReportLost() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    category: 'Electronics',
    description: '',
    dateLost: new Date().toISOString().split('T')[0],
    timeLost: '12:00',
    location: '',
    latitude: 13.0827,
    longitude: 80.2707,
    locationDescription: '',
    color: '',
    brand: '',
    model: '',
    identifyingFeatures: '',
    condition: 'Used',
    reward: '0',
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

      const res = await api.post('/lost-items', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        navigate(`/lost-items/${res.data.data.item._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit report. Check inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div className="border-b border-slate-800 pb-6">
        <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold">
          Lost Item Report
        </span>
        <h1 className="text-3xl font-extrabold text-white mt-2">Report a Lost Item</h1>
        <p className="text-slate-400 text-xs mt-1">
          Provide accurate details to enable instant AI candidate matching against found items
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
              placeholder="e.g. Black Samsung Galaxy S23 Ultra"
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
          <label className="block text-slate-300 font-semibold mb-1">Detailed Description *</label>
          <textarea
            name="description"
            rows="4"
            required
            placeholder="Describe unique features, condition, scratches, protective case, etc."
            value={formData.description}
            onChange={handleChange}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:border-cyan-500 focus:outline-none"
          />
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Date Lost *</label>
            <input
              type="date"
              name="dateLost"
              required
              value={formData.dateLost}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Approximate Time</label>
            <input
              type="time"
              name="timeLost"
              value={formData.timeLost}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Location & Map */}
        <div className="space-y-4 bg-slate-950 p-4 rounded-2xl border border-slate-800">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Location Name / Address *</label>
            <input
              type="text"
              name="location"
              required
              placeholder="e.g. Chennai Central Railway Station"
              value={formData.location}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <LocationPicker latitude={formData.latitude} longitude={formData.longitude} onChangeLocation={handleLocationChange} />
        </div>

        {/* Color, Brand, Model */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Color</label>
            <input
              type="text"
              name="color"
              placeholder="e.g. Black / Blue"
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
              placeholder="e.g. Samsung / Apple / Fossil"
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
              placeholder="e.g. Galaxy S23 Ultra"
              value={formData.model}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Identifying Features & Reward */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Identifying Features</label>
            <input
              type="text"
              name="identifyingFeatures"
              placeholder="e.g. Cracked screen upper corner, blue bumper case"
              value={formData.identifyingFeatures}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Optional Reward ($)</label>
            <input
              type="number"
              name="reward"
              value={formData.reward}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Image Upload Dropzone */}
        <div>
          <label className="block text-slate-300 font-semibold mb-1">Upload Item Photos (Up to 5)</label>
          <div className="bg-slate-950 border-2 border-dashed border-slate-800 rounded-2xl p-6 text-center space-y-2">
            <Upload className="w-8 h-8 text-cyan-400 mx-auto" />
            <p className="text-slate-400 text-xs">Select JPEG, PNG, or WEBP photos (Max 5MB each)</p>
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
          className="w-full py-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-400 hover:to-pink-500 shadow-xl shadow-rose-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>Submit Report & Execute AI Matching Engine</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
