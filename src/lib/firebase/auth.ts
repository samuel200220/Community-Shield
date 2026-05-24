"use client";
// ============================================================
// Helpers d'authentification Firebase
// ============================================================
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  PhoneAuthProvider,
  signInWithCredential,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  updateProfile,
  User,
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./client";
import type { UserProfile, UserRole } from "@/types";

/**
 * Connexion par email et mot de passe.
 */
export async function loginWithEmail(email: string, password: string) {
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return { user: result.user, error: null };
  } catch (error) {
    return { user: null, error: error as Error };
  }
}

/**
 * Inscription avec création du profil Firestore.
 */
export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string,
  phone: string,
  role: UserRole = "citoyen"
) {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(result.user, { displayName });

    // Création du profil dans Firestore
    const profile: Omit<UserProfile, "createdAt" | "lastActive"> & {
      createdAt: ReturnType<typeof serverTimestamp>;
      lastActive: ReturnType<typeof serverTimestamp>;
    } = {
      uid: result.user.uid,
      email,
      phone,
      displayName,
      photoURL: null,
      role,
      emergencyContacts: [],
      notificationRadius: 1000,
      fcmToken: null,
      createdAt: serverTimestamp(),
      lastActive: serverTimestamp(),
    };

    await setDoc(doc(db, "users", result.user.uid), profile);
    return { user: result.user, error: null };
  } catch (error) {
    return { user: null, error: error as Error };
  }
}

/**
 * Déconnexion de l'utilisateur.
 */
export async function logout() {
  try {
    await signOut(auth);
    return { error: null };
  } catch (error) {
    return { error: error as Error };
  }
}

/**
 * Envoi d'un email de réinitialisation de mot de passe.
 */
export async function resetPassword(email: string) {
  try {
    await sendPasswordResetEmail(auth, email);
    return { error: null };
  } catch (error) {
    return { error: error as Error };
  }
}

/**
 * Initialise le vérificateur reCAPTCHA pour l'OTP téléphone.
 */
export function initRecaptcha(containerId: string) {
  return new RecaptchaVerifier(auth, containerId, { size: "invisible" });
}

/**
 * Envoie un code OTP par SMS.
 */
export async function sendOTP(
  phone: string,
  recaptchaVerifier: RecaptchaVerifier
) {
  try {
    const confirmation = await signInWithPhoneNumber(
      auth,
      phone,
      recaptchaVerifier
    );
    return { confirmation, error: null };
  } catch (error) {
    return { confirmation: null, error: error as Error };
  }
}

/**
 * Vérifie le code OTP et connecte l'utilisateur.
 */
export async function verifyOTP(verificationId: string, code: string) {
  try {
    const credential = PhoneAuthProvider.credential(verificationId, code);
    const result = await signInWithCredential(auth, credential);
    return { user: result.user, error: null };
  } catch (error) {
    return { user: null, error: error as Error };
  }
}

export type { User };
