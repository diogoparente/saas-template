"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { signIn } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function LoginForm() {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackURL = searchParams.get("callbackUrl") || "/app";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn.email({ email, password });
      if (result.error) {
        setError(t("auth.login.error.invalidCredentials"));
      } else {
        router.push(callbackURL);
      }
    } catch {
      setError(t("auth.login.error.generic"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      {/* Card */}
      <div
        className="rounded-xl border border-border bg-card p-6"
      >
        <h2 className="text-base font-semibold text-foreground">
          {t("auth.login.title")}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("auth.login.subtitle")}
        </p>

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
            <label
              htmlFor="email"
              className="text-sm font-normal text-foreground"
            >
              {t("auth.login.email")}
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

          <div className="space-y-2">
            <label
              htmlFor="password"
              className="text-sm font-normal text-foreground"
            >
              {t("auth.login.password")}
            </label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            size="lg"
            className="w-full active:scale-[0.97]"
          >
            {loading ? "..." : t("auth.login.submit")}
          </Button>

          <p className="text-center">
            <Link
              href="/forgot-password"
              className="text-xs text-muted-foreground hover:text-foreground transition-colors duration-100"
            >
              {t("auth.forgotPassword.title")}?
            </Link>
          </p>
        </form>
      </div>

      <p className="mt-4 text-center text-sm text-muted-foreground">
        {t("auth.login.noAccount")}{" "}
        <Link
          href="/signup"
          className="font-medium text-primary hover:text-primary/80"
        >
          {t("auth.login.signUpLink")}
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
