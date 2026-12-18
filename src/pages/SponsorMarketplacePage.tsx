import React, { useState, useEffect } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { SponsorMarketplaceView } from "@/components/SponsorMarketplaceView";
import { useAuth } from "@/lib/firebase/auth-context";
import { fetchDatabaseState, dispatchStateAction, subscribeToDbChanges } from "@/lib/client-api";
import type { DatabaseState, Profile } from "@/lib/types";
import { createInitialSeed } from "@/lib/seed";
import { Briefcase } from "lucide-react";

export function SponsorMarketplacePage() {
  const { currentUser: authUser } = useAuth();
  const [db, setDb] = useState<DatabaseState>(() => createInitialSeed());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Sponsor Marketplace | Ayojon";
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
        display_name: authUser.displayName || authUser.email?.split("@")[0] || "Sponsor",
        platform_role: authUser.platform_role || "SPONSOR",
        avatar_url: authUser.photoURL || undefined,
        phone: authUser.phone || "",
        organization_label: authUser.organization_label || "Corporate Sponsor",
        mfa_enabled: false,
        interests: authUser.interests || [],
        preferred_city: authUser.preferred_city || "Dhaka",
        created_at: authUser.created_at || new Date().toISOString(),
      };
    }
    return db.profiles[0];
  }, [authUser, activeUserId, db.profiles]);

  const handleAction = async (action: string, payload: Record<string, unknown>, overrideActorId?: string) => {
    const res = await dispatchStateAction(action, payload, overrideActorId || activeUserId);
    if (res.data) setDb(res.data);
    return res;
  };

  return (
    <ProtectedRoute allowedRoles={["sponsor", "admin", "super_admin"]}>
      <DashboardShell
        title="Sponsor Marketplace"
        subtitle="Discover event sponsorship tiers, submit bids, and track approvals"
        workspaceBadge="Sponsor Portal"
        navItems={[{ id: "marketplace", label: "Opportunities", icon: Briefcase }]}
        activeNavId="marketplace"
        onNavSelect={() => {}}
        user={{
          name: currentUser.display_name || "Sponsor",
          email: currentUser.email,
          roleLabel: currentUser.platform_role || "SPONSOR",
        }}
      >
        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <div className="size-8 rounded-full border-3 border-brand-600 border-t-transparent animate-spin" />
          </div>
        ) : (
          <SponsorMarketplaceView
            db={db}
            currentUser={currentUser}
            onAction={handleAction}
          />
        )}
      </DashboardShell>
    </ProtectedRoute>
  );
}

export default SponsorMarketplacePage;
