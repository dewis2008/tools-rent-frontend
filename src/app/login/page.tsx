import Link from "next/link";

import { LoginForm } from "@/app/login/login-form";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen bg-[#f5f2ea] lg:grid-cols-[minmax(0,1fr)_minmax(28rem,0.72fr)]">
      <section className="hidden border-r border-stone-300 p-12 lg:flex lg:flex-col lg:justify-between">
        <Link className="font-semibold tracking-tight" href="/">
          Tools Rent
        </Link>
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-stone-500">
            Secure workspace
          </p>
          <p className="mt-5 max-w-xl text-5xl font-semibold leading-[0.98] tracking-[-0.05em]">
            Your rentals, availability, and checkout in one place.
          </p>
        </div>
      </section>

      <section className="flex items-center px-6 py-16 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <Link className="text-sm text-stone-600 lg:hidden" href="/">
            ← Tools Rent
          </Link>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-stone-500">
            Account access
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em]">
            Welcome back.
          </h1>
          <p className="mt-3 text-sm leading-6 text-stone-600">
            Your session stays in a secure HTTP-only cookie and is never exposed
            to browser JavaScript.
          </p>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
