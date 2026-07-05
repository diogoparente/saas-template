"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      await authClient.requestPasswordReset({
        email: email.trim(),
        redirectTo: "/reset-password",
      });
      setSent(true);
    } catch {
      // silently handle — don't reveal whether email exists
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="w-full max-w-sm">
        <div className="rounded-xl border border-border bg-card p-6 text-center space-y-3">
          <h2 className="text-base font-semibold text-foreground">
            {t("auth.forgotPassword.sentTitle")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("auth.forgotPassword.sentMessage", { email })}
          </p>
          <Link
            href="/login"
            className="text-sm font-medium text-primary hover:text-primary/90 inline-block"
          >
            {t("auth.forgotPassword.backToSignIn")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm">
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-base font-semibold text-foreground">
          {t("auth.forgotPassword.title")}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("auth.login.subtitle")}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-normal text-foreground">
              {t("auth.forgotPassword.email")}
            </label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            size="lg"
            className="w-full active:scale-[0.97]"
          >
            {loading ? t("auth.forgotPassword.sending") : t("auth.forgotPassword.submit")}
          </Button>
        </form>
      </div>

      <p className="mt-4 text-center text-sm text-muted-foreground">
        <Link href="/login" className="font-medium text-primary hover:text-primary/90">
          {t("auth.forgotPassword.backToSignIn")}
        </Link>
      </p>
    </div>
  );
}
