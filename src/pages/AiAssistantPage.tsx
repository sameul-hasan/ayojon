import React, { useEffect } from "react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AIAssistantWidget } from "@/components/ai/AIAssistantWidget";

export function AiAssistantPage() {
  useEffect(() => {
    document.title = "Ayojon AI Assistant | Smart Event & Venue Architect";
  }, []);

  return (
    <ProtectedRoute>
      <div className="h-[100dvh] flex flex-col overflow-hidden bg-transparent text-ink">
        <PublicNavbar activeHref="/ai-event-assistant" />
        <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <AIAssistantWidget standalone fullPage />
        </main>
      </div>
    </ProtectedRoute>
  );
}
