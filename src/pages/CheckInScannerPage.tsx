import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { CheckInScannerView } from "@/components/CheckInScannerView";
import { useAuth } from "@/lib/firebase/auth-context";
import { fetchDatabaseState, dispatchStateAction } from "@/lib/client-api";
import type { DatabaseState } from "@/lib/types";
import { createInitialSeed } from "@/lib/seed";

export function CheckInScannerPage() {
  const [searchParams] = useSearchParams();
  const { currentUser: authUser } = useAuth();
  const [db, setDb] = useState<DatabaseState>(() => createInitialSeed());
  const [loading, setLoading] = useState(true);

  const initialToken = searchParams.get("token") || "";
  const initialEventId = searchParams.get("eventId") || "";

  useEffect(() => {
    document.title = "Gate Check-In Terminal | Ayojon";
    fetchDatabaseState()
      .then((data) => {
        setDb(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const activeUserId = authUser?.uid || authUser?.id || "";

  const handleAction = async (action: string, payload: Record<string, unknown>, overrideActorId?: string) => {
    const res = await dispatchStateAction(action, payload, overrideActorId || activeUserId);
    if (res.data) setDb(res.data);
    return res;
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-ink">
      <Navbar activeHref="/scanner" />

      <ProtectedRoute allowedRoles={["staff", "organizer", "admin", "super_admin"]}>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {loading ? (
            <div className="flex min-h-[320px] items-center justify-center">
              <div className="size-8 rounded-full border-3 border-brand-500 border-t-transparent animate-spin" />
            </div>
          ) : (
            <CheckInScannerView
              db={db}
              initialToken={initialToken}
              initialEventId={initialEventId}
              onAction={handleAction}
            />
          )}
        </main>
      </ProtectedRoute>

      <PublicFooter />
    </div>
  );
}

export default CheckInScannerPage;
