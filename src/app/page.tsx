"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import Link from "next/link";
import { PublicLayout } from "@/components/public-layout";
import { Shield, Palette, Database, Blocks, PlayCircle, BarChart3, BellRing } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  const { t } = useTranslation();
  const features = t("home.features.items", { returnObjects: true }) as {
    title: string;
    body: string;
  }[];
  const steps = t("home.howItWorks.steps", { returnObjects: true }) as {
    title: string;
    body: string;
  }[];

  const [visibleSteps, setVisibleSteps] = useState<Set<number>>(new Set());
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisibleSteps(new Set(steps.map((_, i) => i)));
      return;
    }

    const observers: IntersectionObserver[] = [];

    stepRefs.current.forEach((el, i) => {
      if (!el) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            setVisibleSteps((prev) => {
              const next = new Set(prev);
              next.add(i);
              return next;
            });
            observer.disconnect();
          }
        },
        { threshold: 0.35, rootMargin: "0px 0px -40px 0px" },
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [steps.length]);

  return (
    <PublicLayout>

      <div className="flex-1">
        {/* ── Hero ── */}
        <section className="border-b border-border bg-card">
          <div className="mx-auto max-w-3xl px-6 py-16 text-center lg:px-8 lg:py-24">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground lg:text-4xl">
              {t("home.hero.headline")}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              {t("home.hero.body")}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button render={<Link href="/signup" />} nativeButton={false} size="lg">
                {t("home.hero.ctaPrimary")}
              </Button>
              <Button render={<a href="#how-it-works" />} nativeButton={false} variant="outline" size="lg">
                {t("home.hero.ctaSecondary")}
              </Button>
            </div>
          </div>
        </section>

        {/* ── Features ── */}
        <section className="py-16 lg:py-24">
          <div className="mx-auto max-w-6xl px-6 lg:px-8">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              {t("home.features.heading")}
            </h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f, i) => {
                const icons = [Shield, Palette, Database];
                const Icon = icons[i];
                return (
                  <div
                    key={f.title}
                    className="rounded-xl border border-border bg-card p-6"
                  >
                    <div className="mb-4 flex h-8 w-8 items-center justify-center rounded-lg bg-accent">
                      <Icon size={16} className="text-accent-foreground" strokeWidth={1.6} />
                    </div>
                    <h3 className="text-sm font-semibold text-foreground">{f.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── How it works ── */}
        <section id="how-it-works" className="border-y border-border bg-card py-16 lg:py-24">
          <div className="mx-auto max-w-4xl px-6 lg:px-8">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              {t("home.howItWorks.heading")}
            </h2>

            <div className="mt-14 flex flex-col gap-6 lg:gap-8">
              {steps.map((s, i) => {
                const icons = [Blocks, PlayCircle, BarChart3, BellRing];
                const Icon = icons[i];
                const visible = visibleSteps.has(i);
                const fromLeft = i % 2 === 0;

                return (
                  <div
                    key={s.title}
                    ref={(el) => { stepRefs.current[i] = el; }}
                    className="group flex gap-5 rounded-lg border border-border bg-background px-5 py-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm lg:gap-8 lg:px-8 lg:py-7"
                    style={{
                      borderLeftColor: "var(--primary)",
                      borderLeftWidth: 3,
                      opacity: visible ? 1 : 0,
                      transform: visible
                        ? "translateX(0)"
                        : fromLeft
                          ? "translateX(-48px)"
                          : "translateX(48px)",
                      transitionDuration: "600ms",
                      transitionTimingFunction:
                        "cubic-bezier(0.33, 0.0, 0.67, 1.0)",
                    }}
                  >
                    {/* Number + icon */}
                    <div className="flex shrink-0 flex-col items-center gap-2">
                      <span
                        className="text-2xl font-bold leading-none tracking-tight lg:text-3xl"
                        style={{
                          color: "var(--primary)",
                          opacity: 0.85,
                        }}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="flex h-7 w-7 items-center justify-center rounded-md bg-accent lg:h-8 lg:w-8">
                        <Icon
                          size={15}
                          className="text-accent-foreground"
                          strokeWidth={1.6}
                        />
                      </div>
                    </div>

                    {/* Content */}
                    <div>
                      <h3 className="text-base font-semibold text-foreground lg:text-lg">
                        {s.title}
                      </h3>
                      <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-muted-foreground">
                        {s.body}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="py-16 lg:py-24">
          <div className="mx-auto max-w-6xl px-6 text-center lg:px-8">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              {t("home.cta.heading")}
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">{t("home.cta.body")}</p>
            <div className="mt-8">
              <Button render={<Link href="/signup" />} nativeButton={false} size="lg">
                {t("home.cta.button")}
              </Button>
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex h-12 max-w-6xl items-center px-6 lg:px-8">
          <p className="text-xs text-muted-foreground">{t("app.name")}</p>
        </div>
      </footer>
    </PublicLayout>
  );
}
