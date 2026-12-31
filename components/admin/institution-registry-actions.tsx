"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { ArchiveIcon, Loader2Icon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import {
  archiveInstitutionAction,
  createInstitutionAction,
  deleteInstitutionAction,
  type InstitutionActionState,
} from "@/app/(dashboard)/admin/institutions/actions";
import { FormField, FormSelect } from "@/components/admin/admin-controls";
import { ConfirmActionDialog } from "@/components/admin/confirm-action-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  INSTITUTION_CATEGORIES,
  INSTITUTION_CATEGORY_META,
  INSTITUTION_TYPES,
  INSTITUTION_TYPE_META,
  OFFICE_LEVELS,
  OFFICE_LEVEL_META,
  selectOptions,
} from "@/lib/domain/enums";
import { AREAS } from "@/lib/domain/geo";

const CATEGORY_OPTIONS = selectOptions(
  INSTITUTION_CATEGORIES,
  INSTITUTION_CATEGORY_META,
);
const TYPE_OPTIONS = selectOptions(INSTITUTION_TYPES, INSTITUTION_TYPE_META);
const LEVEL_OPTIONS = selectOptions(OFFICE_LEVELS, OFFICE_LEVEL_META);
const AREA_OPTIONS = [
  { value: "", label: "উপজেলাব্যাপী / নির্দিষ্ট নয়" },
  ...AREAS.map((area) => ({ value: area.slug, label: area.nameBn })),
];

export function CreateInstitutionForm({ initialName = "" }: { initialName?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  // Controlled selects so a successful create can reset them (Base UI
  // selects do not follow a native form reset).
  const [category, setCategory] = useState("other");
  const [type, setType] = useState("government");
  const [officeLevel, setOfficeLevel] = useState("branch");
  const [area, setArea] = useState("");
  const [state, formAction, pending] = useActionState<
    InstitutionActionState,
    FormData
  >(async (previous, formData) => {
    const result = await createInstitutionAction(previous, formData);
    if (result.ok) {
      formRef.current?.reset();
      setCategory("other");
      setType("government");
      setOfficeLevel("branch");
      setArea("");
    }
    return result;
  }, {});

  useEffect(() => {
    if (state.ok) toast.success("প্রতিষ্ঠান রেজিস্ট্রিতে যোগ হয়েছে।");
    else if (state.error) toast.error(state.error);
  }, [state]);

  return (
    <form
      action={formAction}
      className="grid gap-3 border-2 border-foreground bg-card p-4 shadow-hard-sm sm:grid-cols-2 lg:grid-cols-3"
      ref={formRef}
    >
      <FormField htmlFor="institution-name" label="প্রতিষ্ঠানের নাম *">
        <Input
          defaultValue={initialName}
          id="institution-name"
          name="nameBn"
          placeholder="যেমন: শিবচর থানা"
          required
        />
      </FormField>
      <FormSelect
        label="খাত"
        name="category"
        onValueChange={setCategory}
        options={CATEGORY_OPTIONS}
        value={category}
      />
      <FormSelect
        label="ধরন"
        name="type"
        onValueChange={setType}
        options={TYPE_OPTIONS}
        value={type}
      />
      <FormSelect
        label="স্তর"
        name="officeLevel"
        onValueChange={setOfficeLevel}
        options={LEVEL_OPTIONS}
        value={officeLevel}
      />
      <FormSelect
        label="এলাকা"
        name="area"
        onValueChange={setArea}
        options={AREA_OPTIONS}
        value={area}
      />
      <div className="flex items-end">
        <Button disabled={pending} type="submit">
          {pending ? <Loader2Icon className="animate-spin" /> : <PlusIcon />}
          রেজিস্ট্রিতে যোগ করুন
        </Button>
      </div>
      {state.error && (
        <p className="text-xs font-bold text-destructive sm:col-span-2 lg:col-span-3" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}

export function InstitutionRowActions({
  institutionId,
  nameBn,
}: {
  institutionId: string;
  nameBn: string;
}) {
  const [pending, startTransition] = useTransition();

  if (!institutionId) return null;

  return (
    <span className="inline-flex items-center gap-2">
      <ConfirmActionDialog
        confirmLabel="সংরক্ষণ করুন"
        confirmVariant="default"
        description={`“${nameBn}” সংরক্ষিত (archived) হলে পাবলিক তালিকায় আর দেখা যাবে না। পুরোনো রিপোর্টের লিংক অক্ষত থাকবে।`}
        onConfirm={() =>
          startTransition(async () => {
            const result = await archiveInstitutionAction(institutionId);
            if (result.ok) toast.success("প্রতিষ্ঠানটি সংরক্ষিত (archived) করা হয়েছে।");
            else toast.error(result.error ?? "কাজটি করা যায়নি।");
          })
        }
        pending={pending}
        title="প্রতিষ্ঠানটি সংরক্ষণ করবেন?"
        triggerIcon={<ArchiveIcon />}
        triggerLabel="সংরক্ষণ"
      />
      <ConfirmActionDialog
        confirmLabel="মুছে ফেলুন"
        description={`“${nameBn}” রেজিস্ট্রি থেকে স্থায়ীভাবে মোছা হবে। এই কাজ ফেরানো যাবে না।`}
        onConfirm={() =>
          startTransition(async () => {
            const result = await deleteInstitutionAction(institutionId);
            if (result.ok) toast.success("প্রতিষ্ঠানটি মোছা হয়েছে।");
            else toast.error(result.error ?? "মোছা যায়নি।");
          })
        }
        pending={pending}
        title="প্রতিষ্ঠানটি মুছে ফেলবেন?"
        triggerAriaLabel={`${nameBn} মুছুন`}
        triggerIcon={<Trash2Icon />}
        triggerLabel="মুছুন"
        triggerVariant="destructive"
      />
    </span>
  );
}
