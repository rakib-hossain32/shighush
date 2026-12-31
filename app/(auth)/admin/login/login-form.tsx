"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginAction, type LoginState } from "@/lib/auth/actions";

/**
 * Uses a Server Action rather than a client `fetch`.
 *
 * The previous version called the API from the browser and wrote the JWT to
 * `localStorage`. Now credentials post to the server, the server talks to Express, and the
 * token lands in an httpOnly cookie that client JavaScript cannot read — so an XSS on any
 * dashboard page cannot walk away with an admin session.
 *
 * Side benefit: `<form action={…}>` is a real form submission, so login works before
 * hydration and without JavaScript.
 */
export function LoginForm({
  returnTo,
  notice,
}: {
  returnTo?: string;
  /** Session-recovery / configuration notice from the login page. */
  notice?: string;
}) {
  const [state, formAction, isPending] = useActionState<LoginState, FormData>(
    loginAction,
    {},
  );
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="reveal delay-2 w-full max-w-md border-2 border-foreground bg-card p-8 shadow-hard">
      <div className="mb-8 text-center">
        <h2 className="mb-2 font-heading text-3xl font-bold tracking-tight text-card-foreground">
          স্বাগতম
        </h2>
        <p className="font-sans text-sm text-muted-foreground">
          আপনার ড্যাশবোর্ডে প্রবেশ করতে লগইন করুন
        </p>
      </div>

      {notice && !state.error && (
        <div
          className="mb-6 border border-primary/40 bg-primary/10 p-3 text-center text-sm text-foreground"
          role="status"
        >
          {notice}
        </div>
      )}

      {state.error && (
        <div
          className="mb-6 border border-destructive/20 bg-destructive/10 p-3 text-center text-sm text-destructive"
          role="alert"
        >
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-6">
        {returnTo && <input name="next" type="hidden" value={returnTo} />}

        <div className="space-y-2">
          <Label htmlFor="email">
            ইমেইল
          </Label>
          <div className="group relative">
            <Mail className="absolute left-3 top-3 size-5 text-muted-foreground transition-colors duration-200 group-focus-within:text-primary" />
            <Input
              aria-describedby={state.fieldErrors?.email ? "email-error" : undefined}
              aria-invalid={Boolean(state.fieldErrors?.email)}
              autoComplete="email"
              className="pl-10"
              defaultValue={state.values?.email || ""}
              id="email"
              key={state.values?.email}
              name="email"
              placeholder="staff@example.com"
              required
              type="email"
            />
          </div>
          {state.fieldErrors?.email && (
            <p className="mt-1 text-xs text-destructive" id="email-error">
              {state.fieldErrors.email}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">
            পাসওয়ার্ড
          </Label>
          <div className="group relative">
            <Lock className="absolute left-3 top-3 size-5 text-muted-foreground transition-colors duration-200 group-focus-within:text-primary" />
            <Input
              aria-describedby={
                state.fieldErrors?.password ? "password-error" : undefined
              }
              aria-invalid={Boolean(state.fieldErrors?.password)}
              autoComplete="current-password"
              className="pl-10 pr-12"
              id="password"
              name="password"
              placeholder="••••••••"
              required
              type={showPassword ? "text" : "password"}
            />
            <Button
              aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
              aria-pressed={showPassword}
              className="absolute top-1/2 right-1 -translate-y-1/2"
              onClick={() => setShowPassword((visible) => !visible)}
              size="icon-sm"
              type="button"
              variant="ghost"
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </Button>
          </div>
          {state.fieldErrors?.password && (
            <p className="mt-1 text-xs text-destructive" id="password-error">
              {state.fieldErrors.password}
            </p>
          )}
        </div>

        <Button className="w-full" disabled={isPending} size="lg" type="submit">
          {isPending ? (
            <>
              <Loader2 className="animate-spin" />
              যাচাই করা হচ্ছে…
            </>
          ) : (
            "লগইন করুন"
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-xs leading-5 text-muted-foreground">
        এটি শুধু মডারেটর ও অ্যাডমিনের জন্য। অভিযোগ জমা দিতে অ্যাকাউন্টের প্রয়োজন নেই —{" "}
        <Link className="font-bold text-foreground underline" href="/">
          পাবলিক সাইটে যান
        </Link>
        ।
      </p>
      <p className="mt-3 border-t border-border pt-3 text-center text-xs leading-5 text-muted-foreground">
        পাসওয়ার্ড ভুলে গেছেন? নিজে থেকে রিসেট করার ব্যবস্থা এখনো নেই —
        প্রধান অ্যাডমিনের সঙ্গে যোগাযোগ করুন; তিনি নতুন অ্যাক্সেসের ব্যবস্থা
        করবেন। শেয়ার করা কম্পিউটারে কাজ শেষে অবশ্যই লগআউট করুন।
      </p>
    </div>
  );
}
