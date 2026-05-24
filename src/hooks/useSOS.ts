"use client";
// ============================================================
// Hook — Logique complète de l'alerte SOS
// ============================================================
import { useEffect, useRef, useCallback } from "react";
import { useSOSStore } from "@/stores/sosStore";
import { useAuthStore } from "@/stores/authStore";
import { getCurrentPosition } from "@/lib/geolocation";

/**
 * Gère le cycle de vie complet d'une alerte SOS :
 * countdown → envoi SMS → notification FCM → log Firestore
 */
export function useSOS() {
  const store = useSOSStore();
  const { user, profile } = useAuthStore();
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /** Démarre le countdown de 10 secondes */
  const startCountdown = useCallback(() => {
    store.setStatus("confirming");
    store.setCountdown(10);

    countdownRef.current = setInterval(() => {
      useSOSStore.setState((s) => {
        if (s.countdown <= 1) {
          clearInterval(countdownRef.current!);
          return { countdown: 0 };
        }
        return { countdown: s.countdown - 1 };
      });
    }, 1000);
  }, [store]);

  /** Annule l'alerte SOS */
  const cancelSOS = useCallback(() => {
    if (countdownRef.current) clearInterval(countdownRef.current);
    store.reset();
  }, [store]);

  /** Envoie l'alerte SOS */
  const sendSOS = useCallback(async () => {
    if (countdownRef.current) clearInterval(countdownRef.current);
    store.setStatus("sending");

    try {
      // Récupération de la position GPS
      const position = await getCurrentPosition();
      store.setPosition(position);

      // Appel de l'API SOS
      const response = await fetch("/api/sos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.uid,
          location: position,
          displayName: profile?.displayName ?? "Utilisateur",
          emergencyContacts: profile?.emergencyContacts ?? [],
        }),
      });

      if (!response.ok) {
        const data = await response.json() as { error?: string };
        throw new Error(data.error ?? "Erreur lors de l'envoi SOS");
      }

      const data = await response.json() as { contactsNotified?: string[] };
      store.setContactsNotified(data.contactsNotified ?? []);
      store.setStatus("sent");
    } catch (error) {
      store.setError(
        error instanceof Error ? error.message : "Erreur inconnue"
      );
      store.setStatus("error");
    }
  }, [user, profile, store]);

  // Envoi automatique quand le countdown atteint 0
  useEffect(() => {
    if (store.status === "confirming" && store.countdown === 0) {
      sendSOS();
    }
  }, [store.status, store.countdown, sendSOS]);

  // Nettoyage à la destruction du composant
  useEffect(() => {
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, []);

  return {
    status: store.status,
    countdown: store.countdown,
    position: store.position,
    contactsNotified: store.contactsNotified,
    error: store.error,
    startCountdown,
    cancelSOS,
    sendSOS,
    reset: store.reset,
  };
}
