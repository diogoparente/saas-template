"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

export function PublicHeader() {
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/80 backdrop-blur-md backdrop-saturate-[180%]">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6 lg:px-8">
        <Link
          href="/"
          className="text-base font-semibold tracking-tight text-foreground transition-colors duration-200 hover:text-foreground/70"
        >
          {t("app.name")}
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-sm font-normal text-muted-foreground transition-colors duration-200 hover:text-foreground"
          >
            {t("auth.login.title")}
          </Link>
          <Button render={<Link href="/signup" />} nativeButton={false}>
            {t("auth.signup.submit")}
          </Button>
        </div>
      </div>
    </header>
  );
}
