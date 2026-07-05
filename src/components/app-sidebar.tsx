"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth-client";
import { LayoutDashboard, Settings, LogOut, X } from "lucide-react";

const navItems = [
  { labelKey: "nav.dashboard", href: "/app", icon: LayoutDashboard },
];

export function AppSidebar({
  mobileOpen,
  onClose,
}: {
  mobileOpen?: boolean;
  onClose?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useTranslation();

  async function handleLogout() {
    await signOut();
    router.push("/");
  }

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-sidebar-border bg-sidebar backdrop-blur-xl backdrop-saturate-[180%]",
          "lg:static lg:z-auto lg:bg-transparent lg:backdrop-blur-none",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          "transition-transform duration-300 ease-out",
          "motion-safe:transition-transform"
        )}
      >
        {/* Mobile close */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="absolute right-3 top-3 text-sidebar-foreground/50 hover:bg-black/5 hover:text-sidebar-foreground lg:hidden"
          aria-label="Close sidebar"
        >
          <X size={18} />
        </Button>

        {/* Logo */}
        <div className="flex h-14 items-center border-b border-sidebar-border px-4">
          <Link
            href="/app"
            className="text-base font-semibold tracking-tight text-sidebar-foreground"
          >
            {t("app.name")}
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex flex-1 flex-col px-2 py-4">
          <ul className="space-y-0.5">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-normal transition-colors duration-200",
                      "active:scale-[0.97]",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                        : "text-sidebar-foreground/75 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                    )}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-full bg-sidebar-primary" />
                    )}
                    <item.icon size={18} strokeWidth={1.6} />
                    {t(item.labelKey)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Settings footer */}
        <div className="border-t border-sidebar-border px-2 py-3 space-y-1">
          <Link
            href="/app/settings"
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-normal transition-colors duration-200",
              pathname === "/app/settings"
                ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                : "text-sidebar-foreground/75 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
            )}
          >
            <Settings size={18} strokeWidth={1.6} />
            {t("nav.settings")}
          </Link>
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="w-full gap-3 rounded-lg px-3 py-2 font-normal text-sidebar-foreground/75 hover:bg-sidebar-accent/50 hover:text-destructive active:scale-[0.97]"
          >
            <LogOut size={18} strokeWidth={1.6} />
            {t("nav.logout")}
          </Button>
        </div>
      </aside>
    </>
  );
}
