// ============================================================
// Helpers de géolocalisation — CommunityShield
// ============================================================
import type { GeoPoint } from "@/types";

/**
 * Calcule la distance en mètres entre deux points GPS
 * en utilisant la formule de Haversine.
 */
export function calculateDistance(a: GeoPoint, b: GeoPoint): number {
  const R = 6371000; // Rayon de la Terre en mètres
  const φ1 = (a.lat * Math.PI) / 180;
  const φ2 = (b.lat * Math.PI) / 180;
  const Δφ = ((b.lat - a.lat) * Math.PI) / 180;
  const Δλ = ((b.lng - a.lng) * Math.PI) / 180;

  const x =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));

  return R * c;
}

/**
 * Formate une distance en mètres en texte lisible.
 */
export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

/**
 * Obtient la position GPS actuelle de l'utilisateur.
 * Retourne une erreur si la permission est refusée.
 */
export function getCurrentPosition(): Promise<GeoPoint> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Géolocalisation non supportée par ce navigateur"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      (err) => {
        switch (err.code) {
          case err.PERMISSION_DENIED:
            reject(new Error("Permission de géolocalisation refusée"));
            break;
          case err.POSITION_UNAVAILABLE:
            reject(new Error("Position GPS indisponible"));
            break;
          case err.TIMEOUT:
            reject(new Error("Délai de géolocalisation dépassé"));
            break;
          default:
            reject(new Error("Erreur de géolocalisation inconnue"));
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  });
}

/**
 * Surveille la position GPS en continu.
 * Retourne l'ID du watcher pour pouvoir l'arrêter.
 */
export function watchPosition(
  onSuccess: (pos: GeoPoint) => void,
  onError: (err: Error) => void
): number {
  if (!navigator.geolocation) {
    onError(new Error("Géolocalisation non supportée"));
    return -1;
  }

  return navigator.geolocation.watchPosition(
    (pos) => onSuccess({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
    (err) => onError(new Error(err.message)),
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
  );
}

/** Position par défaut : Douala, Cameroun */
export const DEFAULT_POSITION: GeoPoint = { lat: 4.0511, lng: 9.7679 };
