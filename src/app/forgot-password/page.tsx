import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { ForgotPasswordForm } from "@/app/forgot-password/forgot-password-form";
import { Wordmark } from "@/components/brand/wordmark";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.forgotPassword.eyebrow,
};

export default function ForgotPasswordPage() {
  return (
    <main className="grid min-h-screen bg-bone lg:grid-cols-[minmax(24rem,0.8fr)_minmax(30rem,1.2fr)]">
      <section className="workshop-grid flex flex-col justify-between border-b border-charcoal/25 bg-forest p-6 text-bone sm:p-10 lg:min-h-screen lg:border-r lg:border-b-0">
        <Wordmark inverted />
        <div className="my-16 max-w-xl lg:my-0">
          <p className="eyebrow text-amber">{en.forgotPassword.eyebrow}</p>
          <h1 className="mt-4 text-5xl font-semibold leading-[0.94] tracking-[-0.065em] sm:text-6xl">
            {en.forgotPassword.title}
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-bone/65">
            {en.forgotPassword.formIntro}
          </p>
        </div>
        <span className="hidden lg:block" />
      </section>

      <section className="flex items-center px-5 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <Link className="eyebrow inline-flex items-center gap-1.5 text-muted-foreground hover:text-charcoal" href="/login">
            <ArrowLeft className="size-3.5" /> {en.forgotPassword.backToLogin}
          </Link>
          <ForgotPasswordForm />
        </div>
      </section>
    </main>
  );
}
