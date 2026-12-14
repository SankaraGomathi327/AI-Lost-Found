
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import LocationPicker from '../components/LocationPicker';
import {
  Sparkles, Upload, MapPin, CalendarDays, Package,
  ArrowLeft, ArrowRight, CheckCircle2, AlertCircle,
  ShieldCheck, Lock
} from 'lucide-react';

const CATEGORIES = [
  'Electronics', 'Mobile Phone', 'Laptop', 'Tablet', 'Wallet',
  'ID / Documents', 'Keys', 'Bag / Backpack', 'Jewelry',
  'Clothing', 'Books', 'Accessories', 'Pets', 'Vehicles', 'Other'
];

export default function ReportItemForm({ type = 'lost' }) {
  const isFound = type === 'found';
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [images, setImages] = useState([]);

  const [formData, setFormData] = useState({
    title: '',
    category: 'Electronics',
    description: '',
    dateLost: new Date().toISOString().split('T')[0],
    dateFound: new Date().toISOString().split('T')[0],
    timeLost: '12:00',
    timeFound: '14:00',
    location: '',
    latitude: 13.0827,
    longitude: 80.2707,
    locationDescription: '',
    color: '',
    brand: '',
    model: '',
    identifyingFeatures: '',
    condition: isFound ? 'Good' : 'Used',
    reward: '0',
    currentLocation: 'With Finder',
    sensitiveQuestion: 'What unique identifying detail or mark is on this item?',
    sensitiveAnswer: ''
  });

  const updateField = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleLocationChange = (lat, lng) => {
    setFormData(prev => ({
      ...prev,
      latitude: lat,
      longitude: lng
    }));
  };

  const handleImages = (e) => {
    if (e.target.files) {
      setImages(Array.from(e.target.files).slice(0, 5));
    }
  };

  const nextStep = () => {
    setError('');
    if (step === 1 && (!formData.title.trim() || !formData.description.trim())) {
      setError('Please enter the item title and description.');
      return;
    }
    if (step === 3 && !formData.location.trim()) {
      setError('Please enter the location.');
      return;
    }
    setStep(s => Math.min(s + 1, 4));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      images.forEach(image => data.append('images', image));

      const endpoint = isFound ? '/found-items' : '/lost-items';

      const res = await api.post(endpoint, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        const itemId = res.data.data.item._id;
        navigate(`${endpoint}/${itemId}`);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        `Failed to submit ${type} report. Please try again.`
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full bg-slate-950/80 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10 transition';

  const labelClass = 'block text-slate-300 text-xs font-semibold mb-2';

  const steps = [
    { title: 'Item Details', icon: Package },
    { title: 'Date & Time', icon: CalendarDays },
    { title: 'Location', icon: MapPin },
    { title: 'Extra Details', icon: Sparkles }
  ];

  return (
    <div className="min-h-[calc(100vh-90px)] flex items-center justify-center px-4 py-5">
      <div className="w-full max-w-5xl rounded-3xl border border-white/10 bg-slate-900/85 backdrop-blur-2xl shadow-2xl shadow-cyan-950/20 overflow-hidden">

        <div className="p-5 sm:p-7 border-b border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className={`text-xs font-bold uppercase tracking-[0.2em] ${
                isFound ? 'text-emerald-400' : 'text-rose-400'
              }`}>
                {isFound ? 'Found Item Report' : 'Lost Item Report'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-white mt-2">
                {isFound ? 'Report a Found Item' : 'Report a Lost Item'}
              </h1>
              <p className="text-slate-400 text-xs mt-2">
                {isFound
                  ? 'Help reunite an item with its rightful owner.'
                  : 'Let AI help you find your missing belongings.'}
              </p>
            </div>

            <div className="text-right">
              <span className="text-cyan-300 text-sm font-bold">STEP {step} / 4</span>
              <p className="text-slate-500 text-xs mt-1">Complete your report</p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 mt-6">
            {steps.map((item, index) => {
              const Icon = item.icon;
              const active = step === index + 1;
              const completed = step > index + 1;

              return (
                <button
                  type="button"
                  key={item.title}
                  onClick={() => {
                    if (completed) setStep(index + 1);
                  }}
                  className={`rounded-xl p-2 sm:p-3 flex flex-col sm:flex-row items-center justify-center gap-2 border transition-all duration-300 ${
                    active
                      ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300'
                      : completed
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-slate-950/50 border-white/5 text-slate-500'
                  }`}
                >
                  {completed
                    ? <CheckCircle2 size={17} />
                    : <Icon size={17} />}
                  <span className="text-[10px] sm:text-xs font-semibold">
                    {item.title}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="h-1.5 bg-slate-800 rounded-full mt-4 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${step * 25}%` }}
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-7">
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <div key={step} className="animate-[formEnter_.35s_ease-out]">
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-white">What is the item?</h2>
                  <p className="text-slate-400 text-xs mt-1">Enter the basic information.</p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Item Title *</label>
                    <input
                      className={inputClass}
                      name="title"
                      value={formData.title}
                      onChange={updateField}
                      placeholder="e.g. Black Samsung Galaxy Phone"
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Category *</label>
                    <select
                      className={inputClass}
                      name="category"
                      value={formData.category}
                      onChange={updateField}
                    >
                      {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>
                    {isFound ? 'Public Description *' : 'Detailed Description *'}
                  </label>
                  <textarea
                    className={`${inputClass} resize-none`}
                    name="description"
                    rows="4"
                    value={formData.description}
                    onChange={updateField}
                    placeholder="Describe the item, its appearance and unique features..."
                    required
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-white">When did it happen?</h2>
                  <p className="text-slate-400 text-xs mt-1">Add the approximate date and time.</p>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className={labelClass}>
                      {isFound ? 'Date Found *' : 'Date Lost *'}
                    </label>
                    <input
                      className={inputClass}
                      type="date"
                      name={isFound ? 'dateFound' : 'dateLost'}
                      value={isFound ? formData.dateFound : formData.dateLost}
                      onChange={updateField}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Approximate Time</label>
                    <input
                      className={inputClass}
                      type="time"
                      name={isFound ? 'timeFound' : 'timeLost'}
                      value={isFound ? formData.timeFound : formData.timeLost}
                      onChange={updateField}
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-5">
                  <CalendarDays className="text-cyan-300 mb-3" size={25} />
                  <h3 className="text-white font-semibold text-sm">Helpful tip</h3>
                  <p className="text-slate-400 text-xs mt-2 leading-6">
                    {isFound
                      ? 'Choose the date and approximate time when you found the item.'
                      : 'Choose the date and approximate time when you last remember having the item.'}
                  </p>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-bold text-white">Where did it happen?</h2>
                  <p className="text-slate-400 text-xs mt-1">Enter the location and select it on the map.</p>
                </div>

                <div>
                  <label className={labelClass}>
                    {isFound ? 'Location Where Found *' : 'Location Name / Address *'}
                  </label>
                  <input
                    className={inputClass}
                    name="location"
                    value={formData.location}
                    onChange={updateField}
                    placeholder="e.g. Chennai Central Railway Station"
                    required
                  />
                </div>

                <div className="rounded-2xl overflow-hidden border border-white/10">
                  <LocationPicker
                    latitude={formData.latitude}
                    longitude={formData.longitude}
                    onChangeLocation={handleLocationChange}
                  />
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-white">A few more details</h2>
                  <p className="text-slate-400 text-xs mt-1">These details help identify the item accurately.</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={labelClass}>Color</label>
                    <input className={inputClass} name="color" value={formData.color} onChange={updateField} placeholder="Black" />
                  </div>
                  <div>
                    <label className={labelClass}>Brand</label>
                    <input className={inputClass} name="brand" value={formData.brand} onChange={updateField} placeholder="Samsung" />
                  </div>
                  <div>
                    <label className={labelClass}>Model</label>
                    <input className={inputClass} name="model" value={formData.model} onChange={updateField} placeholder="Galaxy S23" />
                  </div>
                  {!isFound && (
                    <div>
                      <label className={labelClass}>Optional Reward</label>
                      <input className={inputClass} type="number" name="reward" value={formData.reward} onChange={updateField} min="0" />
                    </div>
                  )}
                  {isFound && (
                    <div>
                      <label className={labelClass}>Current Item Location</label>
                      <input className={inputClass} name="currentLocation" value={formData.currentLocation} onChange={updateField} placeholder="With Finder" />
                    </div>
                  )}
                  <div className={isFound ? '' : 'col-span-2'}>
                    <label className={labelClass}>Condition</label>
                    <select className={inputClass} name="condition" value={formData.condition} onChange={updateField}>
                      <option>New</option>
                      <option>Good</option>
                      <option>Used</option>
                      <option>Damaged</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Identifying Features</label>
                  <input
                    className={inputClass}
                    name="identifyingFeatures"
                    value={formData.identifyingFeatures}
                    onChange={updateField}
                    placeholder="Scratches, stickers, marks..."
                  />
                </div>

                {isFound && (
                  <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/5 p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="text-indigo-300" size={20} />
                      <div>
                        <h3 className="text-white text-sm font-bold">Private Ownership Verification</h3>
                        <p className="text-slate-400 text-[11px]">Not displayed publicly.</p>
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Verification Question</label>
                      <input className={inputClass} name="sensitiveQuestion" value={formData.sensitiveQuestion} onChange={updateField} required />
                    </div>
                    <div>
                      <label className={labelClass}>Expected Correct Answer</label>
                      <input className={inputClass} name="sensitiveAnswer" value={formData.sensitiveAnswer} onChange={updateField} required placeholder="Private answer" />
                    </div>
                    <p className="text-indigo-200/70 text-[11px] flex items-center gap-2">
                      <Lock size={13} /> Keep this answer private. It helps verify ownership.
                    </p>
                  </div>
                )}

                <div>
                  <label className={labelClass}>Upload Item Photos (Up to 5)</label>
                  <div className="rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/60 p-5 text-center">
                    <Upload className="mx-auto text-cyan-300 mb-2" size={25} />
                    <p className="text-slate-400 text-xs mb-3">Choose JPEG, PNG or WEBP images.</p>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImages}
                      className="text-slate-400 text-xs max-w-full"
                    />
                    {images.length > 0 && (
                      <p className="text-emerald-300 text-xs mt-3">
                        {images.length} photo(s) selected
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 mt-7 pt-5 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                setError('');
                if (step === 1) navigate('/');
                else setStep(s => s - 1);
              }}
              className="px-5 py-3 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 text-sm font-semibold flex items-center gap-2 transition"
            >
              <ArrowLeft size={16} />
              {step === 1 ? 'Cancel' : 'Back'}
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={nextStep}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-sm font-bold flex items-center gap-2 hover:scale-[1.02] transition"
              >
                Continue <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className={`px-6 py-3 rounded-xl text-white text-sm font-bold flex items-center gap-2 transition disabled:opacity-50 ${
                  isFound
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600'
                    : 'bg-gradient-to-r from-rose-500 to-pink-600'
                }`}
              >
                {loading ? 'Submitting...' : (
                  <>
                    <Sparkles size={17} />
                    Submit Report
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>

      <style>{`
        @keyframes formEnter {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
