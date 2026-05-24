"use client";
// ============================================================
// Store Zustand — Carte et signalements
// ============================================================
import { create } from "zustand";
import type { Report, MapFilters, GeoPoint, IncidentType } from "@/types";

interface MapState {
  reports: Report[];
  filters: MapFilters;
  userPosition: GeoPoint | null;
  selectedReport: Report | null;
  optimisticReports: Report[]; // Signalements en attente de confirmation serveur

  setReports: (reports: Report[]) => void;
  setFilters: (filters: Partial<MapFilters>) => void;
  setUserPosition: (pos: GeoPoint | null) => void;
  setSelectedReport: (report: Report | null) => void;
  addOptimisticReport: (report: Report) => void;
  removeOptimisticReport: (id: string) => void;

  /** Retourne les signalements filtrés selon les critères actifs */
  getFilteredReports: () => Report[];
}

export const useMapStore = create<MapState>((set, get) => ({
  reports: [],
  filters: {
    types: [
      "danger_immediat",
      "zone_dangereuse",
      "enfant_disparu",
      "harcelement_agression",
      "trafic_suspect",
    ] as IncidentType[],
    timeWindow: "24h",
    radius: 5000,
  },
  userPosition: null,
  selectedReport: null,
  optimisticReports: [],

  setReports: (reports) => set({ reports }),
  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),
  setUserPosition: (userPosition) => set({ userPosition }),
  setSelectedReport: (selectedReport) => set({ selectedReport }),

  addOptimisticReport: (report) =>
    set((state) => ({
      optimisticReports: [report, ...state.optimisticReports],
    })),

  removeOptimisticReport: (id) =>
    set((state) => ({
      optimisticReports: state.optimisticReports.filter((r) => r.id !== id),
    })),

  getFilteredReports: () => {
    const { reports, optimisticReports, filters } = get();
    const allReports = [...optimisticReports, ...reports];

    const now = new Date();
    const windowMs = {
      "24h": 24 * 60 * 60 * 1000,
      "7j": 7 * 24 * 60 * 60 * 1000,
      "30j": 30 * 24 * 60 * 60 * 1000,
    }[filters.timeWindow];

    return allReports.filter((r) => {
      // Filtre par type
      if (!filters.types.includes(r.type)) return false;
      // Filtre par fenêtre temporelle
      const age = now.getTime() - new Date(r.createdAt).getTime();
      if (age > windowMs) return false;
      return true;
    });
  },
}));
