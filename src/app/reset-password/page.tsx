import type { Metadata } from "next";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import Link from "next/link";

import { ResetPasswordForm } from "@/app/reset-password/reset-password-form";
import { Wordmark } from "@/components/brand/wordmark";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.resetPassword.eyebrow,
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; token?: string }>;
}) {
  const { email, token } = await searchParams;
  const hasValidParams = Boolean(email && token);

  return (
    <main className="grid min-h-screen bg-bone lg:grid-cols-[minmax(24rem,0.8fr)_minmax(30rem,1.2fr)]">
      <section className="workshop-grid flex flex-col justify-between border-b border-charcoal/25 bg-forest p-6 text-bone sm:p-10 lg:min-h-screen lg:border-r lg:border-b-0">
        <Wordmark inverted />
        <div className="my-16 max-w-xl lg:my-0">
          <p className="eyebrow text-amber">{en.resetPassword.eyebrow}</p>
          <h1 className="mt-4 text-5xl font-semibold leading-[0.94] tracking-[-0.065em] sm:text-6xl">
            {en.resetPassword.title}
          </h1>
        </div>
        <span className="hidden lg:block" />
      </section>

      <section className="flex items-center px-5 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <Link className="eyebrow inline-flex items-center gap-1.5 text-muted-foreground hover:text-charcoal" href="/login">
            <ArrowLeft className="size-3.5" /> {en.resetPassword.backToLogin}
          </Link>

          {hasValidParams ? (
            <ResetPasswordForm email={email!} token={token!} />
          ) : (
            <section className="mt-7" role="status">
              <ShieldAlert className="size-6 text-destructive" />
              <p className="eyebrow mt-5 text-destructive">
                {en.resetPassword.invalidEyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em]">
                {en.resetPassword.invalidTitle}
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {en.resetPassword.invalidBody}
              </p>
              <Link
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal underline underline-offset-4"
                href="/forgot-password"
              >
                {en.resetPassword.requestNewLink}
              </Link>
            </section>
          )}
        </div>
      </section>
    </main>
  );
}
