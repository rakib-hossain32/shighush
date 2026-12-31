import Link from "next/link";
import { FileSearch } from "lucide-react";

export default function AdminNotFound() {
  return (
    <div className="mx-auto max-w-xl py-12">
      <div className="border-2 border-foreground bg-card p-6 shadow-hard sm:p-8">
        <span className="grid size-12 place-items-center border-2 border-foreground bg-primary text-primary-foreground">
          <FileSearch className="size-6" />
        </span>
        <h1 className="mt-6 font-heading text-2xl font-black">রেকর্ডটি পাওয়া যায়নি</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          এই আইডির কোনো রেকর্ড নেই, অথবা এটি সরিয়ে নেওয়া হয়েছে। তালিকা থেকে আবার
          বেছে নিন।
        </p>
        <Link
          className="mt-6 inline-flex min-h-11 items-center border-2 border-foreground bg-primary px-4 py-2 text-sm font-bold text-primary-foreground shadow-hard-sm transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
          href="/admin"
        >
          ড্যাশবোর্ডে ফিরুন
        </Link>
      </div>
    </div>
  );
}
