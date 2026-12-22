"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { PlatformRole, Profile } from "../types";
import {
  syncUserProfileToFirestore,
  fetchUserProfileFromFirestore,
} from "./firestore";
import {
  getFirebaseAuth,
  isFirebaseConfigured,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithGoogle as clientSignInWithGoogle,
  signOut,
  onAuthStateChanged,
  updateProfile,
  signInAsPersona,
  type FirebaseUser,
} from "./client";
import {
  syncSsoCookieFromUser,
  restoreSessionFromSsoCookie,
  clearSsoCookie,
} from "./sso-client";
import { isLocalDevHost, isPreviewTunnelHost } from "@/lib/domain-routing";

export type UserRole = "attendee" | "organizer" | "staff" | "sponsor" | "admin" | "venue_owner" | "vendor" | "super_admin";

/**
 * Authenticated user interface.
 * Extends the legacy Profile interface (src/lib/types.ts) so that any AuthUser
 * can be passed directly to existing UI views (MarketplaceView, AttendeeWalletView, etc.)
 * with zero TypeScript compiler errors or undefined property crashes.
 */
export interface AuthUser {
  // Primary Firebase Auth identity fields
  uid: string;
  email: string;
  displayName: string | null;
  role: UserRole;
  tenantId?: string;
  photoURL?: string | null;
  isAnonymous?: boolean;

  // Compatibility fields fully satisfying the Profile interface
  id: string;
  display_name: string;
  platform_role: PlatformRole;
  phone?: string;
  avatar_url?: string;
  organization_label?: string;
  mfa_enabled?: boolean;
  interests?: string[];
  preferred_city?: string;
  created_at?: string;
}

export interface AuthContextValue {
  currentUser: AuthUser | null;
  firebaseUser: any | null;
  activeRole: UserRole;
  loading: boolean;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signUpWithEmail: (
    email: string,
    pass: string,
    name: string,
    role?: string
  ) => Promise<void>;
  signOutUser: () => Promise<void>;
  switchPersona: (personaUserId: string) => Promise<void>;
  signInLocalDev: (params: {
    uid: string;
    email: string;
    displayName: string;
    role: UserRole;
  }) => Promise<void>;
  updateUserProfile: (updates: Partial<Profile>) => Promise<void>;
}

// ---------------------------------------------------------------------------
// Role Normalization Helpers
// ---------------------------------------------------------------------------

export function toUserRole(role: string | null | undefined): UserRole {
  const norm = (role || "").toLowerCase().trim();
  if (norm === "super_admin" || norm === "superadmin" || norm === "platform_super_admin") return "super_admin";
  if (norm === "attendee") return "attendee";
  if (
    norm === "organizer" ||
    norm === "organizer_owner" ||
    norm === "event_manager"
  )
    return "organizer";
  if (norm === "staff" || norm === "checkin_staff") return "staff";
  if (norm === "sponsor") return "sponsor";
  if (norm === "admin") return "admin";
  if (norm === "venue_owner" || norm === "venue") return "venue_owner";
  if (norm === "vendor" || norm === "service_vendor") return "vendor";
  return "attendee";
}

export function toPlatformRole(role: UserRole | string): PlatformRole {
  switch (toUserRole(role)) {
    case "super_admin":
      return "SUPER_ADMIN";
    case "attendee":
      return "ATTENDEE";
    case "organizer":
      return "ORGANIZER_OWNER";
    case "staff":
      return "CHECKIN_STAFF";
    case "sponsor":
      return "SPONSOR";
    case "admin":
      return "ADMIN";
    case "venue_owner":
      return "VENUE_OWNER";
    case "vendor":
      return "VENDOR";
    default:
      return "ATTENDEE";
  }
}

// ---------------------------------------------------------------------------
// Production builds do NOT ship hardcoded demo user accounts.
// Empty map kept only for structural backward-compatibility of exports.
// ---------------------------------------------------------------------------

export const DEMO_PERSONAS: Record<string, AuthUser & { defaultPortal: string }> = {};

