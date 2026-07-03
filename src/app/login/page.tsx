import type { Metadata } from "next";
import { LockKeyhole } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { LoginForm } from "@/app/login/login-form";
import { Wordmark } from "@/components/brand/wordmark";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.common.signIn,
};

function safeNextPath(value: string | undefined): string | undefined {
  return value?.startsWith("/") && !value.startsWith("//") ? value : undefined;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <main className="grid min-h-screen bg-bone lg:grid-cols-[minmax(0,1.15fr)_minmax(27rem,0.72fr)]">
      <section className="relative min-h-72 overflow-hidden border-b border-charcoal/30 lg:min-h-screen lg:border-r lg:border-b-0">
        <Image
          alt={en.login.imageAlt}
          className="object-cover object-[66%_center]"
          fill
          priority
          sizes="(min-width: 1024px) 62vw, 100vw"
          src="/images/workshop-tools-hero.png"
        />
        <div className="absolute inset-0 bg-linear-to-t from-charcoal/85 via-charcoal/15 to-charcoal/45" />
        <div className="absolute inset-0 flex flex-col justify-between p-5 text-bone sm:p-8 lg:p-10">
          <Wordmark inverted />
          <div className="max-w-xl">
            <p className="eyebrow text-amber">{en.brand.descriptor}</p>
            <p className="mt-4 text-2xl font-semibold leading-tight tracking-[-0.035em] sm:text-4xl lg:text-5xl">
              {en.login.value}
            </p>
          </div>
        </div>
      </section>

      <section className="workshop-grid flex items-center px-5 py-12 sm:px-10 lg:px-12">
        <div className="mx-auto w-full max-w-sm">
          <Link
            className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground hover:text-charcoal"
            href="/"
          >
            ← {en.common.backHome}
          </Link>
          <p className="eyebrow mt-10 flex items-center gap-2 text-forest">
            <span className="size-2 bg-amber" />
            {en.login.eyebrow}
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.055em]">
            {en.login.title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {en.login.formIntro}
          </p>
          <LoginForm nextPath={safeNextPath(next)} />

          <div className="mt-5 flex items-center justify-between text-xs">
            <Link
              className="font-semibold text-charcoal underline underline-offset-4"
              href="/email-verification"
            >
              {en.login.resendVerification}
            </Link>
            <Link
              className="font-semibold text-charcoal underline underline-offset-4"
              href="/forgot-password"
            >
              {en.login.forgotPassword}
            </Link>
          </div>

          <p className="mt-5 text-center text-xs text-muted-foreground">
            New to Tools Rent?{" "}
            <Link className="font-semibold text-charcoal underline underline-offset-4" href="/register">
              {en.common.createAccount}
            </Link>
          </p>

          <div className="mt-8 flex gap-2 border-t border-charcoal/20 pt-4 text-xs leading-5 text-muted-foreground">
            <LockKeyhole className="mt-0.5 size-3.5 shrink-0 text-forest" />
            <p>{en.login.securityNote}</p>
          </div>
        </div>
      </section>
    </main>
  );
}
