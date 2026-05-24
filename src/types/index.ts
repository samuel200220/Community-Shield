// ============================================================
// Types TypeScript — CommunityShield
// ============================================================

/** Types d'incidents possibles */
export type IncidentType =
  | "danger_immediat"
  | "zone_dangereuse"
  | "enfant_disparu"
  | "harcelement_agression"
  | "trafic_suspect";

/** Statut d'un signalement */
export type ReportStatus = "actif" | "resolu" | "signale";

/** Rôle utilisateur */
export type UserRole = "citoyen" | "ong" | "admin";

/** Point géographique */
export interface GeoPoint {
  lat: number;
  lng: number;
}

/** Contact d'urgence */
export interface EmergencyContact {
  id: string;
  name: string;
  /** Format +237XXXXXXXXX */
  phone: string;
}

/** Profil utilisateur complet */
export interface UserProfile {
  uid: string;
  email: string | null;
  phone: string | null;
  displayName: string;
  photoURL: string | null;
  role: UserRole;
  /** Maximum 5 contacts */
  emergencyContacts: EmergencyContact[];
  /** Rayon de notification en mètres */
  notificationRadius: 500 | 1000 | 5000;
  fcmToken: string | null;
  createdAt: Date;
  lastActive: Date;
}

/** Signalement d'incident */
export interface Report {
  id: string;
  type: IncidentType;
  /** Maximum 280 caractères */
  description: string;
  location: GeoPoint;
  photoURL: string | null;
  isSOS: boolean;
  /** null si signalement anonyme */
  authorUid: string | null;
  anonymous: boolean;
  status: ReportStatus;
  createdAt: Date;
  updatedAt: Date;
}

/** Notification utilisateur */
export interface Notification {
  id: string;
  type: "new_report" | "sos" | "update";
  reportId: string;
  message: string;
  read: boolean;
  createdAt: Date;
}

/** Filtres de la carte */
export interface MapFilters {
  types: IncidentType[];
  timeWindow: "24h" | "7j" | "30j";
  radius: 500 | 1000 | 5000;
}

/** Log d'alerte SOS */
export interface SOSLog {
  userId: string;
  location: GeoPoint;
  contactsNotified: string[];
  timestamp: Date;
  cancelled: boolean;
}

/** Couleurs par type d'incident */
export const INCIDENT_COLORS: Record<IncidentType, string> = {
  danger_immediat: "#E74C3C",
  zone_dangereuse: "#F39C12",
  enfant_disparu: "#8E44AD",
  harcelement_agression: "#2980B9",
  trafic_suspect: "#7F8C8D",
};

/** Labels français par type d'incident */
export const INCIDENT_LABELS: Record<IncidentType, string> = {
  danger_immediat: "Danger immédiat",
  zone_dangereuse: "Zone dangereuse",
  enfant_disparu: "Enfant disparu",
  harcelement_agression: "Harcèlement / Agression",
  trafic_suspect: "Trafic suspect",
};

/** Icônes Lucide par type d'incident */
export const INCIDENT_ICONS: Record<IncidentType, string> = {
  danger_immediat: "AlertTriangle",
  zone_dangereuse: "MapPin",
  enfant_disparu: "Search",
  harcelement_agression: "ShieldAlert",
  trafic_suspect: "Eye",
};
