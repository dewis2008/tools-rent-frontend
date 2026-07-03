import type { Metadata } from "next";
import { CheckCircle2, Clock, MailQuestion, ShieldAlert } from "lucide-react";
import Link from "next/link";

import { verifyEmailAction } from "@/app/email-verification/actions";
import { ResendVerificationForm } from "@/app/email-verification/resend-form";
import { Wordmark } from "@/components/brand/wordmark";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.emailVerification.eyebrow,
};

type VerificationState =
  | { kind: "pending" }
  | { kind: "verifying" }
  | { kind: "success-customer" }
  | { kind: "success-vendor" }
  | { kind: "expired" }
  | { kind: "invalid"; message?: string };

async function resolveState(
  verificationUrl: string | undefined,
): Promise<VerificationState> {
  if (!verificationUrl) {
    return { kind: "pending" };
  }

  const result = await verifyEmailAction(verificationUrl);

  if (!result.ok) {
    if (result.message === en.emailVerification.expired) {
      return { kind: "expired" };
    }

    return { kind: "invalid", message: result.message };
  }

  if (result.result.requires_vendor_approval) {
    return { kind: "success-vendor" };
  }

  return { kind: "success-customer" };
}

export default async function EmailVerificationPage({
  searchParams,
}: {
  searchParams: Promise<{ verification_url?: string }>;
}) {
  const { verification_url } = await searchParams;
  const state = await resolveState(verification_url);

  return (
    <main className="grid min-h-screen bg-bone lg:grid-cols-[minmax(0,1fr)_minmax(28rem,0.8fr)]">
      <section className="workshop-grid flex flex-col justify-between border-b border-charcoal/25 bg-forest p-6 text-bone sm:p-10 lg:min-h-screen lg:border-r lg:border-b-0">
        <Wordmark inverted />
        <div className="my-16 max-w-xl lg:my-0">
          <p className="eyebrow text-amber">{en.emailVerification.eyebrow}</p>
          <h1 className="mt-4 text-4xl font-semibold leading-[0.94] tracking-[-0.065em] sm:text-5xl">
            {en.emailVerification.title}
          </h1>
        </div>
        <span className="hidden lg:block" />
      </section>

      <section className="flex items-center px-5 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <VerificationContent state={state} />
        </div>
      </section>
    </main>
  );
}

function VerificationContent({ state }: { state: VerificationState }) {
  switch (state.kind) {
    case "pending":
      return (
        <Panel
          body={en.emailVerification.pendingBody}
          eyebrow={en.emailVerification.pendingEyebrow}
          icon={<MailQuestion className="size-6 text-forest" />}
          title={en.emailVerification.pendingTitle}
        >
          <div className="mt-6 border-t border-charcoal/20 pt-5">
            <ResendVerificationForm />
          </div>
          <BackToLogin />
        </Panel>
      );

    case "verifying":
      return (
        <Panel
          body={en.emailVerification.verifying}
          eyebrow={en.emailVerification.eyebrow}
          icon={<Clock className="size-6 text-forest" />}
          title={en.emailVerification.title}
        />
      );

    case "success-customer":
      return (
        <Panel
          body={en.emailVerification.successCustomerBody}
          eyebrow={en.emailVerification.successCustomerEyebrow}
          icon={<CheckCircle2 className="size-6 text-forest" />}
          title={en.emailVerification.successCustomerTitle}
        >
          <BackToLogin />
        </Panel>
      );

    case "success-vendor":
      return (
        <Panel
          body={en.emailVerification.successVendorBody}
          eyebrow={en.emailVerification.successVendorEyebrow}
          icon={<CheckCircle2 className="size-6 text-forest" />}
          title={en.emailVerification.successVendorTitle}
        >
          <BackToLogin />
        </Panel>
      );

    case "expired":
      return (
        <Panel
          body={en.emailVerification.expiredBody}
          eyebrow={en.emailVerification.expiredEyebrow}
          icon={<ShieldAlert className="size-6 text-destructive" />}
          title={en.emailVerification.expiredTitle}
        >
          <div className="mt-6 border-t border-charcoal/20 pt-5">
            <ResendVerificationForm />
          </div>
          <BackToLogin />
        </Panel>
      );

    case "invalid":
      return (
        <Panel
          body={state.message ?? en.emailVerification.invalidBody}
          eyebrow={en.emailVerification.invalidEyebrow}
          icon={<ShieldAlert className="size-6 text-destructive" />}
          title={en.emailVerification.invalidTitle}
        >
          <BackToLogin />
        </Panel>
      );
  }
}

function Panel({
  body,
  children,
  eyebrow,
  icon,
  title,
}: {
  body: string;
  children?: React.ReactNode;
  eyebrow: string;
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <section className="mt-7" role="status">
      {icon}
      <p className="eyebrow mt-5 text-forest">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em]">{title}</h2>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{body}</p>
      {children}
    </section>
  );
}

function BackToLogin() {
  return (
    <Link
      className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal underline underline-offset-4"
      href="/login"
    >
      {en.emailVerification.backToLogin}
    </Link>
  );
}
