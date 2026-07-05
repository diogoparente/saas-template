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

export default function DashboardPage() {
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
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        {t("dashboard.title")}
      </h1>

      <div className="mt-8 rounded-xl border border-border bg-card p-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <Building2 size={22} className="text-primary" strokeWidth={1.6} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              {isLoading ? (
                <span className="inline-block h-5 w-32 rounded bg-muted animate-pulse" />
              ) : (
                org?.name ?? t("dashboard.welcome.heading")
              )}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t("dashboard.welcome.body")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
