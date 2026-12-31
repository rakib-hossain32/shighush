"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import {
  ArchiveIcon,
  ArchiveRestoreIcon,
  Loader2Icon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import { toast } from "sonner";

import {
  archiveInstitutionAction,
  createInstitutionAction,
  deleteInstitutionAction,
  unarchiveInstitutionAction,
  updateInstitutionAction,
  type InstitutionActionState,
} from "@/app/(dashboard)/admin/institutions/actions";
import { FormField, FormSelect } from "@/components/admin/admin-controls";
import { ConfirmActionDialog } from "@/components/admin/confirm-action-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
import { formatBnNumber } from "@/lib/format";
import type { Institution } from "@/services/_shared/types";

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

type InstitutionFormValues = {
  nameBn: string;
  nameEn: string;
  category: string;
  type: string;
  officeLevel: string;
  area: string;
  address: string;
  website: string;
  description: string;
};

const EMPTY_VALUES: InstitutionFormValues = {
  nameBn: "",
  nameEn: "",
  category: "other",
  type: "government",
  officeLevel: "branch",
  area: "",
  address: "",
  website: "",
  description: "",
};

/**
 * Shared create/edit fields — one definition, same shadcn control
 * language as the rest of the dashboard. `idPrefix` keeps label/input
 * ids unique when the edit dialog sits over the create form.
 */
function InstitutionFields({
  idPrefix,
  values,
  onSelect,
}: {
  idPrefix: string;
  values: InstitutionFormValues;
  onSelect: (field: "category" | "type" | "officeLevel" | "area", value: string) => void;
}) {
  return (
    <>
      <FormField htmlFor={`${idPrefix}-name`} label="প্রতিষ্ঠানের নাম *">
        <Input
          defaultValue={values.nameBn}
          id={`${idPrefix}-name`}
          name="nameBn"
          placeholder="যেমন: শিবচর থানা"
          required
        />
      </FormField>
      <FormField htmlFor={`${idPrefix}-name-en`} label="ইংরেজি নাম (slug-এর জন্য)">
        <Input
          defaultValue={values.nameEn}
          id={`${idPrefix}-name-en`}
          name="nameEn"
          placeholder="যেমন: Shibchar Police Station"
        />
      </FormField>
      <FormSelect
        label="খাত"
        name="category"
        onValueChange={(value) => onSelect("category", value)}
        options={CATEGORY_OPTIONS}
        value={values.category}
      />
      <FormSelect
        label="ধরন"
        name="type"
        onValueChange={(value) => onSelect("type", value)}
        options={TYPE_OPTIONS}
        value={values.type}
      />
      <FormSelect
        label="স্তর"
        name="officeLevel"
        onValueChange={(value) => onSelect("officeLevel", value)}
        options={LEVEL_OPTIONS}
        value={values.officeLevel}
      />
      <FormSelect
        label="এলাকা"
        name="area"
        onValueChange={(value) => onSelect("area", value)}
        options={AREA_OPTIONS}
        value={values.area}
      />
      <FormField htmlFor={`${idPrefix}-address`} label="ঠিকানা">
        <Input
          defaultValue={values.address}
          id={`${idPrefix}-address`}
          name="address"
          placeholder="দফতরের ঠিকানা"
        />
      </FormField>
      <FormField htmlFor={`${idPrefix}-website`} label="ওয়েবসাইট">
        <Input
          defaultValue={values.website}
          id={`${idPrefix}-website`}
          name="website"
          placeholder="https://…"
          type="url"
        />
      </FormField>
      <div className="sm:col-span-2 lg:col-span-3">
        <FormField htmlFor={`${idPrefix}-description`} label="সংক্ষিপ্ত বিবরণ">
          <Textarea
            defaultValue={values.description}
            id={`${idPrefix}-description`}
            maxLength={2000}
            name="description"
            placeholder="প্রতিষ্ঠানটি কী সেবা দেয় — পাবলিক প্রোফাইলে দেখা যাবে"
            rows={2}
          />
        </FormField>
      </div>
    </>
  );
}

