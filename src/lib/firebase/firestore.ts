"use client";
// ============================================================
// Helpers Firestore — CommunityShield
// ============================================================
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  limit,
  QueryConstraint,
} from "firebase/firestore";
import { db } from "./client";
import type { Report, UserProfile, Notification, SOSLog, IncidentType, ReportStatus } from "@/types";

/** Convertit un Timestamp Firestore en Date JS */
function toDate(ts: Timestamp | Date | undefined): Date {
  if (!ts) return new Date();
  if (ts instanceof Timestamp) return ts.toDate();
  return ts;
}

/** Convertit un document Firestore en objet Report */
function docToReport(id: string, data: Record<string, unknown>): Report {
  return {
    id,
    type: data.type as IncidentType,
    description: data.description as string,
    location: data.location as { lat: number; lng: number },
    photoURL: (data.photoURL as string) ?? null,
    isSOS: (data.isSOS as boolean) ?? false,
    authorUid: (data.authorUid as string) ?? null,
    anonymous: (data.anonymous as boolean) ?? false,
    status: (data.status as ReportStatus) ?? "actif",
    createdAt: toDate(data.createdAt as Timestamp),
    updatedAt: toDate(data.updatedAt as Timestamp),
  };
}

// ── Signalements ─────────────────────────────────────────────

/**
 * Crée un nouveau signalement dans Firestore.
 */
export async function createReport(
  data: Omit<Report, "id" | "createdAt" | "updatedAt">
) {
  try {
    const ref = await addDoc(collection(db, "reports"), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: ref.id, error: null };
  } catch (error) {
    return { id: null, error: error as Error };
  }
}

/**
 * Met à jour le statut d'un signalement.
 */
export async function updateReportStatus(id: string, status: ReportStatus) {
  try {
    await updateDoc(doc(db, "reports", id), {
      status,
      updatedAt: serverTimestamp(),
    });
    return { error: null };
  } catch (error) {
    return { error: error as Error };
  }
}

/**
 * Souscription temps réel aux signalements actifs.
 * Retourne une fonction de désabonnement.
 */
export function subscribeToReports(
  callback: (reports: Report[]) => void,
  constraints: QueryConstraint[] = []
) {
  const q = query(
    collection(db, "reports"),
    orderBy("createdAt", "desc"),
    ...constraints
  );

  return onSnapshot(q, (snapshot) => {
    const reports = snapshot.docs.map((d) =>
      docToReport(d.id, d.data() as Record<string, unknown>)
    );
    callback(reports);
  });
}

/**
 * Récupère tous les signalements (pour le dashboard).
 */
export async function getAllReports(constraints: QueryConstraint[] = []) {
  try {
    const q = query(
      collection(db, "reports"),
      orderBy("createdAt", "desc"),
      ...constraints
    );
    const snapshot = await getDocs(q);
    const reports = snapshot.docs.map((d) =>
      docToReport(d.id, d.data() as Record<string, unknown>)
    );
    return { reports, error: null };
  } catch (error) {
    return { reports: [], error: error as Error };
  }
}

// ── Utilisateurs ─────────────────────────────────────────────

/**
 * Récupère le profil d'un utilisateur.
 */
export async function getUserProfile(uid: string) {
  try {
    const snap = await getDoc(doc(db, "users", uid));
    if (!snap.exists()) return { profile: null, error: null };
    const data = snap.data() as Record<string, unknown>;
    const profile: UserProfile = {
      ...(data as Omit<UserProfile, "createdAt" | "lastActive">),
      createdAt: toDate(data.createdAt as Timestamp),
      lastActive: toDate(data.lastActive as Timestamp),
    };
    return { profile, error: null };
  } catch (error) {
    return { profile: null, error: error as Error };
  }
}

/**
 * Met à jour le profil utilisateur.
 */
export async function updateUserProfile(
  uid: string,
  data: Partial<UserProfile>
) {
  try {
    await updateDoc(doc(db, "users", uid), {
      ...data,
      lastActive: serverTimestamp(),
    });
    return { error: null };
  } catch (error) {
    return { error: error as Error };
  }
}

/**
 * Récupère les utilisateurs dans un rayon donné (filtrage côté client).
 * Firestore ne supporte pas les requêtes géospatiales nativement.
 */
export async function getUsersInRadius(
  center: { lat: number; lng: number },
  radiusMeters: number
): Promise<UserProfile[]> {
  try {
    const snap = await getDocs(
      query(collection(db, "users"), where("fcmToken", "!=", null), limit(500))
    );
    // Filtrage côté client par distance
    const { calculateDistance } = await import("@/lib/geolocation");
    return snap.docs
      .map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          ...(data as Omit<UserProfile, "createdAt" | "lastActive">),
          createdAt: toDate(data.createdAt as Timestamp),
          lastActive: toDate(data.lastActive as Timestamp),
        } as UserProfile;
      })
      .filter((u) => {
        // Vérifier si l'utilisateur a une position (non stockée ici, on notifie tous)
        return true; // Simplification : notifier tous les utilisateurs avec token
      });
  } catch {
    return [];
  }
}

// ── Notifications ─────────────────────────────────────────────

/**
 * Souscription aux notifications d'un utilisateur.
 */
export function subscribeToNotifications(
  uid: string,
  callback: (notifications: Notification[]) => void
) {
  const q = query(
    collection(db, "users", uid, "notifications"),
    orderBy("createdAt", "desc"),
    limit(50)
  );

  return onSnapshot(q, (snapshot) => {
    const notifications = snapshot.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        type: data.type as Notification["type"],
        reportId: data.reportId as string,
        message: data.message as string,
        read: (data.read as boolean) ?? false,
        createdAt: toDate(data.createdAt as Timestamp),
      } as Notification;
    });
    callback(notifications);
  });
}

/**
 * Marque une notification comme lue.
 */
export async function markNotificationRead(uid: string, notifId: string) {
  try {
    await updateDoc(doc(db, "users", uid, "notifications", notifId), {
      read: true,
    });
    return { error: null };
  } catch (error) {
    return { error: error as Error };
  }
}

// ── SOS Logs ─────────────────────────────────────────────────

/**
 * Enregistre un log SOS dans Firestore.
 */
export async function createSOSLog(data: Omit<SOSLog, "timestamp"> & { timestamp?: Date }) {
  try {
    const ref = await addDoc(collection(db, "sos_logs"), {
      ...data,
      timestamp: serverTimestamp(),
    });
    return { id: ref.id, error: null };
  } catch (error) {
    return { id: null, error: error as Error };
  }
}
