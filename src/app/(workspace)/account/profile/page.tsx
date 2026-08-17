import type { Metadata } from "next";

import { AccountProfileForm } from "@/components/account/account-profile-form";
import { requireCustomer } from "@/features/auth/queries";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = { title: en.account.profile.title };

export default async function AccountProfilePage() {
  const user = await requireCustomer("/account/profile");

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <header className="border-b border-charcoal/25 pb-5">
        <p className="eyebrow text-forest">{en.account.profile.eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
          {en.account.profile.title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          {en.account.profile.body}
        </p>
      </header>

      <section aria-labelledby="account-profile-heading" className="mt-6 max-w-xl">
        <h2 className="sr-only" id="account-profile-heading">
          {en.account.profile.title}
        </h2>
        <AccountProfileForm user={user} />
      </section>
    </main>
  );
}