export function CreateInstitutionForm({
  initialName = "",
  candidate,
}: {
  initialName?: string;
  /** Candidate-queue origin: original name/area/case IDs to link on create. */
  candidate?: { name: string; area?: string; caseIds?: string[] };
}) {
  const formRef = useRef<HTMLFormElement>(null);
  // Controlled selects so a successful create can reset them (Base UI
  // selects do not follow a native form reset).
  const [values, setValues] = useState<InstitutionFormValues>({
    ...EMPTY_VALUES,
    nameBn: initialName,
    area:
      candidate?.area && AREA_OPTIONS.some((option) => option.value === candidate.area)
        ? candidate.area
        : "",
  });
  const [state, formAction, pending] = useActionState<
    InstitutionActionState,
    FormData
  >(async (previous, formData) => {
    const result = await createInstitutionAction(previous, formData);
    if (result.ok) {
      formRef.current?.reset();
      setValues(EMPTY_VALUES);
    }
    return result;
  }, {});

  useEffect(() => {
    if (state.ok) {
      toast.success(
        state.linkedReportCount !== undefined && state.linkedReportCount > 0
          ? `প্রতিষ্ঠান রেজিস্ট্রিতে যোগ হয়েছে এবং ${formatBnNumber(state.linkedReportCount)}টি রিপোর্ট যুক্ত হয়েছে।`
          : candidate
            ? "প্রতিষ্ঠান রেজিস্ট্রিতে যোগ হয়েছে। এই candidate নামে যুক্ত করার মতো অসংযুক্ত রিপোর্ট পাওয়া যায়নি।"
            : "প্রতিষ্ঠান রেজিস্ট্রিতে যোগ হয়েছে।",
      );
    } else if (state.error) toast.error(state.error);
    // candidate is the form's origin prop, stable for its lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form
      action={formAction}
      className="grid gap-3 border-2 border-foreground bg-card p-4 shadow-hard-sm sm:grid-cols-2 lg:grid-cols-3"
      ref={formRef}
    >
      {candidate && (
        <>
          <input name="candidateName" type="hidden" value={candidate.name} />
          {candidate.area && (
            <input name="candidateArea" type="hidden" value={candidate.area} />
          )}
          {candidate.caseIds && candidate.caseIds.length > 0 && (
            <input
              name="candidateCaseIds"
              type="hidden"
              value={candidate.caseIds.join(",")}
            />
          )}
          <p className="border-2 border-warning/60 bg-warning/10 p-3 text-[13px] leading-5 sm:col-span-2 lg:col-span-3">
            candidate queue থেকে তৈরি হচ্ছে: মূল নাম “{candidate.name}”
            {candidate.caseIds && candidate.caseIds.length > 0
              ? ` · ${formatBnNumber(candidate.caseIds.length)}টি case ID`
              : ""}
            । নাম সম্পাদনা করলেও ওই নামের অসংযুক্ত রিপোর্টগুলো নতুন
            প্রতিষ্ঠানের সঙ্গে যুক্ত হয়ে যাবে।
          </p>
        </>
      )}
      <InstitutionFields
        idPrefix="institution"
        onSelect={(field, value) => setValues((current) => ({ ...current, [field]: value }))}
        values={values}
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

function EditInstitutionDialog({ institution }: { institution: Institution }) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<InstitutionFormValues>({
    nameBn: institution.nameBn,
    nameEn: institution.nameEn ?? "",
    category: institution.category,
    type: institution.type,
    officeLevel: institution.officeLevel,
    area: institution.location?.area ?? "",
    address: institution.location?.addressPublic ?? "",
    website: institution.website ?? "",
    description: institution.description ?? "",
  });
  const [state, formAction, pending] = useActionState<
    InstitutionActionState,
    FormData
  >(async (previous, formData) => {
    const result = await updateInstitutionAction(institution.id, previous, formData);
    if (result.ok) {
      toast.success("প্রতিষ্ঠানের তথ্য হালনাগাদ হয়েছে। পুরোনো রিপোর্টের লিংক অক্ষত আছে।");
      setOpen(false);
    } else if (result.error) {
      toast.error(result.error);
    }
    return result;
  }, {});

  return (
    <>
      <Button onClick={() => setOpen(true)} size="sm" type="button" variant="outline">
        <PencilIcon />
        সম্পাদনা
      </Button>
      <Dialog onOpenChange={setOpen} open={open}>
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>প্রতিষ্ঠান সম্পাদনা</DialogTitle>
            <DialogDescription>
              নাম বা তথ্য বদলালে পুরোনো রিপোর্টের লিংক (slug: {institution.slug}) অক্ষত
              থাকবে।
            </DialogDescription>
          </DialogHeader>
          <form action={formAction} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <InstitutionFields
              idPrefix={`edit-${institution.id}`}
              onSelect={(field, value) =>
                setValues((current) => ({ ...current, [field]: value }))
              }
              values={values}
            />
            {state.error && (
              <p className="text-xs font-bold text-destructive sm:col-span-2 lg:col-span-3" role="alert">
                {state.error}
              </p>
            )}
            <DialogFooter className="sm:col-span-2 lg:col-span-3">
              <Button
                disabled={pending}
                onClick={() => setOpen(false)}
                type="button"
                variant="outline"
              >
                বাতিল
              </Button>
              <Button disabled={pending} type="submit">
                {pending && <Loader2Icon className="animate-spin" />}
                পরিবর্তন সংরক্ষণ করুন
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function InstitutionRowActions({
  institution,
}: {
  institution: Institution;
}) {
  const [pending, startTransition] = useTransition();
  const { id: institutionId, nameBn, status } = institution;

  if (!institutionId) return null;

  return (
    <span className="inline-flex flex-wrap items-center justify-end gap-2">
      <EditInstitutionDialog institution={institution} />
      {status === "archived" ? (
        <ConfirmActionDialog
          confirmLabel="আবার সক্রিয় করুন"
          confirmVariant="default"
          description={`“${nameBn}” আবার পাবলিক তালিকায় দেখা যাবে।`}
          onConfirm={() =>
            startTransition(async () => {
              const result = await unarchiveInstitutionAction(institutionId);
              if (result.ok) toast.success("প্রতিষ্ঠানটি আবার সক্রিয় করা হয়েছে।");
              else toast.error(result.error ?? "কাজটি করা যায়নি।");
            })
          }
          pending={pending}
          title="প্রতিষ্ঠানটি আবার সক্রিয় করবেন?"
          triggerIcon={<ArchiveRestoreIcon />}
          triggerLabel="সক্রিয় করুন"
        />
      ) : (
        <ConfirmActionDialog
          confirmLabel="সংরক্ষণ করুন"
          confirmVariant="default"
          description={`“${nameBn}” সংরক্ষিত (archived) হলে পাবলিক তালিকায় আর দেখা যাবে না। পরে “সংরক্ষিত” ফিল্টার থেকে আবার সক্রিয় করা যাবে।`}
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
      )}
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
