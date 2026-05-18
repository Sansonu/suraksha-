import React from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default marker icons in Leaflet with Vite/Webpack
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapProps {
  center: [number, number];
  zoom?: number;
  markers?: { position: [number, number]; label: string }[];
  className?: string;
  theme?: "light" | "dark";
}

// Helper to update map center dynamically
function ChangeView({ center, zoom }: { center: [number, number], zoom: number }) {
  const map = useMap();
  map.setView(center, zoom);
  return null;
}

export const Map: React.FC<MapProps> = ({ 
  center, 
  zoom = 13, 
  markers = [], 
  className = "h-full w-full",
  theme = "dark"
}) => {
  return (
    <div className={`relative h-full w-full ${theme === "dark" ? "map-dark" : ""}`}>
      <MapContainer 
        center={center} 
        zoom={zoom} 
        scrollWheelZoom={true}
        className={className}
        style={{ zIndex: 10, background: theme === "dark" ? "#1a1a1a" : "#fff" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ChangeView center={center} zoom={zoom} />
        {markers.map((marker, idx) => (
          <Marker key={idx} position={marker.position}>
            <Popup>
              <span className="font-bold text-xs">{marker.label}</span>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      {theme === "dark" && (
        <style>{`
          .map-dark .leaflet-tile-container {
            filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%);
          }
          .map-dark .leaflet-container {
            background: #1a1a1a !important;
          }
        `}</style>
      )}
    </div>
  );
};
