"use client";
// ============================================================
// Composant — Point de position utilisateur sur la carte
// ============================================================
import { CircleMarker } from "react-leaflet";
import type { GeoPoint } from "@/types";

interface UserLocationDotProps {
  position: GeoPoint;
}

export function UserLocationDot({ position }: UserLocationDotProps) {
  return (
    <>
      {/* Cercle de précision */}
      <CircleMarker
        center={[position.lat, position.lng]}
        radius={20}
        pathOptions={{
          color: "#1A3F8F",
          fillColor: "#1A3F8F",
          fillOpacity: 0.1,
          weight: 1,
        }}
      />
      {/* Point central */}
      <CircleMarker
        center={[position.lat, position.lng]}
        radius={8}
        pathOptions={{
          color: "white",
          fillColor: "#1A3F8F",
          fillOpacity: 1,
          weight: 3,
        }}
      />
    </>
  );
}
