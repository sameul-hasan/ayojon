import React, { useState, useEffect } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { OrganizerWorkspaceView } from "@/components/OrganizerWorkspaceView";
import { useAuth } from "@/lib/firebase/auth-context";
import { fetchDatabaseState, dispatchStateAction, subscribeToDbChanges } from "@/lib/client-api";
import type { DatabaseState, Profile } from "@/lib/types";
import { createInitialSeed } from "@/lib/seed";

export function OrganizerWorkspacePage() {
  const { currentUser: authUser } = useAuth();
  const [db, setDb] = useState<DatabaseState>(() => createInitialSeed());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Organizer Studio | Ayojon";
    const refresh = () => {
      fetchDatabaseState()
        .then((data) => {
          setDb({ ...data });
          setLoading(false);
        })
        .catch(() => setLoading(false));
    };
    refresh();
    return subscribeToDbChanges(refresh);
  }, []);

  const activeUserId = authUser?.uid || authUser?.id || "";
  const currentUser: Profile = React.useMemo(() => {
    if (authUser) {
      const found = db.profiles.find(
        (p) => p.id === activeUserId || (authUser.email && p.email?.toLowerCase() === authUser.email.toLowerCase())
      );
      if (found) return found;
      return {
        id: authUser.uid,
        email: authUser.email || "",
        display_name: authUser.displayName || authUser.email?.split("@")[0] || "Organizer",
        platform_role: authUser.platform_role || "ORGANIZER_OWNER",
        avatar_url: authUser.photoURL || undefined,
        phone: authUser.phone || "",
        organization_label: authUser.organization_label || "Independent Organizer",
        mfa_enabled: false,
        interests: authUser.interests || [],
        preferred_city: authUser.preferred_city || "Dhaka",
        created_at: authUser.created_at || new Date().toISOString(),
      };
    }
    return db.profiles[1] || db.profiles[0];
  }, [authUser, activeUserId, db.profiles]);

  const handleAction = async (action: string, payload: Record<string, unknown>, overrideActorId?: string) => {
    const res = await dispatchStateAction(action, payload, overrideActorId || activeUserId);
    if (res.data) setDb(res.data);
    return res;
  };

  return (
    <ProtectedRoute allowedRoles={["organizer", "admin", "super_admin"]}>
      {loading ? (
        <div className="flex min-h-screen items-center justify-center bg-transparent">
          <div className="size-8 rounded-full border-3 border-brand-500 border-t-transparent animate-spin" />
        </div>
      ) : (
        <OrganizerWorkspaceView
          db={db}
          currentUser={currentUser}
          onAction={handleAction}
        />
      )}
    </ProtectedRoute>
  );
}
export default OrganizerWorkspacePage;
