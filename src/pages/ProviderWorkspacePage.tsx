import React, { useEffect } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ProviderWorkspaceView } from "@/components/provider/ProviderWorkspaceView";

export function ProviderWorkspacePage() {
  useEffect(() => {
    document.title = "Production & Supply Studio | Ayojon";
  }, []);

  return (
    <ProtectedRoute allowedRoles={["venue_owner", "vendor", "admin", "super_admin"]}>
      <ProviderWorkspaceView />
    </ProtectedRoute>
  );
}

export default ProviderWorkspacePage;
