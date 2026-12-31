"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, ClipboardCheck, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  REPORT_ACTION_OPTIONS,
  defaultAppealReportAction,
  type ReportAction,
} from "@/components/admin/report-action";
import type { Appeal } from "@/services";
import { isAppealPending, type AppealStatusUpdater } from "./appeal-utils";

export function AppealDecisionForm({ appeal, onStatusUpdate, onDone }: { appeal: Appeal; onStatusUpdate: AppealStatusUpdater; onDone: () => void }) {
  const [decision, setDecision] = useState<"upheld" | "rejected">("upheld");
  const [reportAction, setReportAction] = useState<ReportAction>(() =>
    defaultAppealReportAction(appeal.reason),
  );
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  if (!isAppealPending(appeal)) return null;
  return <section className="space-y-4">
    <h3 className="flex items-center gap-2 text-sm font-bold"><ClipboardCheck className="size-4" /> পর্যালোচনার সিদ্ধান্ত</h3>
    {appeal.status === "received" && <Button variant="outline" disabled={pending} onClick={() => startTransition(async () => { await onStatusUpdate(appeal.id, "in_review"); })}><ClipboardCheck /> পর্যালোচনা শুরু করুন</Button>}
    <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); if (!note.trim()) { setError("গ্রহণ বা খারিজের কারণ লিখুন।"); return; } setError(""); startTransition(async () => { if (await onStatusUpdate(appeal.id, decision, note.trim(), decision === "upheld" ? reportAction : undefined)) onDone(); }); }}>
      <div className="space-y-2"><Label htmlFor="appeal-decision">সিদ্ধান্ত</Label><Select value={decision} onValueChange={(value) => { if (value === "upheld" || value === "rejected") setDecision(value); }} disabled={pending}>
        <SelectTrigger id="appeal-decision" className="w-full"><SelectValue>{decision === "upheld" ? "আপিল গ্রহণ" : "আপিল খারিজ"}</SelectValue></SelectTrigger>
        <SelectContent><SelectItem value="upheld"><CheckCircle2 /> আপিল গ্রহণ</SelectItem><SelectItem value="rejected"><XCircle /> আপিল খারিজ</SelectItem></SelectContent>
      </Select></div>
      <div className="space-y-2"><Label htmlFor="appeal-resolution">{decision === "upheld" ? "কী ব্যবস্থা নেওয়া হয়েছে?" : "কেন খারিজ করা হচ্ছে?"} <span className="text-destructive">*</span></Label><Textarea id="appeal-resolution" value={note} onChange={(event) => { setNote(event.target.value); setError(""); }} maxLength={2000} rows={4} required disabled={pending} aria-invalid={!!error} aria-describedby="appeal-note-help" className="resize-y" />
        <p id="appeal-note-help" className="text-xs text-muted-foreground">ইমেইল সেবা চালু থাকলে এই নোট applicant-এর সিদ্ধান্তের ইমেইলে যাবে। ব্যক্তিগত বা অভ্যন্তরীণ staff তথ্য লিখবেন না।</p>
        {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
      </div>
      {decision === "upheld" && (
        <div className="space-y-2 border-2 border-destructive/60 bg-destructive/5 p-3">
          <Label>আপিল গ্রহণে প্রকাশিত নথির কী হবে? *</Label>
          <p className="text-xs leading-relaxed text-muted-foreground">
            সতর্কতা: আপিল গ্রহণ করলেই নিচের ব্যবস্থা সঙ্গে সঙ্গে নথিতে প্রয়োগ হবে — এটি আলাদা ধাপ নয়।
            {appeal.reason === "institution_response"
              ? " প্রতিষ্ঠানের জবাবের আপিলে ডিফল্ট “কোনো পরিবর্তন নয়”; জবাবটি নথির review page থেকে আলাদাভাবে যুক্ত করতে হবে।"
              : " এই কারণে ডিফল্ট ব্যবস্থা নথি সরিয়ে ফেলা।"}
          </p>
          <RadioGroup
            aria-label="নথির ওপর ব্যবস্থা"
            disabled={pending}
            onValueChange={(value) => setReportAction(value as ReportAction)}
            value={reportAction}
          >
            {REPORT_ACTION_OPTIONS.map((option) => (
              <Label className="items-start gap-2 text-sm font-normal" key={option.value}>
                <RadioGroupItem className="mt-0.5" value={option.value} />
                <span>
                  <span className="font-bold">{option.label}</span>
                  <span className="block text-xs leading-relaxed text-muted-foreground">{option.consequence}</span>
                </span>
              </Label>
            ))}
          </RadioGroup>
        </div>
      )}
      <Button type="submit" variant={decision === "rejected" ? "destructive" : "default"} disabled={pending} className="w-full">{pending ? <Loader2 className="animate-spin" /> : <ClipboardCheck />}{pending ? "সংরক্ষণ হচ্ছে..." : "সিদ্ধান্ত সংরক্ষণ করুন"}</Button>
    </form>
  </section>;
}
