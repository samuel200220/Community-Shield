"use client";
// ============================================================
// Helpers Firebase Cloud Messaging (FCM)
// ============================================================
import { getToken, onMessage, MessagePayload } from "firebase/messaging";
import { getMessagingInstance } from "./client";

/**
 * Demande la permission de notification et retourne le token FCM.
 * Retourne null si la permission est refusée ou non supportée.
 */
export async function requestNotificationPermission(): Promise<string | null> {
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return null;

    const messaging = await getMessagingInstance();
    if (!messaging) return null;

    const token = await getToken(messaging, {
      vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
    });

    return token || null;
  } catch {
    return null;
  }
}

/**
 * Écoute les messages FCM en foreground.
 * Retourne une fonction de désabonnement.
 */
export async function onForegroundMessage(
  callback: (payload: MessagePayload) => void
): Promise<(() => void) | null> {
  try {
    const messaging = await getMessagingInstance();
    if (!messaging) return null;

    const unsubscribe = onMessage(messaging, callback);
    return unsubscribe;
  } catch {
    return null;
  }
}
