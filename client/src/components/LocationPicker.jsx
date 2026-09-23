import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { MapPin } from 'lucide-react';

// Fix Leaflet default icon URLs in Vite React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function MapClickHandler({ setPosition }) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

export default function LocationPicker({ latitude, longitude, onChangeLocation }) {
  const [position, setPosition] = useState([
    latitude || 13.0827, // Default Chennai Central coordinates
    longitude || 80.2707,
  ]);

  useEffect(() => {
    if (latitude && longitude) {
      setPosition([latitude, longitude]);
    }
  }, [latitude, longitude]);

  const handleMarkerDrag = (e) => {
    const latLng = e.target.getLatLng();
    const newPos = [latLng.lat, latLng.lng];
    setPosition(newPos);
    if (onChangeLocation) {
      onChangeLocation(latLng.lat, latLng.lng);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-slate-300">
        <span className="flex items-center gap-1 text-cyan-400 font-semibold">
          <MapPin className="w-4 h-4" />
          Click or Drag marker to pinpoint approximate location
        </span>
        <span className="font-mono text-slate-400">
          {position[0].toFixed(4)}, {position[1].toFixed(4)}
        </span>
      </div>

      <div className="h-64 w-full rounded-xl overflow-hidden border border-slate-800 shadow-inner">
        <MapContainer center={position} zoom={13} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={position} draggable={true} eventHandlers={{ dragend: handleMarkerDrag }} />
          <MapClickHandler
            setPosition={(newPos) => {
              setPosition(newPos);
              if (onChangeLocation) onChangeLocation(newPos[0], newPos[1]);
            }}
          />
        </MapContainer>
      </div>
    </div>
  );
}
