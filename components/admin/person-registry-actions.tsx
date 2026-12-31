"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { Loader2Icon, PlusIcon } from "lucide-react";
import { toast } from "sonner";

import {
  createPersonAction,
  updatePersonVisibilityAction,
  type PersonActionState,
} from "@/app/(dashboard)/admin/people/actions";
import { FormField, FormSelect } from "@/components/admin/admin-controls";
import { Button } from "@/components/ui/button";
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

export function CreatePersonForm() {
  const formRef = useRef<HTMLFormElement>(null);
  // Controlled so a successful create can reset it (Base UI selects do not
  // follow a native form reset).
  const [nameVisibility, setNameVisibility] = useState<string>("hidden");
  const [state, formAction, pending] = useActionState<PersonActionState, FormData>(
    async (previous, formData) => {
      const result = await createPersonAction(previous, formData);
      if (result.ok) {
        formRef.current?.reset();
        setNameVisibility("hidden");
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
      <FormSelect
        label="নাম প্রকাশের স্তর"
        name="nameVisibility"
        onValueChange={setNameVisibility}
        options={VISIBILITY_OPTIONS}
        value={nameVisibility}
      />
      <div className="sm:col-span-2">
        <Button disabled={pending} type="submit">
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
  const [current, setCurrent] = useState<NameVisibility>(value);
  return (
    <Select
      disabled={pending || !personId}
      items={VISIBILITY_OPTIONS}
      onValueChange={(next) => {
        if (!next) return;
        const previous = current;
        setCurrent(next as NameVisibility);
        startTransition(async () => {
          const result = await updatePersonVisibilityAction(personId, next);
          if (result.ok) toast.success("প্রকাশের স্তর হালনাগাদ হয়েছে।");
          else {
            setCurrent(previous);
            toast.error(result.error ?? "স্তর বদলানো যায়নি।");
          }
        });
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
  );
}
