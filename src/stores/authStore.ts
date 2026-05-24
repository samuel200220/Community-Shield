"use client";
// ============================================================
// Store Zustand — Authentification
// ============================================================
import { create } from "zustand";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "@/lib/firebase/client";
import { getUserProfile } from "@/lib/firebase/firestore";
import type { UserProfile } from "@/types";

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  initialized: boolean;
  setUser: (user: User | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
  /** Initialise l'écoute de l'état d'authentification Firebase */
  initialize: () => () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  profile: null,
  loading: true,
  initialized: false,

  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  setLoading: (loading) => set({ loading }),

  initialize: () => {
    if (get().initialized) return () => {};

    set({ initialized: true });

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      set({ user, loading: true });

      if (user) {
        try {
          const { profile } = await getUserProfile(user.uid);
          set({ profile, loading: false });
        } catch {
          set({ profile: null, loading: false });
        }
      } else {
        set({ profile: null, loading: false });
      }
    });

    return unsubscribe;
  },
}));