export const DEMO_PERSONAS_LIST: Array<AuthUser & { defaultPortal: string }> = [];

// ---------------------------------------------------------------------------
// Mock Firebase User Factory (for Offline & Persona Mode)
// ---------------------------------------------------------------------------

export function createMockFirebaseUser(user: AuthUser): FirebaseUser {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL || null,
    isAnonymous: !!user.isAnonymous,
    emailVerified: true,
    tenantId: user.tenantId,
    role: user.role,
    getIdToken: async (_forceRefresh?: boolean): Promise<string> => {
      return `mock-firebase-token:${user.uid}:${user.role}:${user.email || ""}`;
    },
    reload: async (): Promise<void> => {},
  };
}

// ---------------------------------------------------------------------------
// Dynamic User Construction Helper with Safe UI Defaults
// ---------------------------------------------------------------------------

function createDefaultAuthUser(params: {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  tenantId?: string;
  photoURL?: string | null;
  isAnonymous?: boolean;
}): AuthUser {
  return {
    uid: params.uid,
    id: params.uid,
    email: params.email,
    displayName: params.displayName,
    display_name: params.displayName,
    role: params.role,
    platform_role: toPlatformRole(params.role),
    phone: "",
    organization_label: "",
    interests: [], // Guaranteed non-null array prevents MarketplaceView.tsx crash
    preferred_city: "Dhaka", // Guaranteed non-null string
    mfa_enabled: false,
    created_at: new Date().toISOString(), // Guaranteed non-optional ISO timestamp
    photoURL: params.photoURL || null,
    avatar_url: params.photoURL || undefined,
    isAnonymous: !!params.isAnonymous,
    tenantId: params.tenantId,
  };
}

// ---------------------------------------------------------------------------
// Validation Helpers
// ---------------------------------------------------------------------------

function validateEmail(email: string): void {
  if (!email || typeof email !== "string" || !email.includes("@")) {
    const err: any = new Error("Invalid email format");
    err.code = "auth/invalid-email";
    throw err;
  }
}

function validatePassword(pass: string): void {
  if (!pass || typeof pass !== "string" || pass.length < 6) {
    const err: any = new Error("Password must be at least 6 characters");
    err.code = "auth/weak-password";
    throw err;
  }
}

// ---------------------------------------------------------------------------
// Auth Context & Provider
// ---------------------------------------------------------------------------

