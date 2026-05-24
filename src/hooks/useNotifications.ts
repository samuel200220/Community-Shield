"use client";
// ============================================================
// Hook — Notifications FCM
// ============================================================
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { requestNotificationPermission, onForegroundMessage } from "@/lib/firebase/fcm";
import { subscribeToNotifications } from "@/lib/firebase/firestore";
import { updateUserProfile } from "@/lib/firebase/firestore";
import { useAuthStore } from "@/stores/authStore";
import type { Notification } from "@/types";

/**
 * Gère les permissions FCM, le token et les messages en foreground.
 */
export function useNotifications() {
  const { user, profile } = useAuthStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Demande de permission et sauvegarde du token FCM
  useEffect(() => {
    if (!user || !profile) return;

    const initFCM = async () => {
      try {
        const token = await requestNotificationPermission();
        if (token && token !== profile.fcmToken) {
          await updateUserProfile(user.uid, { fcmToken: token });
        }
      } catch {
        // Permission refusée, on continue sans notifications push
      }
    };

    initFCM();
  }, [user, profile]);

  // Écoute des messages FCM en foreground
  useEffect(() => {
    let cleanup: (() => void) | null = null;

    const setupForeground = async () => {
      cleanup = await onForegroundMessage((payload) => {
        const title = payload.notification?.title ?? "CommunityShield";
        const body = payload.notification?.body ?? "Nouveau signalement";
        toast.warning(title, { description: body });
      });
    };

    setupForeground();
    return () => { cleanup?.(); };
  }, []);

  // Souscription aux notifications Firestore
  useEffect(() => {
    if (!user) return;

    const unsubscribe = subscribeToNotifications(user.uid, (notifs) => {
      setNotifications(notifs);
      setUnreadCount(notifs.filter((n) => !n.read).length);
    });

    return () => unsubscribe();
  }, [user]);

  return { notifications, unreadCount };
}
