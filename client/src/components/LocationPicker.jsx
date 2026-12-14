
import React, { useState, useEffect } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap
} from 'react-leaflet';
import L from 'leaflet';
import { MapPin, LocateFixed, Loader2 } from 'lucide-react';

// Fix Leaflet marker icons in Vite React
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

function MapRecenter({ position, recenterKey }) {
  const map = useMap();

  useEffect(() => {
    if (recenterKey > 0) {
      map.flyTo(position, 16, { duration: 1 });
    }
  }, [recenterKey, map, position]);

  return null;
}

export default function LocationPicker({
  latitude,
  longitude,
  onChangeLocation
}) {
  const [position, setPosition] = useState([
    latitude ?? 13.0827,
    longitude ?? 80.2707,
  ]);

  const [loadingLocation, setLoadingLocation] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [recenterKey, setRecenterKey] = useState(0);

  useEffect(() => {
    if (latitude != null && longitude != null) {
      setPosition([Number(latitude), Number(longitude)]);
    }
  }, [latitude, longitude]);

  const updatePosition = (newPosition) => {
    setPosition(newPosition);

    if (onChangeLocation) {
      onChangeLocation(newPosition[0], newPosition[1]);
    }
  };

  const handleMarkerDrag = (e) => {
    const latLng = e.target.getLatLng();

    updatePosition([latLng.lat, latLng.lng]);
  };

  const useCurrentLocation = () => {
    setLocationError('');

    if (!navigator.geolocation) {
      setLocationError('Your browser does not support location access.');
      return;
    }

    setLoadingLocation(true);

    navigator.geolocation.getCurrentPosition(
      (location) => {
        const newPosition = [
          location.coords.latitude,
          location.coords.longitude
        ];

        updatePosition(newPosition);
        setRecenterKey(prev => prev + 1);
        setLoadingLocation(false);
      },
      (error) => {
        let message = 'Unable to get your location.';

        if (error.code === 1) {
          message = 'Location permission denied. Please allow location access.';
        } else if (error.code === 2) {
          message = 'Your current location is unavailable.';
        } else if (error.code === 3) {
          message = 'Location request timed out. Please try again.';
        }

        setLocationError(message);
        setLoadingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  };

  return (
    <div className="space-y-3">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">

        <span className="flex items-center gap-2 text-cyan-400 text-xs font-semibold">
          <MapPin className="w-4 h-4" />
          Click the map or drag the marker
        </span>

        <button
          type="button"
          onClick={useCurrentLocation}
          disabled={loadingLocation}
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-bold hover:bg-cyan-500/25 transition disabled:opacity-50"
        >
          {loadingLocation ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <LocateFixed className="w-4 h-4" />
          )}

          {loadingLocation ? 'Getting Location...' : 'Use My Current Location'}
        </button>

      </div>

      {locationError && (
        <p className="text-rose-400 text-xs">
          {locationError}
        </p>
      )}

      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>Selected Coordinates</span>

        <span className="font-mono text-cyan-300">
          {position[0].toFixed(6)}, {position[1].toFixed(6)}
        </span>
      </div>

      <div className="h-64 w-full rounded-xl overflow-hidden border border-slate-700 shadow-inner">
        <MapContainer
          center={position}
          zoom={13}
          scrollWheelZoom={false}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <Marker
            position={position}
            draggable={true}
            eventHandlers={{
              dragend: handleMarkerDrag
            }}
          />

          <MapClickHandler setPosition={updatePosition} />

          <MapRecenter
            position={position}
            recenterKey={recenterKey}
          />

        </MapContainer>
      </div>

      <p className="text-slate-500 text-[11px]">
        Select the approximate location where the item was lost or found.
      </p>

    </div>
  );
}
