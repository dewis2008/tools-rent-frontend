import type { Metadata } from "next";
import { ArrowLeft, BadgeCheck, CalendarCheck, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { RegisterForm } from "@/app/register/register-form";
import { Wordmark } from "@/components/brand/wordmark";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = { title: en.common.createAccount };

const benefits = [
  { icon: CalendarCheck, text: "Reserve live availability without a phone call." },
  { icon: ShieldCheck, text: "Keep payment and pickup details inside one account." },
  { icon: BadgeCheck, text: "Track every pending, active, and completed rental." },
];

export default function RegisterPage() {
  return (
    <main className="grid min-h-screen bg-bone lg:grid-cols-[minmax(24rem,0.8fr)_minmax(30rem,1.2fr)]">
      <section className="workshop-grid flex flex-col justify-between border-b border-charcoal/25 bg-forest p-6 text-bone sm:p-10 lg:min-h-screen lg:border-r lg:border-b-0">
        <Wordmark inverted />
        <div className="my-16 max-w-xl lg:my-0">
          <p className="eyebrow text-amber">{en.register.eyebrow}</p>
          <h1 className="mt-4 text-5xl font-semibold leading-[0.94] tracking-[-0.065em] sm:text-6xl">
            {en.register.title}
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-bone/65">
            {en.register.formIntro}
          </p>
          <ul className="mt-10 space-y-4 border-t border-bone/20 pt-5">
            {benefits.map(({ icon: Icon, text }) => (
              <li className="flex gap-3 text-sm text-bone/75" key={text}>
                <Icon className="mt-0.5 size-4 shrink-0 text-amber" /> {text}
              </li>
            ))}
          </ul>
        </div>
        <span className="hidden lg:block" />
      </section>

      <section className="flex items-center px-5 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <Link className="eyebrow inline-flex items-center gap-1.5 text-muted-foreground hover:text-charcoal" href="/">
            <ArrowLeft className="size-3.5" /> {en.common.backHome}
          </Link>
          <RegisterForm />
          <p className="mt-6 text-center text-xs text-muted-foreground">
            {en.register.signInPrompt}{" "}
            <Link className="font-semibold text-charcoal underline underline-offset-4" href="/login">
              {en.common.signIn}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
