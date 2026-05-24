"use client";
// ============================================================
// Composant — Carte Leaflet principale
// IMPORTANT : Ce composant doit être importé avec dynamic({ ssr: false })
// ============================================================
import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import "leaflet/dist/leaflet.css";
import { useMapStore } from "@/stores/mapStore";
import { useReports } from "@/hooks/useReports";
import { useGeolocation } from "@/hooks/useGeolocation";
import { ReportMarker } from "./ReportMarker";
import { UserLocationDot } from "./UserLocationDot";
import { DEFAULT_POSITION } from "@/lib/geolocation";

/** Composant interne pour recentrer la carte sur la position utilisateur */
function RecenterMap({ position }: { position: { lat: number; lng: number } }) {
  const map = useMap();
  const hasRecentered = useRef(false);

  useEffect(() => {
    if (!hasRecentered.current) {
      map.setView([position.lat, position.lng], 14);
      hasRecentered.current = true;
    }
  }, [map, position]);

  return null;
}

export function MapView() {
  const { reports } = useReports();
  const { position } = useGeolocation(true);
  const userPosition = useMapStore((s) => s.userPosition);

  const center = userPosition ?? DEFAULT_POSITION;

  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={13}
      className="w-full h-full"
      zoomControl={false}
    >
      {/* Fond OpenStreetMap */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Recentrage automatique */}
      {userPosition && <RecenterMap position={userPosition} />}

      {/* Position utilisateur */}
      {userPosition && <UserLocationDot position={userPosition} />}

      {/* Clustering des marqueurs */}
      <MarkerClusterGroup
        chunkedLoading
        maxClusterRadius={60}
        showCoverageOnHover={false}
      >
        {reports.map((report) => (
          <ReportMarker key={report.id} report={report} />
        ))}
      </MarkerClusterGroup>
    </MapContainer>
  );
}
