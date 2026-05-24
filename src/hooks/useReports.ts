"use client";
// ============================================================
// Hook — Signalements Firestore temps réel
// ============================================================
import { useEffect } from "react";
import { subscribeToReports } from "@/lib/firebase/firestore";
import { useMapStore } from "@/stores/mapStore";

/**
 * Souscrit aux signalements Firestore en temps réel
 * et met à jour le store Zustand.
 */
export function useReports() {
  const { setReports, getFilteredReports, filters } = useMapStore();

  useEffect(() => {
    const unsubscribe = subscribeToReports((reports) => {
      setReports(reports);
    });

    return () => unsubscribe();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    reports: getFilteredReports(),
    allReports: useMapStore((s) => s.reports),
  };
}
