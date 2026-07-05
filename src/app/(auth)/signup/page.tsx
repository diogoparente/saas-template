"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { signUp } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function SignupForm() {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const invitationToken = searchParams.get("invitation");

  const [companyName, setCompanyName] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [invitation, setInvitation] = useState<{
    companyName: string;
    role: string;
    email: string;
  } | null>(null);

  useEffect(() => {
    if (!invitationToken) return;

    fetch(`/api/invitation/${invitationToken}`)
      .then((res) => {
        if (!res.ok) throw new Error("Invalid");
        return res.json();
      })
      .then((data) => {
        setInvitation(data);
        setEmail(data.email);
      })
      .catch(() => {
        setError(t("auth.resetPassword.invalidTokenMessage"));
      });
  }, [invitationToken, t]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signUp.email({
        name,
        email,
        password,
        companyName: invitationToken ? undefined : companyName,
        invitationToken: invitationToken ?? undefined,
        callbackURL: "/app",
      } as never);
      if (result.error) {
        const code = (result.error as { code?: string }).code;
        if (code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
          setError(t("auth.signup.error.emailTaken"));
        } else {
          setError(t("auth.signup.error.generic"));
        }
      } else {
        setVerificationSent(true);
      }
    } catch {
      setError(t("auth.signup.error.generic"));
    } finally {
      setLoading(false);
    }
  }

  if (verificationSent) {
    return (
      <div className="w-full max-w-sm">
        <div className="rounded-xl border border-border bg-card p-6 text-center space-y-3">
          <h2 className="text-base font-semibold text-foreground">
            {t("auth.forgotPassword.sentTitle")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("auth.signup.verificationSent", { email })}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm">
      {/* Invitation context banner */}
      {invitation && (
        <div className="mb-4 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
          <p className="text-sm text-foreground">
            {t("auth.invitation.accepted", {
              companyName: invitation.companyName,
              role: invitation.role,
            })}
          </p>
        </div>
      )}

      {/* Card */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-base font-semibold text-foreground">
          {t("auth.signup.title")}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("auth.signup.subtitle")}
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

          {/* Only show company name field for non-invitation signups */}
          {!invitationToken && (
            <div className="space-y-2">
              <label
                htmlFor="companyName"
                className="text-sm font-normal text-foreground"
              >
                {t("auth.signup.companyName")}
              </label>
              <Input
                id="companyName"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required={!invitationToken}
              />
            </div>
          )}

          <div className="space-y-2">
            <label
              htmlFor="name"
              className="text-sm font-normal text-foreground"
            >
              {t("auth.signup.name")}
            </label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="email"
              className="text-sm font-normal text-foreground"
            >
              {t("auth.signup.email")}
            </label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              readOnly={!!invitationToken}
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="password"
              className="text-sm font-normal text-foreground"
            >
              {t("auth.signup.password")}
            </label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
              minLength={8}
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            size="lg"
            className="w-full active:scale-[0.97]"
          >
            {loading ? "..." : t("auth.signup.submit")}
          </Button>
        </form>
      </div>

      <p className="mt-4 text-center text-sm text-muted-foreground">
        {t("auth.signup.hasAccount")}{" "}
        <Link
          href="/login"
          className="font-medium text-primary hover:text-primary/90"
        >
          {t("auth.signup.signInLink")}
        </Link>
      </p>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  );
}
