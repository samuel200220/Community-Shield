"use client";
// ============================================================
// Composant — Sélection du type d'incident (5 boutons visuels)
// ============================================================
import { AlertTriangle, MapPin, Search, ShieldAlert, Eye } from "lucide-react";
import { INCIDENT_COLORS, INCIDENT_LABELS } from "@/types";
import type { IncidentType } from "@/types";
import { cn } from "@/lib/utils";

const ICONS = {
  danger_immediat: AlertTriangle,
  zone_dangereuse: MapPin,
  enfant_disparu: Search,
  harcelement_agression: ShieldAlert,
  trafic_suspect: Eye,
};

interface IncidentTypeSelectProps {
  value: IncidentType | null;
  onChange: (type: IncidentType) => void;
}

export function IncidentTypeSelect({ value, onChange }: IncidentTypeSelectProps) {
  const types = Object.keys(INCIDENT_COLORS) as IncidentType[];

  return (
    <div className="grid grid-cols-1 gap-3">
      {types.map((type) => {
        const Icon = ICONS[type];
        const color = INCIDENT_COLORS[type];
        const selected = value === type;

        return (
          <button
            key={type}
            type="button"
            onClick={() => onChange(type)}
            className={cn(
              "flex items-center gap-4 p-4 rounded-2xl border-2 transition-all cursor-pointer text-left",
              selected
                ? "border-current shadow-md"
                : "border-gray-200 hover:border-gray-300 bg-white"
            )}
            style={selected ? { borderColor: color, background: `${color}10` } : {}}
            aria-pressed={selected}
          >
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: selected ? color : `${color}20` }}
            >
              <Icon
                className="w-5 h-5"
                style={{ color: selected ? "white" : color }}
              />
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-sm">
                {INCIDENT_LABELS[type]}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {getDescription(type)}
              </p>
            </div>
            {selected && (
              <div
                className="ml-auto w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: color }}
              >
                <div className="w-2 h-2 rounded-full bg-white" />
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}

function getDescription(type: IncidentType): string {
  const descriptions: Record<IncidentType, string> = {
    danger_immediat: "Menace immédiate pour la sécurité d'un enfant",
    zone_dangereuse: "Zone identifiée comme dangereuse",
    enfant_disparu: "Enfant introuvable ou porté disparu",
    harcelement_agression: "Harcèlement, agression ou violence",
    trafic_suspect: "Activité suspecte liée au trafic",
  };
  return descriptions[type];
}