const LOCAL_STORAGE_PERSONA_KEY = "aayojon_active_persona";
const SESSION_STORAGE_KEY = "aayojon_user_session";

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<any | null>(null);
  const [activeRole, setActiveRole] = useState<UserRole>("attendee");
  const [loading, setLoading] = useState<boolean>(true);

  // Helper to persist user session in cookies and localStorage
  const persistUserState = useCallback((user: AuthUser | null) => {
    if (typeof window === "undefined") return;
    try {
      if (user) {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
        document.cookie = `aayojon_uid=${user.uid}; path=/; max-age=604800; SameSite=Lax`;
        document.cookie = `aayojon_role=${user.role}; path=/; max-age=604800; SameSite=Lax`;
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
        localStorage.removeItem(LOCAL_STORAGE_PERSONA_KEY);
        document.cookie = `aayojon_uid=; path=/; max-age=0`;
        document.cookie = `aayojon_role=; path=/; max-age=0`;
        document.cookie = `aayojon_persona=; path=/; max-age=0`;
      }
    } catch {
      // Storage access errors in private browsing are non-fatal
    }
  }, []);

  // Localhost/LAN & preview tunnel quick sign-in for testing
  const signInLocalDev = useCallback(
    async (params: {
      uid: string;
      email: string;
      displayName: string;
      role: UserRole;
    }): Promise<void> => {
      if (
        typeof window === "undefined" ||
        !(isLocalDevHost(window.location.hostname) || isPreviewTunnelHost(window.location.hostname))
      ) {
        throw new Error("Testing quick sign-in is only available on localhost or preview tunnels.");
      }
      const user = createDefaultAuthUser(params);
      setCurrentUser(user);
      setActiveRole(user.role);
      setFirebaseUser(createMockFirebaseUser(user));
      persistUserState(user);
    },
    [persistUserState]
  );

  // Switch persona handler (retained for backward compatibility and test runner)
  const switchPersona = useCallback(
    async (personaUserId: string): Promise<void> => {
      const persona = DEMO_PERSONAS[personaUserId];
      if (!persona) {
        throw new Error(`Unknown persona: ${personaUserId}`);
      }

      setCurrentUser(persona);
      setActiveRole(persona.role);
      const mockFbUser = createMockFirebaseUser(persona);
      setFirebaseUser(mockFbUser);
      persistUserState(persona);
      try {
        localStorage.setItem(LOCAL_STORAGE_PERSONA_KEY, personaUserId);
      } catch {
        // Storage error ignored
      }
    },
    [persistUserState]
  );

  // Initialize auth state on mount
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let ssoBootstrapAttempted = false;

    const initAuth = async () => {
      try {
        const authInstance = getFirebaseAuth();

        unsubscribe = onAuthStateChanged(authInstance, async (fbUser) => {
          if (fbUser) {
            setFirebaseUser(fbUser);

            // Fetch live profile from Firestore database if available
            let liveProfile: Profile | null = null;
            try {
              liveProfile = await fetchUserProfileFromFirestore(fbUser.uid);
            } catch {
              // Firestore optional
            }

            // Determine role from live DB profile (authoritative) or fallback
            let savedRole: UserRole = liveProfile?.platform_role
              ? toUserRole(liveProfile.platform_role)
              : toUserRole(fbUser.role);

            if (!liveProfile?.platform_role) {
              try {
                const saved = localStorage.getItem(SESSION_STORAGE_KEY);
                if (saved) {
                  const parsed = JSON.parse(saved);
                  if (parsed.uid === fbUser.uid && parsed.role) {
                    savedRole = parsed.role;
                  }
                }
              } catch {
                // Ignore parse errors
              }
            }

            const displayName =
              fbUser.displayName ||
              liveProfile?.display_name ||
              fbUser.email?.split("@")[0] ||
              "User";

            const mappedUser = createDefaultAuthUser({
              uid: fbUser.uid,
              email: fbUser.email || "",
              displayName,
              role: savedRole,
              tenantId: fbUser.tenantId,
              photoURL: fbUser.photoURL || liveProfile?.avatar_url || null,
              isAnonymous: fbUser.isAnonymous,
            });

            if (liveProfile) {
              mappedUser.preferred_city = liveProfile.preferred_city || mappedUser.preferred_city;
              mappedUser.interests = liveProfile.interests || mappedUser.interests;
              mappedUser.phone = liveProfile.phone || mappedUser.phone;
              mappedUser.organization_label = liveProfile.organization_label || mappedUser.organization_label;
            }

            setCurrentUser(mappedUser);
            setActiveRole(mappedUser.role);
            persistUserState(mappedUser);
            void syncSsoCookieFromUser(fbUser);

            // Synchronize with Cloud Firestore (never overwriting server-managed roles on existing profiles)
            syncUserProfileToFirestore(mappedUser, { omitRoleOnUpdate: Boolean(liveProfile) });
          } else {
            // Attempt cross-subdomain SSO session restore before falling back to guest state
            if (!ssoBootstrapAttempted && typeof window !== "undefined" && authInstance._sdkAuth) {
              ssoBootstrapAttempted = true;
              const restoredSsoUser = await restoreSessionFromSsoCookie(authInstance);
              if (restoredSsoUser) {
                return;
              }
            }

            // Restore local session if saved
            let restored = false;
            try {
              const saved = localStorage.getItem(SESSION_STORAGE_KEY);
              if (saved) {
                const parsed = JSON.parse(saved) as AuthUser;
                if (parsed && parsed.uid) {
                  setCurrentUser(parsed);
                  setActiveRole(parsed.role);
                  setFirebaseUser(createMockFirebaseUser(parsed));
                  persistUserState(parsed);
                  restored = true;
                }
              }
            } catch {
              // Ignore parse errors
            }

            if (!restored) {
              setCurrentUser(null);
              setFirebaseUser(null);
              setActiveRole("attendee");
              persistUserState(null);
            }
          }
          setLoading(false);
        });
      } catch (err) {
        console.warn("Auth initialization notice:", err);
        setLoading(false);
      }
    };

    initAuth();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [persistUserState]);

  // Sign In with Email
  const signInWithEmail = useCallback(
    async (email: string, pass: string): Promise<void> => {
      validateEmail(email);
      validatePassword(pass);

      const authInstance = getFirebaseAuth();
      const { user } = await signInWithEmailAndPassword(
        authInstance,
        email,
        pass
      );

      // Resolve role strictly from live Firestore profile
      let liveProfile: Profile | null = null;
      try {
        liveProfile = await fetchUserProfileFromFirestore(user.uid);
      } catch {
        // Optional
      }

      const assignedRole: UserRole = liveProfile?.platform_role
        ? toUserRole(liveProfile.platform_role)
        : toUserRole(user.role);

      const displayName =
        user.displayName || liveProfile?.display_name || email.split("@")[0];
      const authUser = createDefaultAuthUser({
        uid: user.uid,
        email: user.email || email,
        displayName,
        role: assignedRole,
        tenantId: user.tenantId,
        photoURL: user.photoURL || liveProfile?.avatar_url || null,
        isAnonymous: user.isAnonymous,
      });

      if (liveProfile) {
        authUser.preferred_city = liveProfile.preferred_city || authUser.preferred_city;
        authUser.interests = liveProfile.interests || authUser.interests;
        authUser.phone = liveProfile.phone || authUser.phone;
        authUser.organization_label = liveProfile.organization_label || authUser.organization_label;
      }

      setCurrentUser(authUser);
      setActiveRole(assignedRole);
      setFirebaseUser(user);
      persistUserState(authUser);
      await Promise.all([
        syncSsoCookieFromUser(user, { force: true }),
        syncUserProfileToFirestore(authUser, { omitRoleOnUpdate: Boolean(liveProfile) }),
      ]);
    },
    [persistUserState]
  );

  // Sign In with Google
  const signInWithGoogle = useCallback(async (): Promise<void> => {
    const authInstance = getFirebaseAuth();
    const { user } = await clientSignInWithGoogle(authInstance);

    let liveProfile: Profile | null = null;
    try {
      liveProfile = await fetchUserProfileFromFirestore(user.uid);
    } catch {
      // Optional
    }

    let assignedRole: UserRole = liveProfile?.platform_role
      ? toUserRole(liveProfile.platform_role)
      : toUserRole(user.role);

    if (!liveProfile?.platform_role) {
      try {
        const saved = localStorage.getItem(SESSION_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.uid === user.uid && parsed.role) {
            assignedRole = parsed.role;
          }
        }
      } catch {
        // Ignore
      }
    }

    const displayName =
      user.displayName ||
      liveProfile?.display_name ||
      user.email?.split("@")[0] ||
      "User";

    const authUser = createDefaultAuthUser({
      uid: user.uid,
      email: user.email || "",
      displayName,
      role: assignedRole,
      tenantId: user.tenantId,
      photoURL: user.photoURL || liveProfile?.avatar_url || null,
      isAnonymous: user.isAnonymous,
    });

    if (liveProfile) {
      authUser.preferred_city = liveProfile.preferred_city || authUser.preferred_city;
      authUser.interests = liveProfile.interests || authUser.interests;
      authUser.phone = liveProfile.phone || authUser.phone;
      authUser.organization_label = liveProfile.organization_label || authUser.organization_label;
    }

    setCurrentUser(authUser);
    setActiveRole(assignedRole);
    setFirebaseUser(user);
    persistUserState(authUser);

    // Save to Firestore DB & issue cross-subdomain SSO cookie
    await Promise.all([
      syncSsoCookieFromUser(user, { force: true }),
      syncUserProfileToFirestore(authUser, { omitRoleOnUpdate: Boolean(liveProfile) }),
    ]);
  }, [persistUserState]);

  // Sign Up with Email
  const signUpWithEmail = useCallback(
    async (
      email: string,
      pass: string,
      name: string,
      role?: string
    ): Promise<void> => {
      validateEmail(email);
      validatePassword(pass);

      // All new accounts start strictly as Attendee; higher roles require separate application + Admin approval
      const assignedRole: UserRole = "attendee";
      const authInstance = getFirebaseAuth();

      const cred = await createUserWithEmailAndPassword(
        authInstance,
        email,
        pass,
        assignedRole
      );
      if (name) {
        await updateProfile(cred.user, { displayName: name });
      }

      const displayName = name || email.split("@")[0];
      const newUser = createDefaultAuthUser({
        uid: cred.user.uid,
        email: cred.user.email || email,
        displayName,
        role: assignedRole,
        photoURL: null,
        isAnonymous: false,
      });

      setCurrentUser(newUser);
      setActiveRole(assignedRole);
      setFirebaseUser(cred.user);
      persistUserState(newUser);
      await Promise.all([
        syncSsoCookieFromUser(cred.user, { force: true }),
        syncUserProfileToFirestore(newUser),
      ]);
    },
    [persistUserState]
  );

  // Sign Out
  const signOutUser = useCallback(async (): Promise<void> => {
    const authInstance = getFirebaseAuth();
    await Promise.all([
      authInstance ? signOut(authInstance) : Promise.resolve(),
      clearSsoCookie(),
    ]);

    try {
      localStorage.removeItem(LOCAL_STORAGE_PERSONA_KEY);
    } catch {}

    setCurrentUser(null);
    setFirebaseUser(null);
    setActiveRole("attendee");
    persistUserState(null);
  }, [persistUserState]);

  // Update Profile
  const updateUserProfile = useCallback(
    async (updates: Partial<Profile>): Promise<void> => {
      if (!currentUser) return;

      const isPrivilegedAdmin =
        currentUser.role === "admin" || currentUser.role === "super_admin";
      const newRole =
        isPrivilegedAdmin && updates.platform_role
          ? toUserRole(updates.platform_role)
          : currentUser.role;
      const newPlatformRole =
        isPrivilegedAdmin && updates.platform_role
          ? toPlatformRole(updates.platform_role)
          : currentUser.platform_role;

      const updatedUser: AuthUser = {
        ...currentUser,
        ...updates,
        role: newRole,
        platform_role: newPlatformRole,
        displayName: updates.display_name !== undefined ? updates.display_name : currentUser.displayName,
        display_name: updates.display_name !== undefined ? updates.display_name : currentUser.display_name,
        photoURL: updates.avatar_url !== undefined ? updates.avatar_url : currentUser.photoURL,
        avatar_url: updates.avatar_url !== undefined ? updates.avatar_url : currentUser.avatar_url,
      };

      setCurrentUser(updatedUser);
      setActiveRole(newRole);
      persistUserState(updatedUser);

      // Sync directly to Cloud Firestore (/profiles/{uid})
      await syncUserProfileToFirestore(updatedUser);
    },
    [currentUser, persistUserState]
  );

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      currentUser,
      firebaseUser,
      activeRole,
      loading,
      signInWithEmail,
      signInWithGoogle,
      signUpWithEmail,
      signOutUser,
      switchPersona,
      signInLocalDev,
      updateUserProfile,
    }),
    [
      currentUser,
      firebaseUser,
      activeRole,
      loading,
      signInWithEmail,
      signInWithGoogle,
      signUpWithEmail,
      signOutUser,
      switchPersona,
      signInLocalDev,
      updateUserProfile,
    ]
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// useAuth Hook
// ---------------------------------------------------------------------------

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
