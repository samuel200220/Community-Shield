"use client";
// ============================================================
// Composant — Filtres de la carte
// ============================================================
import { useState } from "react";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, X, Plus } from "lucide-react";
import { useMapStore } from "@/stores/mapStore";
import { INCIDENT_COLORS, INCIDENT_LABELS } from "@/types";
import type { IncidentType } from "@/types";
import { cn } from "@/lib/utils";

const ALL_TYPES: IncidentType[] = [
  "danger_immediat",
  "zone_dangereuse",
  "enfant_disparu",
  "harcelement_agression",
  "trafic_suspect",
];

export function MapFilters() {
  const [open, setOpen] = useState(false);
  const { filters, setFilters } = useMapStore();
  const router = useRouter();

  const toggleType = (type: IncidentType) => {
    const current = filters.types;
    const next = current.includes(type)
      ? current.filter((t) => t !== type)
      : [...current, type];
    setFilters({ types: next });
  };

  return (
    <>
      {/* Bouton d'ouverture */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2.5 bg-white rounded-2xl shadow-lg border border-gray-100 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
        aria-label="Ouvrir les filtres"
      >
        <SlidersHorizontal className="w-4 h-4" />
        Filtres
        {filters.types.length < ALL_TYPES.length && (
          <span className="w-5 h-5 rounded-full text-xs text-white flex items-center justify-center" style={{ background: "#F5820A" }}>
            {ALL_TYPES.length - filters.types.length}
          </span>
        )}
      </button>

      {/* Bouton Signaler */}
      <button
        onClick={() => router.push("/report")}
        className="flex items-center gap-2 px-4 py-2.5 rounded-2xl shadow-lg text-sm font-semibold text-white transition-colors cursor-pointer"
        style={{ background: "#F5820A" }}
        aria-label="Signaler un incident"
      >
        <Plus className="w-4 h-4" />
        Signaler
      </button>

      {/* Panel de filtres */}
      {open && (
        <div className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          {/* Panel */}
          <div className="relative w-full max-w-sm bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-gray-900">Filtres</h3>
              <button
                onClick={() => setOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Types d'incidents */}
            <div className="mb-5">
              <p className="text-sm font-medium text-gray-700 mb-3">Types d&apos;incidents</p>
              <div className="space-y-2">
                {ALL_TYPES.map((type) => {
                  const active = filters.types.includes(type);
                  return (
                    <button
                      key={type}
                      onClick={() => toggleType(type)}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border-2 transition-all cursor-pointer text-left",
                        active ? "border-current" : "border-gray-200 opacity-50"
                      )}
                      style={active ? { borderColor: INCIDENT_COLORS[type], background: `${INCIDENT_COLORS[type]}10` } : {}}
                    >
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ background: INCIDENT_COLORS[type] }}
                      />
                      <span className="text-sm font-medium text-gray-800">
                        {INCIDENT_LABELS[type]}
                      </span>
                      {active && (
                        <div className="ml-auto w-4 h-4 rounded-full flex items-center justify-center" style={{ background: INCIDENT_COLORS[type] }}>
                          <div className="w-2 h-2 rounded-full bg-white" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fenêtre temporelle */}
            <div className="mb-5">
              <p className="text-sm font-medium text-gray-700 mb-3">Période</p>
              <div className="flex gap-2">
                {(["24h", "7j", "30j"] as const).map((w) => (
                  <button
                    key={w}
                    onClick={() => setFilters({ timeWindow: w })}
                    className={cn(
                      "flex-1 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer",
                      filters.timeWindow === w
                        ? "text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    )}
                    style={filters.timeWindow === w ? { background: "#0D2B6B" } : {}}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            {/* Rayon */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-3">Rayon</p>
              <div className="flex gap-2">
                {([500, 1000, 5000] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setFilters({ radius: r })}
                    className={cn(
                      "flex-1 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer",
                      filters.radius === r
                        ? "text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    )}
                    style={filters.radius === r ? { background: "#0D2B6B" } : {}}
                  >
                    {r < 1000 ? `${r}m` : `${r / 1000}km`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
