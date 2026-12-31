"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";
import { Loader2Icon, PlusIcon } from "lucide-react";
import { toast } from "sonner";

import {
  createPersonAction,
  updatePersonVisibilityAction,
  type PersonActionState,
} from "@/app/(dashboard)/admin/people/actions";
import { Button } from "@/components/ui/button";
import {
  NAME_VISIBILITIES,
  NAME_VISIBILITY_META,
  type NameVisibility,
} from "@/lib/domain/enums";

const inputClass =
  "h-10 w-full border-2 border-border bg-background px-3 text-sm outline-none focus:border-primary";

export function CreatePersonForm() {
  const [state, formAction, pending] = useActionState<PersonActionState, FormData>(
    createPersonAction,
    {},
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) {
      toast.success("ব্যক্তি-রেকর্ড তৈরি হয়েছে (নাম গোপন অবস্থায়)।");
      formRef.current?.reset();
    } else if (state.error) {
      toast.error(state.error);
    }
  }, [state]);

  return (
    <form
      action={formAction}
      className="grid gap-3 border-2 border-border bg-card p-4 sm:grid-cols-2"
      ref={formRef}
    >
      <label className="grid gap-1 text-xs font-bold">
        নাম *
        <input className={inputClass} name="fullName" placeholder="নথিভুক্ত নাম" required />
      </label>
      <label className="grid gap-1 text-xs font-bold">
        পদবি
        <input className={inputClass} name="designation" placeholder="যেমন: উপজেলা নির্বাহী অফিসার" />
      </label>
      <label className="grid gap-1 text-xs font-bold">
        প্রতিষ্ঠানের slug (ঐচ্ছিক)
        <input className={inputClass} name="institutionSlug" placeholder="institution-slug" />
      </label>
      <label className="grid gap-1 text-xs font-bold">
        নাম প্রকাশের স্তর
        <select className={inputClass} defaultValue="hidden" name="nameVisibility">
          {NAME_VISIBILITIES.map((visibility) => (
            <option key={visibility} value={visibility}>
              {NAME_VISIBILITY_META[visibility].short}
            </option>
          ))}
        </select>
      </label>
      <div className="sm:col-span-2">
        <Button className="border-2 border-foreground" disabled={pending} type="submit">
          {pending ? <Loader2Icon className="animate-spin" /> : <PlusIcon />}
          রেকর্ড তৈরি করুন
        </Button>
        <p className="mt-2 text-[13px] leading-5 text-muted-foreground">
          ডিফল্ট স্তর “নাম গোপন”। নাম প্রকাশের আগে দুই-মডারেটর অনুমোদন ও আপিলের সুযোগ
          নিশ্চিত করুন।
        </p>
      </div>
      {state.error && (
        <p className="text-xs font-bold text-destructive sm:col-span-2" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}

export function PersonVisibilitySelect({
  personId,
  value,
}: {
  personId: string;
  value: NameVisibility;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <select
      aria-label="নাম প্রকাশের স্তর"
      className="h-9 border-2 border-border bg-background px-2 text-xs font-bold outline-none focus:border-primary disabled:opacity-50"
      defaultValue={value}
      disabled={pending || !personId}
      onChange={(event) => {
        const next = event.target.value;
        startTransition(async () => {
          const result = await updatePersonVisibilityAction(personId, next);
          if (result.ok) toast.success("প্রকাশের স্তর হালনাগাদ হয়েছে।");
          else toast.error(result.error ?? "স্তর বদলানো যায়নি।");
        });
      }}
    >
      {NAME_VISIBILITIES.map((visibility) => (
        <option key={visibility} value={visibility}>
          {NAME_VISIBILITY_META[visibility].short}
        </option>
      ))}
    </select>
  );
}
