"use client";
// ============================================================
// Store Zustand — État de l'alerte SOS
// ============================================================
import { create } from "zustand";
import type { GeoPoint } from "@/types";

type SOSStatus = "idle" | "confirming" | "sending" | "sent" | "error";

interface SOSState {
  status: SOSStatus;
  countdown: number; // Secondes restantes avant envoi automatique
  position: GeoPoint | null;
  contactsNotified: string[];
  error: string | null;

  setStatus: (status: SOSStatus) => void;
  setCountdown: (countdown: number) => void;
  setPosition: (pos: GeoPoint | null) => void;
  setContactsNotified: (contacts: string[]) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useSOSStore = create<SOSState>((set) => ({
  status: "idle",
  countdown: 10,
  position: null,
  contactsNotified: [],
  error: null,

  setStatus: (status) => set({ status }),
  setCountdown: (countdown) => set({ countdown }),
  setPosition: (position) => set({ position }),
  setContactsNotified: (contactsNotified) => set({ contactsNotified }),
  setError: (error) => set({ error }),

  reset: () =>
    set({
      status: "idle",
      countdown: 10,
      position: null,
      contactsNotified: [],
      error: null,
    }),
}));
