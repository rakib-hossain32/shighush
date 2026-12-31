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
import { Button } from "@/components/ui/button";
import {
  INSTITUTION_CATEGORIES,
  INSTITUTION_CATEGORY_META,
  INSTITUTION_TYPES,
  INSTITUTION_TYPE_META,
  OFFICE_LEVELS,
  OFFICE_LEVEL_META,
} from "@/lib/domain/enums";
import { AREAS } from "@/lib/domain/geo";

const inputClass =
  "h-10 w-full border-2 border-border bg-background px-3 text-sm outline-none focus:border-primary";

export function CreateInstitutionForm({ initialName = "" }: { initialName?: string }) {
  const [state, formAction, pending] = useActionState<
    InstitutionActionState,
    FormData
  >(createInstitutionAction, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) {
      toast.success("প্রতিষ্ঠান রেজিস্ট্রিতে যোগ হয়েছে।");
      formRef.current?.reset();
    } else if (state.error) {
      toast.error(state.error);
    }
  }, [state]);

  return (
    <form
      action={formAction}
      className="grid gap-3 border-2 border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-3"
      ref={formRef}
    >
      <label className="grid gap-1 text-xs font-bold">
        প্রতিষ্ঠানের নাম *
        <input
          className={inputClass}
          defaultValue={initialName}
          name="nameBn"
          placeholder="যেমন: শিবচর থানা"
          required
        />
      </label>
      <label className="grid gap-1 text-xs font-bold">
        খাত
        <select className={inputClass} defaultValue="other" name="category">
          {INSTITUTION_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {INSTITUTION_CATEGORY_META[category].label}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-xs font-bold">
        ধরন
        <select className={inputClass} defaultValue="government" name="type">
          {INSTITUTION_TYPES.map((type) => (
            <option key={type} value={type}>
              {INSTITUTION_TYPE_META[type].label}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-xs font-bold">
        স্তর
        <select className={inputClass} defaultValue="branch" name="officeLevel">
          {OFFICE_LEVELS.map((level) => (
            <option key={level} value={level}>
              {OFFICE_LEVEL_META[level].label}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-xs font-bold">
        এলাকা
        <select className={inputClass} defaultValue="" name="area">
          <option value="">উপজেলাব্যাপী / নির্দিষ্ট নয়</option>
          {AREAS.map((area) => (
            <option key={area.slug} value={area.slug}>
              {area.nameBn}
            </option>
          ))}
        </select>
      </label>
      <div className="flex items-end">
        <Button className="border-2 border-foreground" disabled={pending} type="submit">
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
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  if (!institutionId) return null;

  return (
    <span className="inline-flex items-center gap-2">
      <button
        className="inline-flex items-center gap-1 text-xs font-bold underline disabled:opacity-50"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await archiveInstitutionAction(institutionId);
            if (result.ok) toast.success("প্রতিষ্ঠানটি সংরক্ষিত (archived) করা হয়েছে।");
            else toast.error(result.error ?? "কাজটি করা যায়নি।");
          })
        }
        type="button"
      >
        <ArchiveIcon className="size-3" /> সংরক্ষণ
      </button>
      {confirmingDelete ? (
        <>
          <button
            className="text-xs font-bold text-destructive underline disabled:opacity-50"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await deleteInstitutionAction(institutionId);
                if (result.ok) toast.success("প্রতিষ্ঠানটি মোছা হয়েছে।");
                else toast.error(result.error ?? "মোছা যায়নি।");
                setConfirmingDelete(false);
              })
            }
            type="button"
          >
            নিশ্চিত মুছুন
          </button>
          <button
            className="text-xs underline"
            onClick={() => setConfirmingDelete(false)}
            type="button"
          >
            বাতিল
          </button>
        </>
      ) : (
        <button
          aria-label={`${nameBn} মুছুন`}
          className="inline-flex items-center gap-1 text-xs font-bold text-destructive underline disabled:opacity-50"
          disabled={pending}
          onClick={() => setConfirmingDelete(true)}
          type="button"
        >
          <Trash2Icon className="size-3" /> মুছুন
        </button>
      )}
    </span>
  );
}
