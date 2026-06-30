'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';

// ─── Leaflet default icon fix ─────────────────────────────────
if (typeof window !== 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const L = require('leaflet');
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconUrl: '/leaflet/marker-icon.png',
    iconRetinaUrl: '/leaflet/marker-icon-2x.png',
    shadowUrl: '/leaflet/marker-shadow.png',
  });
}

// ─── Inner component: handles map click events ────────────────
function MapClickHandler({
  onLocationChange,
  setMarkerPosition,
}: {
  onLocationChange: (lat: number, lng: number) => void;
  setMarkerPosition: (pos: [number, number]) => void;
}) {
  useMapEvents({
    click: (e) => {
      const pos: [number, number] = [e.latlng.lat, e.latlng.lng];
      setMarkerPosition(pos);
      onLocationChange(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// ─── Props ────────────────────────────────────────────────────
interface LeafletMapProps {
  center: [number, number];
  onLocationChange: (lat: number, lng: number) => void;
  zoom?: number;
}

// ─── Main Map Component ───────────────────────────────────────
export default function LeafletMap({
  center,
  onLocationChange,
  zoom = 14,
}: LeafletMapProps) {
  const [markerPosition, setMarkerPosition] = useState<[number, number]>(center);

  // Sync marker when center prop changes (e.g. detect location)
  useEffect(() => {
    setMarkerPosition(center);
  }, [center]);

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{ height: '280px', width: '100%', borderRadius: '12px' }}
      className="z-0"
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />

      <MapClickHandler
        onLocationChange={onLocationChange}
        setMarkerPosition={setMarkerPosition}
      />

      <Marker
        position={markerPosition}
        draggable={true}
        eventHandlers={{
          dragend: (e) => {
            const pos = e.target.getLatLng();
            const newPos: [number, number] = [pos.lat, pos.lng];
            setMarkerPosition(newPos);
            onLocationChange(pos.lat, pos.lng);
          },
        }}
      />
    </MapContainer>
  );
}
