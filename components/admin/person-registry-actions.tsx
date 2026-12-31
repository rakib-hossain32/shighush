"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { Loader2Icon, PlusIcon } from "lucide-react";
import { toast } from "sonner";

import {
  createPersonAction,
  updatePersonVisibilityAction,
  type PersonActionState,
} from "@/app/(dashboard)/admin/people/actions";
import { FormField } from "@/components/admin/admin-controls";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  NAME_VISIBILITIES,
  NAME_VISIBILITY_META,
  type NameVisibility,
} from "@/lib/domain/enums";

const VISIBILITY_OPTIONS = NAME_VISIBILITIES.map((visibility) => ({
  value: visibility,
  label: NAME_VISIBILITY_META[visibility].short,
}));

export function CreatePersonForm({ initialName = "" }: { initialName?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  // Controlled so a successful create can reset it (Base UI selects do not
  // follow a native form reset).
  const [state, formAction, pending] = useActionState<PersonActionState, FormData>(
    async (previous, formData) => {
      const result = await createPersonAction(previous, formData);
      if (result.ok) {
        formRef.current?.reset();
      }
      return result;
    },
    {},
  );

  useEffect(() => {
    if (state.ok) toast.success("ব্যক্তি-রেকর্ড তৈরি হয়েছে (নাম গোপন অবস্থায়)।");
    else if (state.error) toast.error(state.error);
  }, [state]);

  return (
    <form
      action={formAction}
      className="grid gap-3 border-2 border-foreground bg-card p-4 shadow-hard-sm sm:grid-cols-2"
      ref={formRef}
    >
      <FormField htmlFor="person-name" label="নাম *">
        <Input
          defaultValue={initialName}
          id="person-name"
          name="fullName"
          placeholder="নথিভুক্ত নাম"
          required
        />
      </FormField>
      <FormField htmlFor="person-designation" label="পদবি">
        <Input
          id="person-designation"
          name="designation"
          placeholder="যেমন: উপজেলা নির্বাহী অফিসার"
        />
      </FormField>
      <FormField htmlFor="person-institution" label="প্রতিষ্ঠানের slug (ঐচ্ছিক)">
        <Input
          id="person-institution"
          name="institutionSlug"
          placeholder="institution-slug"
        />
      </FormField>
      {/* Creation is always name-hidden: publishing a name is a separate,
          attested decision on the registry row, never a create-time tick. */}
      <input name="nameVisibility" type="hidden" value="hidden" />
      <div className="grid content-end gap-1">
        <p className="text-xs font-bold">নাম প্রকাশের স্তর</p>
        <p className="text-sm text-muted-foreground">নাম গোপন (ডিফল্ট — পরে সিদ্ধান্তে বদলানো যাবে)</p>
      </div>
      <div className="sm:col-span-2">
        <Button disabled={pending} type="submit">
          {pending ? <Loader2Icon className="animate-spin" /> : <PlusIcon />}
          রেকর্ড তৈরি করুন
        </Button>
        <p className="mt-2 text-[13px] leading-5 text-muted-foreground">
          রেকর্ড সবসময় “নাম গোপন” অবস্থায় তৈরি হয়। নাম প্রকাশের সিদ্ধান্ত পরে
          রেজিস্ট্রির সারি থেকে নিশ্চিতকরণসহ নিতে হবে।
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
  const [current, setCurrent] = useState<NameVisibility>(value);
  const [pendingNext, setPendingNext] = useState<NameVisibility | null>(null);
  const [attested, setAttested] = useState(false);
  const [publishError, setPublishError] = useState("");

  const apply = (next: NameVisibility) => {
    const previous = current;
    setCurrent(next);
    setPublishError("");
    startTransition(async () => {
      // Public transition carries the dialog attestation to the
      // backend (publishAttested:true); hiding needs none.
      const result = await updatePersonVisibilityAction(
        personId,
        next,
        next !== "hidden" ? attested : false,
      );
      if (result.ok) {
        toast.success("প্রকাশের স্তর হালনাগাদ হয়েছে।");
        setPendingNext(null);
        setAttested(false);
      } else {
        setCurrent(previous);
        // Surface the backend reason (attestation / threshold) inline
        // in the still-open dialog as well as by toast — a toast alone
        // can hide behind the dialog overlay.
        const message = result.error ?? "স্তর বদলানো যায়নি।";
        setPublishError(message);
        toast.error(message);
      }
    });
  };

  return (
    <>
      <Select
        disabled={pending || !personId}
        items={VISIBILITY_OPTIONS}
        onValueChange={(next) => {
          if (!next || next === current) return;
          // Publishing a name is the platform's most sensitive action:
          // it never happens from one select change. Hiding again is
          // immediate (fail-closed direction needs no friction).
          if (next === "hidden") apply("hidden");
          else setPendingNext(next as NameVisibility);
        }}
        value={current}
      >
        <SelectTrigger aria-label="নাম প্রকাশের স্তর" size="sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {VISIBILITY_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Dialog
        onOpenChange={(open) => {
          if (!open) {
            setPendingNext(null);
            setAttested(false);
            setPublishError("");
          }
        }}
        open={pendingNext !== null}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ব্যক্তির নাম প্রকাশের সিদ্ধান্ত নিশ্চিত করুন</DialogTitle>
            <DialogDescription>
              এই স্তরে গেলে নামটি পাবলিক পেজে দেখা যেতে পারে। একটি রিপোর্ট
              অপরাধের চূড়ান্ত প্রমাণ নয় — ভুল প্রকাশ আইনি ও ব্যক্তিগত ক্ষতির
              কারণ হতে পারে। এই সিদ্ধান্ত অডিট লগে আপনার নামে রেকর্ড হবে।
            </DialogDescription>
          </DialogHeader>
          <Label className="items-start gap-2 text-sm leading-6 font-normal">
            <Checkbox
              checked={attested}
              className="mt-1"
              onChange={(event) => {
                setAttested(event.target.checked);
                setPublishError("");
              }}
            />
            <span>
              আমি নিশ্চিত করছি: দুইজন মডারেটরের অনুমোদন আছে, প্রাসঙ্গিক প্রমাণ
              যাচাই হয়েছে, এবং সংশ্লিষ্ট ব্যক্তি/প্রতিষ্ঠান আপিল বা জবাবের সুযোগ
              পেয়েছেন।
            </span>
          </Label>
          {publishError && (
            <p
              className="border-2 border-destructive bg-destructive/10 p-3 text-sm font-medium text-destructive"
              role="alert"
            >
              {publishError}
            </p>
          )}
          <DialogFooter>
            <Button
              disabled={pending}
              onClick={() => {
                setPendingNext(null);
                setAttested(false);
                setPublishError("");
              }}
              type="button"
              variant="outline"
            >
              বাতিল
            </Button>
            <Button
              disabled={pending || !attested || !pendingNext}
              onClick={() => pendingNext && apply(pendingNext)}
              type="button"
              variant="destructive"
            >
              {pending && <Loader2Icon className="animate-spin" />}
              নিশ্চিত — স্তর বদলান
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
