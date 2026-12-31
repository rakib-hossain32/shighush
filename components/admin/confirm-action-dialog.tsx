"use client";

import type { ReactNode } from "react";
import { Loader2Icon } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

/**
 * One confirmation pattern for every destructive/irreversible admin action
 * (institution archive/delete, evidence delete, bulk flag dismiss).
 * Replaces the old two-step inline "নিশ্চিত মুছুন / বাতিল" text buttons,
 * which were easy to mis-click and looked different on every page.
 *
 * The dialog closes as soon as the action is confirmed; the caller reports
 * the outcome with a toast (including partial failure for bulk work) and
 * disables the trigger while the server action is pending.
 */
export function ConfirmActionDialog({
  triggerLabel,
  triggerIcon,
  triggerVariant = "outline",
  triggerSize = "sm",
  triggerAriaLabel,
  title,
  description,
  confirmLabel,
  confirmVariant = "destructive",
  pending = false,
  disabled = false,
  onConfirm,
}: {
  triggerLabel: ReactNode;
  triggerIcon?: ReactNode;
  triggerVariant?: "default" | "outline" | "secondary" | "destructive" | "ghost";
  triggerSize?: "xs" | "sm" | "default" | "lg";
  triggerAriaLabel?: string;
  title: string;
  description: string;
  confirmLabel: string;
  confirmVariant?: "default" | "destructive";
  pending?: boolean;
  disabled?: boolean;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button
            aria-label={triggerAriaLabel}
            disabled={disabled || pending}
            size={triggerSize}
            type="button"
            variant={triggerVariant}
          />
        }
      >
        {pending ? <Loader2Icon className="animate-spin" /> : triggerIcon}
        {triggerLabel}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>বাতিল</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} variant={confirmVariant}>
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
