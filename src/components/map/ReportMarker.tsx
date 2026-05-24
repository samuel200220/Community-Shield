"use client";
// ============================================================
// Composant — Marqueur de signalement sur la carte
// ============================================================
import { Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { INCIDENT_COLORS, INCIDENT_LABELS } from "@/types";
import { timeAgo, truncate } from "@/lib/utils";
import type { Report } from "@/types";

/** Crée une icône SVG colorée pour Leaflet */
function createColoredIcon(color: string, isSOS: boolean): L.DivIcon {
  const pulse = isSOS
    ? `<div style="
        position:absolute;inset:-6px;border-radius:50%;
        background:${color}33;
        animation:pulse 1.5s ease-in-out infinite;
      "></div>`
    : "";

  return L.divIcon({
    html: `
      <div style="position:relative;width:32px;height:32px;">
        ${pulse}
        <div style="
          width:32px;height:32px;border-radius:50%;
          background:${color};border:3px solid white;
          box-shadow:0 2px 8px ${color}66;
          display:flex;align-items:center;justify-content:center;
          position:relative;z-index:1;
        ">
          <div style="width:10px;height:10px;border-radius:50%;background:white;opacity:0.9;"></div>
        </div>
      </div>
    `,
    className: "",
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -20],
  });
}

interface ReportMarkerProps {
  report: Report;
}

export function ReportMarker({ report }: ReportMarkerProps) {
  const color = INCIDENT_COLORS[report.type];
  const icon = createColoredIcon(color, report.isSOS);

  return (
    <Marker
      position={[report.location.lat, report.location.lng]}
      icon={icon}
    >
      <Popup className="report-popup" minWidth={200}>
        <div className="p-1">
          {/* Badge type */}
          <div
            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-semibold text-white mb-2"
            style={{ background: color }}
          >
            {report.isSOS && "🚨 "}
            {INCIDENT_LABELS[report.type]}
          </div>

          {/* Description */}
          <p className="text-sm text-gray-700 mb-2">
            {truncate(report.description, 80)}
          </p>

          {/* Heure */}
          <p className="text-xs text-gray-400">
            {timeAgo(new Date(report.createdAt))}
          </p>

          {/* Statut */}
          {report.status !== "actif" && (
            <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${
              report.status === "resolu"
                ? "bg-green-100 text-green-700"
                : "bg-yellow-100 text-yellow-700"
            }`}>
              {report.status === "resolu" ? "Résolu" : "Signalé"}
            </span>
          )}
        </div>
      </Popup>
    </Marker>
  );
}
