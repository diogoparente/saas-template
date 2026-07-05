"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function ResetPasswordForm() {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!token) {
    return (
      <div className="w-full max-w-sm">
        <div className="rounded-xl border border-border bg-card p-6 text-center space-y-3">
          <h2 className="text-base font-semibold text-foreground">
            {t("auth.resetPassword.invalidToken")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("auth.resetPassword.invalidTokenMessage")}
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

  if (success) {
    return (
      <div className="w-full max-w-sm">
        <div className="rounded-xl border border-border bg-card p-6 text-center space-y-3">
          <h2 className="text-base font-semibold text-foreground">{success}</h2>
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError(t("auth.resetPassword.passwordMinLength"));
      return;
    }
    if (password !== confirm) {
      setError(t("auth.resetPassword.passwordMismatch"));
      return;
    }

    setLoading(true);
    try {
      // Token is non-null here — TS can't track through state setter closures
      const result = await authClient.resetPassword({
        newPassword: password,
        token: token!,
      });
      if (result.error) {
        setError(result.error.message ?? t("auth.resetPassword.invalidToken"));
      } else {
        setSuccess(t("auth.resetPassword.success"));
        router.push("/login");
      }
    } catch {
      setError(t("auth.signup.error.generic"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-base font-semibold text-foreground">
          {t("auth.resetPassword.title")}
        </h2>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div
              className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
              role="alert"
            >
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-normal text-foreground">
              {t("auth.resetPassword.newPassword")}
            </label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="confirm" className="text-sm font-normal text-foreground">
              {t("auth.resetPassword.confirmPassword")}
            </label>
            <Input
              id="confirm"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              autoComplete="new-password"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            size="lg"
            className="w-full active:scale-[0.97]"
          >
            {loading ? t("auth.resetPassword.resetting") : t("auth.resetPassword.submit")}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-sm">
          <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <div className="h-10 rounded bg-muted animate-pulse" />
          </div>
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
