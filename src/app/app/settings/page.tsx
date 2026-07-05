"use client";

import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Building2 } from "lucide-react";

interface OrgInfo {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

export default function SettingsPage() {
  const { t } = useTranslation();

  const { data: org, isLoading } = useQuery({
    queryKey: ["organization"],
    queryFn: async () => {
      const res = await fetch("/api/organization");
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();
      return json.organization as OrgInfo;
    },
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          {t("nav.settings")}
        </h1>
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Building2 size={18} className="text-primary" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Organization
            </h2>
            {isLoading ? (
              <div className="mt-1 h-4 w-32 rounded bg-muted animate-pulse" />
            ) : (
              <p className="text-sm text-muted-foreground">
                {org?.name ?? "—"}
              </p>
            )}
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Additional settings will be available in a future update.
        </p>
      </div>
    </div>
  );
}
