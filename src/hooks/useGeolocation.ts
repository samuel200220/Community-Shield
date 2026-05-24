"use client";
// ============================================================
// Hook — Géolocalisation GPS
// ============================================================
import { useState, useEffect, useCallback } from "react";
import { getCurrentPosition, watchPosition, DEFAULT_POSITION } from "@/lib/geolocation";
import { useMapStore } from "@/stores/mapStore";
import type { GeoPoint } from "@/types";

interface GeolocationState {
  position: GeoPoint | null;
  error: string | null;
  loading: boolean;
  permissionDenied: boolean;
}

/**
 * Hook de géolocalisation avec gestion des permissions.
 * Met à jour automatiquement le store Zustand.
 */
export function useGeolocation(watch = false) {
  const [state, setState] = useState<GeolocationState>({
    position: null,
    error: null,
    loading: true,
    permissionDenied: false,
  });
  const setUserPosition = useMapStore((s) => s.setUserPosition);

  const updatePosition = useCallback(
    (pos: GeoPoint) => {
      setState({ position: pos, error: null, loading: false, permissionDenied: false });
      setUserPosition(pos);
    },
    [setUserPosition]
  );

  const handleError = useCallback((err: Error) => {
    const permissionDenied = err.message.includes("refusée");
    setState({
      position: DEFAULT_POSITION,
      error: err.message,
      loading: false,
      permissionDenied,
    });
    setUserPosition(DEFAULT_POSITION);
  }, [setUserPosition]);

  useEffect(() => {
    if (watch) {
      const watchId = watchPosition(updatePosition, handleError);
      return () => {
        if (watchId !== -1) navigator.geolocation?.clearWatch(watchId);
      };
    } else {
      getCurrentPosition().then(updatePosition).catch(handleError);
    }
  }, [watch, updatePosition, handleError]);

  return state;
}
