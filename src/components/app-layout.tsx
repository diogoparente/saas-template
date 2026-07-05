"use client";

import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppSidebar } from "@/components/app-sidebar";

export function AppLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      <AppSidebar
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main content */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Mobile header */}
        <header className="flex h-12 items-center gap-3 border-b border-border bg-background px-4 lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            className="text-muted-foreground active:scale-[0.97]"
            aria-label="Open sidebar"
          >
            <Menu size={18} />
          </Button>
          <span className="text-sm font-semibold tracking-tight text-foreground">
            {t("app.name")}
          </span>
        </header>

        {/* Page content */}
        <main className="flex-1 min-w-0 overflow-hidden flex flex-col">
          <div className="mx-auto w-full max-w-6xl px-6 py-6 lg:px-8 lg:py-8 flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
